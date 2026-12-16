/**
 * Plan the rest of a proof: a chain of steps, each justified by a theorem,
 * from the facts the student has to a goal.
 *
 * Goal-directed and bounded. For each theorem that concludes the goal, it
 * takes what the facts already give and plans what is missing, a few levels
 * deep (shallow first, so a short proof is found before a long one). A
 * missing fact may name points the theorem leaves open (the third vertex of
 * a triangle); those are filled in with the drawing's points, keeping only
 * facts about drawn parts: segments on drawn lines, angles between drawn
 * rays, triangles and shapes with drawn sides. Every planned step is checked
 * by the validator, so a plan replays as a real proof.
 *
 * Used to steer the AI tutor with the actual next step rather than a guess.
 */
import { ALL_LEMMAS } from './lemmas/index'
import { matchPatternGen, unifyAny } from './match'
import { factKey, factPoints } from './canonical'
import { substitute } from './substitute'
import type { Angle, Binding, Fact, FactKind, Lemma, Pattern, PointName, Seg } from './types'
import { addFact, hasFact, tryLemma, validateEasy, type ProofState } from './validator'

export interface PlannedStep {
  claim: Fact
  lemma: Lemma
}

/** What the planner needs to know about the drawing. */
export interface PlanDrawing {
  pointNames: readonly PointName[]
  /** Each drawn line with the points on it. */
  lines: readonly (readonly PointName[])[]
}

interface Plan {
  steps: readonly PlannedStep[]
  state: ProofState
  binding: Binding
}

interface Search {
  points: readonly PointName[]
  /** Whether all these points lie on one drawn line. */
  onOneLine: (points: readonly PointName[]) => boolean
  /** The drawing's segments and angles, to fill an open side of an equality. */
  parts: { segment_eq: readonly Seg[]; angle_eq: readonly Angle[] }
  /**
   * Per proof state (states are immutable, so a cache can't cross branches):
   * the engine's direct verdict on a claim, and the deepest search that
   * already failed to plan it.
   */
  direct: WeakMap<ProofState, Map<string, ReturnType<typeof validateEasy>>>
  failedAt: WeakMap<ProofState, Map<string, number>>
  /** Checks left; the search gives up when it runs out. */
  budget: number
  deadline: number
}

/** Levels of missing facts below the goal. */
const MAX_DEPTH = 4
const CHECK_BUDGET = 20000
/** Planning runs when the student asks for help, on the main thread: keep it short. */
const TIME_BUDGET_MS = 500
/** A missing fact may leave at most this many points open to fill in. */
const MAX_OPEN_POINTS = 2
/** Known facts tried for one precondition before planning it instead. */
const MATCHES_PER_PRECONDITION = 8

/** Facts that come only from the drawing: never planned, only matched. */
const DRAWING_ONLY: ReadonlySet<FactKind> = new Set<FactKind>([
  'between',
  'ray_between',
  'collinear',
  'segment_exists',
  'triangle_exists',
])

const spent = (search: Search) => --search.budget < 0 || Date.now() > search.deadline

const distinct = (points: readonly PointName[]) => new Set(points).size === points.length

/** A segment, angle or polygon whose sides are drawn, with no point repeated. */
function drawnPolyline(points: readonly PointName[], search: Search, closed: boolean): boolean {
  if (!distinct(points)) return false
  const sides = closed ? points.length : points.length - 1
  for (let i = 0; i < sides; i++) {
    if (!search.onOneLine([points[i]!, points[(i + 1) % points.length]!])) return false
  }
  // A "triangle" with its three corners on one line is flat.
  return !closed || !search.onOneLine(points)
}

/** Whether a fact is about parts of the drawing a student can see and name. */
function isDrawn(fact: Fact, search: Search): boolean {
  const segment = (s: readonly PointName[]) => drawnPolyline(s, search, false)
  // An angle [end, vertex, end] is two drawn rays from the vertex.
  const angle = (a: readonly PointName[]) => drawnPolyline(a, search, false)
  const polygon = (p: readonly PointName[]) => drawnPolyline(p, search, true)
  switch (fact.kind) {
    case 'segment_eq':
    case 'parallel':
    case 'perpendicular':
      return segment(fact.a) && segment(fact.b)
    case 'angle_eq':
      return angle(fact.a) && angle(fact.b)
    case 'angle_measure':
      return angle(fact.angle)
    case 'angle_sum':
      return fact.angles.every(angle)
    case 'triangle_congruent':
    case 'triangle_similar':
      return polygon(fact.t1) && polygon(fact.t2)
    case 'isosceles':
      return polygon(fact.t)
    case 'parallelogram':
    case 'rectangle':
    case 'rhombus':
    case 'square':
    case 'trapezoid':
    case 'trapezoid_isosceles':
      return polygon(fact.q)
    case 'midpoint':
      return segment([fact.a, fact.m, fact.b])
    default:
      return false
  }
}

/**
 * Bindings that fill the points a pattern leaves open: with the drawing's
 * points when few are open, or, for an equality with one side wholly open
 * (the middle ∠DEF in ∠ABC = ∠DEF = ∠GHI), with each of the drawing's
 * segments or angles.
 */
function* fillOpenPoints(pattern: Pattern, binding: Binding, search: Search) {
  const degrees = (pattern as { degrees?: unknown }).degrees
  if (typeof degrees === 'string' && !(degrees in binding)) return
  const open = [...new Set(factPoints(pattern))].filter((name) => !(name in binding))
  if (open.length <= MAX_OPEN_POINTS) {
    const fill = function* (i: number, acc: Binding): Generator<Binding> {
      if (i === open.length) {
        yield acc
        return
      }
      for (const point of search.points) yield* fill(i + 1, { ...acc, [open[i]!]: point })
    }
    yield* fill(0, binding)
    return
  }
  if (pattern.kind !== 'segment_eq' && pattern.kind !== 'angle_eq') return
  const isOpen = (side: readonly PointName[]) => side.every((name) => !(name in binding))
  const openSide = isOpen(pattern.a) ? 'a' : isOpen(pattern.b) ? 'b' : null
  if (!openSide) return
  const bound = substitute(pattern, binding) as typeof pattern
  for (const part of search.parts[pattern.kind]) {
    const candidate = { ...bound, [openSide]: part } as Fact
    yield* unifyAny(pattern, candidate, binding)
  }
}

function planPreconditions(
  preconditions: readonly Pattern[],
  binding: Binding,
  state: ProofState,
  depth: number,
  search: Search,
): Plan | null {
  if (preconditions.length === 0) return { steps: [], state, binding }
  const [head, ...rest] = preconditions as [Pattern, ...Pattern[]]

  let tried = 0
  for (const matched of matchPatternGen(head, state.facts, binding)) {
    if (tried++ >= MATCHES_PER_PRECONDITION || spent(search)) break
    const plan = planPreconditions(rest, matched, state, depth, search)
    if (plan) return plan
  }
  if (DRAWING_ONLY.has(head.kind)) return null

  for (const filled of fillOpenPoints(head, binding, search)) {
    if (spent(search)) return null
    const fact = substitute(head, filled)
    if (!isDrawn(fact, search) || hasFact(state, fact)) continue
    const sub = planClaim(fact, state, depth, search)
    if (!sub) continue
    const plan = planPreconditions(rest, filled, sub.state, depth, search)
    if (plan) return { ...plan, steps: [...sub.steps, ...plan.steps] }
  }
  return null
}

/**
 * How costly a lemma is to plan: the points its preconditions leave open once
 * the claim fixes the rest. Transitivity comes last: its open middle can be
 * any segment or angle of the drawing.
 */
function planCost(lemma: Lemma, seed: Binding): number {
  const names = new Set(lemma.preconditions.flatMap((p) => factPoints(p)))
  const open = [...names].filter((name) => !(name in seed)).length
  return open + (lemma.id.startsWith('transitive_') ? 10 : 0)
}

function cached<V>(map: WeakMap<ProofState, Map<string, V>>, state: ProofState): Map<string, V> {
  const existing = map.get(state)
  if (existing) return existing
  const created = new Map<string, V>()
  map.set(state, created)
  return created
}

function planClaim(claim: Fact, state: ProofState, depth: number, search: Search): Plan | null {
  if (hasFact(state, claim)) return { steps: [], state, binding: {} }
  const key = factKey(claim)
  const failedAt = cached(search.failedAt, state)
  if ((failedAt.get(key) ?? -1) >= depth || spent(search)) return null
  const verdicts = cached(search.direct, state)
  const direct =
    verdicts.get(key) ?? validateEasy(claim, state, ALL_LEMMAS, { skipSuggestions: true })
  verdicts.set(key, direct)
  if (direct.ok) {
    return { steps: [{ claim, lemma: direct.lemma }], state: direct.state, binding: {} }
  }
  if (depth > 0) {
    // Cheapest lemmas first.
    const options = ALL_LEMMAS.filter(
      (lemma) => lemma.conclusion.kind === claim.kind && lemma.preconditions.length > 0,
    )
      .flatMap((lemma) => unifyAny(lemma.conclusion, claim, {}).map((seed) => ({ lemma, seed })))
      .sort((x, y) => planCost(x.lemma, x.seed) - planCost(y.lemma, y.seed))
    for (const { lemma, seed } of options) {
      const plan = planPreconditions(lemma.preconditions, seed, state, depth - 1, search)
      if (!plan || !tryLemma(claim, lemma, plan.state).ok) continue
      return {
        steps: [...plan.steps, { claim, lemma }],
        state: addFact(plan.state, claim),
        binding: {},
      }
    }
  }
  failedAt.set(key, depth)
  return null
}

/** Every segment on a drawn line, and every angle between two drawn rays. */
function drawnParts(
  drawing: PlanDrawing,
  onOneLine: (points: readonly PointName[]) => boolean,
): Search['parts'] {
  const segments: Seg[] = drawing.lines.flatMap((line) =>
    line.flatMap((p, i) => line.slice(i + 1).map((q) => [p, q] as Seg)),
  )
  const angles: Angle[] = drawing.pointNames.flatMap((vertex) => {
    const ends = drawing.pointNames.filter((p) => p !== vertex && onOneLine([p, vertex]))
    return ends.flatMap((p, i) =>
      ends
        .slice(i + 1)
        .filter((q) => !onOneLine([p, vertex, q]))
        .map((q) => [p, vertex, q] as Angle),
    )
  })
  return { segment_eq: segments, angle_eq: angles }
}

/**
 * The steps from the student's facts to `goal`, in order; empty when the
 * goal is already proved; null when the search finds no path within its
 * bounds.
 */
export function planProof(
  goal: Fact,
  state: ProofState,
  drawing: PlanDrawing,
  { timeMs = TIME_BUDGET_MS }: { timeMs?: number } = {},
): readonly PlannedStep[] | null {
  const lines = drawing.lines.map((line) => new Set(line))
  const onOneLine = (points: readonly PointName[]) =>
    lines.some((line) => points.every((point) => line.has(point)))
  const search: Search = {
    points: drawing.pointNames,
    onOneLine,
    parts: drawnParts(drawing, onOneLine),
    direct: new WeakMap(),
    failedAt: new WeakMap(),
    budget: CHECK_BUDGET,
    deadline: Date.now() + timeMs,
  }
  for (let depth = 0; depth <= MAX_DEPTH; depth++) {
    const plan = planClaim(goal, state, depth, search)
    if (plan) return plan.steps
    if (search.budget < 0 || Date.now() > search.deadline) break
  }
  return null
}
