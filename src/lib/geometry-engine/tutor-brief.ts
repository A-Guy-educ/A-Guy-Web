/**
 * What the AI tutor reads about a geometry proof in progress: the drawing in
 * words (the tutor can't see it), the givens and goals, the student's steps,
 * the last step turned down and why, and the engine's own analysis of what
 * each unproved goal still needs: a planned path to it when the planner
 * finds one in time, else how close the nearest theorem gets. The analysis
 * is computed, not guessed, so the tutor can point at what is really missing.
 *
 * Built only from the drawing (authored content), engine symbols, theorem
 * names and the student's claims, which name only the drawing's points (see
 * `readSavedClaim`): no free text from the student reaches the prompt.
 */
import { drawnLineOrders } from './derive-between'
import { formatFactHe } from './format-he'
import { LEMMA_BY_ID } from './lemmas/index'
import { planProof } from './proof-plan'
import {
  GIVEN_REASON,
  checkStep,
  isGoalProved,
  type GeometryProofSpec,
  type ProofProblem,
  type ProofStep,
  type StepFailure,
  type StepRejection,
} from './proof-problem'
import { specToFacts } from './spec-to-facts'
import type { Fact } from './types'
import { validateEasy, type ProofState } from './validator'

/** A step the student tried that was turned down. `reason` is null in easy mode. */
export interface RejectedStep {
  claim: Fact
  reason: string | null
}

/** Only the latest steps are listed, so the briefing stays short. */
const MAX_LISTED_STEPS = 12

const WHY_TURNED_DOWN: Record<Exclude<StepRejection['why'], 'already_proved'>, string> = {
  not_given: 'it was marked as given, but the problem does not give it',
  is_given: 'it is a given, so its reason should be "given"',
  wrong_reason: 'the claim is true, but that reason does not prove it',
  not_justified: 'nothing in the proof so far justifies it',
}

function reasonName(reason: string): string {
  return reason === GIVEN_REASON ? 'given' : (LEMMA_BY_ID[reason]?.nameHe ?? reason)
}

function describeDrawing(spec: GeometryProofSpec): string {
  const drawing = specToFacts(spec)
  const lines = drawnLineOrders(drawing.placedPoints, drawing.segments).map((line) =>
    line.join('-'),
  )
  return `Drawing (the student sees it, you don't): points ${drawing.pointNames.join(', ')}; lines ${lines.join(', ') || 'none'}`
}

/** How far the engine got toward a claim that doesn't follow yet. */
function describeShortfall(failure: StepFailure): string | null {
  const hint = failure.hints?.[0]
  if (hint) {
    return `one step away: first ${formatFactHe(hint.missingFact)} (${hint.viaLemma.nameHe}), then ${hint.targetLemma.nameHe}`
  }
  const closest = failure.diagnostics
  if (!closest) return null
  const checks = closest.preconditions
    .map((check) => `${check.satisfied ? '✓' : '✗'} ${formatFactHe(check.substituted)}`)
    .join(', ')
  return `closest theorem ${closest.lemma.nameHe}: ${checks}`
}

function describeSteps(steps: readonly ProofStep[]): string {
  if (steps.length === 0) return "Student's proof so far: no steps yet"
  const first = Math.max(0, steps.length - MAX_LISTED_STEPS)
  const listed = steps
    .slice(first)
    .map((step, i) => `${first + i + 1}. ${formatFactHe(step.claim)} (${reasonName(step.reason)})`)
  const skipped = first > 0 ? [`(${first} earlier steps not listed)`] : []
  return ["Student's proof so far:", ...skipped, ...listed].join('\n')
}

function describeRejection(
  problem: ProofProblem,
  state: ProofState,
  rejected: RejectedStep,
): string | null {
  const outcome = checkStep(problem, state, rejected.claim, rejected.reason)
  // It holds now, or is in the proof by now: nothing to explain.
  if (outcome.ok || outcome.why === 'already_proved') return null
  const reason = rejected.reason ? ` with reason ${reasonName(rejected.reason)}` : ''
  const shortfall = outcome.why === 'not_justified' ? describeShortfall(outcome.failure) : null
  return `Last step turned down: ${formatFactHe(rejected.claim)}${reason}; ${WHY_TURNED_DOWN[outcome.why]}${shortfall ? ` (${shortfall})` : ''}`
}

function describeGoal(problem: ProofProblem, state: ProofState, goal: Fact): string {
  const text = formatFactHe(goal)
  if (isGoalProved(state, goal)) return `- ${text}: proved`
  const plan = planProof(goal, state, problem)
  if (plan && plan.length > 0) {
    const path = plan
      .map((step, i) => `${i + 1}) ${formatFactHe(step.claim)} (${step.lemma.nameHe})`)
      .join('; ')
    return `- ${text}: ${plan.length} more step${plan.length === 1 ? '' : 's'}; a checked path: ${path}`
  }
  const result = validateEasy(goal, state)
  if (result.ok) return `- ${text}: follows now, by ${result.lemma.nameHe}`
  return `- ${text}: ${describeShortfall(result) ?? 'needs several more steps'}`
}

export function describeProofForTutor(
  spec: GeometryProofSpec,
  problem: ProofProblem,
  proof: { steps: readonly ProofStep[]; state: ProofState },
  rejected: RejectedStep | null,
): string {
  const rejection = rejected ? describeRejection(problem, proof.state, rejected) : null
  return [
    'Geometry proof: the student writes claims with reasons (two-column proof); a proof engine checks every step.',
    describeDrawing(spec),
    `Given: ${problem.shownGivens.map(formatFactHe).join('; ') || 'only the drawing'}`,
    `Prove: ${problem.goals.map(formatFactHe).join('; ')}`,
    describeSteps(proof.steps),
    ...(rejection ? [rejection] : []),
    "Proof engine's analysis of each goal (checked by the engine). Steer the student with it: in a hint, point toward the next step without stating it; for a full solution, the path is a correct way to finish.",
    ...problem.goals.map((goal) => describeGoal(problem, proof.state, goal)),
  ].join('\n')
}
