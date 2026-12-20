/**
 * Geometry Proof Question
 * A geometry drawing with goals: the student proves them one step at a time,
 * each step a claim and its reason, checked by the proof engine as it is
 * added. In hard mode the student picks each reason; in easy mode the engine
 * finds it. The proof is done (and auto-graded) once every goal is proved.
 *
 * The drawing is linked to the proof: the step the pointer is on (or the
 * claim being typed) lights up in it, and tapping a segment, angle or
 * triangle fills the box the student is on.
 *
 * Layout mirrors ProofQuestion: the drawing sits beside the proof on wide
 * containers and under the prompt on narrow ones (a container query, so
 * the chat bubble stacks like a phone does).
 */

'use client'

import { useMemo, useState } from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import { formatFactHe } from '@/lib/geometry-engine/format-he'
import { isGoalProved, type ProofMode } from '@/lib/geometry-engine/proof-problem'
import { Button } from '@/ui/web/components/button'
import { useLocale } from '@/ui/web/providers/I18n'
import type { GeometryProofBlock, RichTextBlock, UserAnswer } from '../../types'
import { GeometryRenderer } from '../../blocks/GeometryRenderer'
import { RichTextRenderer } from '../../blocks/RichTextRenderer'
import { claimableKinds, factRefs } from './claimFields'
import { ProofFeedback } from './ProofFeedback'
import { ProofStepInput } from './ProofStepInput'
import { ProofSteps } from './ProofSteps'
import type { Translate } from './proofText'
import { useClaimDraft } from './useClaimDraft'
import { useGeometryProof } from './useGeometryProof'

interface GeometryProofQuestionProps {
  question: GeometryProofBlock
  answer: UserAnswer
  onChange: (answer: UserAnswer) => void
  /** A step turned down for its math (not a slip like restating a step). */
  onWrongStep?: () => void
  disabled: boolean
  t: Translate
}

const MODES: readonly ProofMode[] = ['hard', 'easy']

export function GeometryProofQuestion({
  question,
  answer,
  onChange,
  onWrongStep,
  disabled,
  t,
}: GeometryProofQuestionProps) {
  const locale = useLocale()
  const proof = useGeometryProof(question, answer, onChange, onWrongStep)
  const { problem } = proof
  const kinds = useMemo(() => claimableKinds(problem), [problem])
  const draft = useClaimDraft(kinds, problem.pointNames)
  const [linkedRow, setLinkedRow] = useState<number | null>(null)
  const locked = disabled || proof.solved

  const linkedFact = (linkedRow !== null ? proof.steps[linkedRow]?.claim : null) ?? draft.claim
  const linkedKey = linkedFact ? JSON.stringify(linkedFact) : ''
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by content: the draft claim is rebuilt every render
  const highlight = useMemo(() => (linkedFact ? factRefs(linkedFact) : []), [linkedKey])

  const handleAdd = () => {
    if (draft.claim && proof.addStep(draft.claim, draft.reason || null)) draft.clear()
  }

  const prompt: RichTextBlock = {
    ...question.prompt,
    id: `${question.id}-prompt`,
    mediaIds: question.prompt.mediaIds || [],
  }

  return (
    <div className="@container w-full">
      <div className="grid grid-cols-1 gap-y-content-gap @min-[600px]:grid-cols-[minmax(0,1fr)_minmax(15rem,38%)] @min-[600px]:gap-x-8">
        <div className="flex min-w-0 flex-col gap-content-gap @min-[600px]:col-start-1 @min-[600px]:row-start-1">
          <div className="rounded-2xl border border-border/40 bg-background/60 p-content-gap dark:border-border/60 dark:bg-card dark:shadow-card">
            <div
              className="mb-3 h-1 w-8 rounded-full"
              style={{ backgroundColor: 'hsl(var(--tab-learn))' }}
            />
            <div className="text-body-md font-medium leading-relaxed text-foreground">
              <RichTextRenderer block={prompt} />
            </div>
          </div>

          <div className="rounded-xl border border-border/40 bg-muted/30 px-4 py-3">
            {problem.shownGivens.length > 0 && (
              <>
                <div className="mb-2 text-body-xs font-bold text-muted-foreground">
                  {t('geometryProof.givens')}
                </div>
                <ul className="mb-3 flex flex-wrap gap-content-gap-xs">
                  {problem.shownGivens.map((fact, i) => (
                    <li
                      key={i}
                      className="rounded-md bg-background px-2 py-0.5 text-body-sm text-foreground"
                      dir="ltr"
                    >
                      {formatFactHe(fact)}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mb-2 text-body-xs font-bold text-muted-foreground">
              {t('geometryProof.goals')}
            </div>
            <ul className="flex flex-col gap-1">
              {problem.goals.map((goal, i) => {
                const proved = isGoalProved(proof.state, goal)
                return (
                  <li key={i} className="flex items-center gap-content-gap-xs text-body-md">
                    {proved ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                    )}
                    <span className={proved ? 'text-success' : 'text-foreground'} dir="ltr">
                      {formatFactHe(goal)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <figure className="m-0 w-full min-w-0 max-w-[26rem] self-start justify-self-center @min-[600px]:col-start-2 @min-[600px]:row-span-3 @min-[600px]:row-start-1 @min-[600px]:max-w-none">
          <GeometryRenderer
            blockId={`${question.id}-proof`}
            spec={question.geometry}
            displaySize={question.displaySize}
            highlight={highlight}
            onPick={locked ? undefined : (ref) => ref && draft.pick(ref)}
          />
          {!locked && (
            <figcaption className="text-center text-body-sm text-muted-foreground">
              {t('geometryProof.linkHint')}
            </figcaption>
          )}
        </figure>

        <div className="min-w-0 @min-[600px]:col-start-1 @min-[600px]:row-start-2">
          <ProofSteps
            steps={proof.steps}
            linkedRow={linkedRow}
            onLinkRow={setLinkedRow}
            onRemoveLast={locked ? null : proof.removeLastStep}
            t={t}
            locale={locale}
          />
        </div>

        {/* Once every goal is proved the question card shows the result; nothing left to add. */}
        {!locked && (
          <div className="flex min-w-0 flex-col gap-content-gap @min-[600px]:col-start-1 @min-[600px]:row-start-3">
            <div
              className="flex flex-wrap items-center gap-content-gap-xs text-body-sm"
              role="group"
              aria-label={t('geometryProof.mode')}
            >
              <span className="text-muted-foreground">{t('geometryProof.mode')}</span>
              {MODES.map((mode) => (
                <Button
                  key={mode}
                  size="sm"
                  variant={proof.mode === mode ? 'default' : 'outline'}
                  aria-pressed={proof.mode === mode}
                  onClick={() => proof.setMode(mode)}
                  className="rounded-full"
                >
                  {t(mode === 'hard' ? 'geometryProof.modeHard' : 'geometryProof.modeEasy')}
                </Button>
              ))}
            </div>
            <ProofStepInput
              draft={draft}
              kinds={kinds}
              mode={proof.mode}
              onAdd={handleAdd}
              t={t}
              locale={locale}
            />
            {proof.rejection && (
              <ProofFeedback
                rejection={proof.rejection}
                onUseFact={draft.fill}
                t={t}
                locale={locale}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
