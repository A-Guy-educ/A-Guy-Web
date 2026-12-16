'use client'

import { Check, X } from 'lucide-react'
import { formatFactHe } from '@/lib/geometry-engine/format-he'
import type { Fact } from '@/lib/geometry-engine/types'
import type { ProofRejection } from './useGeometryProof'
import { lemmaName, type Translate } from './proofText'

const MESSAGE_KEY: Record<ProofRejection['why'], string> = {
  not_given: 'geometryProof.notGiven',
  is_given: 'geometryProof.isGiven',
  already_proved: 'geometryProof.alreadyProved',
  wrong_reason: 'geometryProof.wrongReason',
  not_justified: 'geometryProof.notJustified',
}

/** At most this many hints or suggestions, so the help stays readable. */
const MAX_ITEMS = 2

interface ProofFeedbackProps {
  rejection: ProofRejection
  /** Writes a fact into the step boxes. */
  onUseFact: (fact: Fact) => void
  t: Translate
  locale: string
}

function FactButton({ fact, onUseFact }: { fact: Fact; onUseFact: (fact: Fact) => void }) {
  return (
    <button
      type="button"
      onClick={() => onUseFact(fact)}
      className="rounded-md bg-primary/10 px-2 py-0.5 text-primary hover:bg-primary/20"
      dir="ltr"
    >
      {formatFactHe(fact)}
    </button>
  )
}

/** Why a step was turned down, and what the engine found that could help. */
export function ProofFeedback({ rejection, onUseFact, t, locale }: ProofFeedbackProps) {
  const failure = rejection.why === 'not_justified' ? rejection.failure : null
  const hints = failure?.hints?.slice(0, MAX_ITEMS) ?? []
  const suggestions = failure?.suggestions?.slice(0, MAX_ITEMS) ?? []
  const diagnostics = hints.length === 0 ? failure?.diagnostics : undefined

  return (
    <div
      role="status"
      className="flex flex-col gap-content-gap-xs rounded-xl border border-error/40 bg-error/5 px-4 py-3 text-body-sm"
    >
      <p className="font-medium text-foreground">
        <span dir="ltr">{formatFactHe(rejection.claim)}</span>
        {' — '}
        {t(MESSAGE_KEY[rejection.why])}
      </p>

      {hints.map((hint, i) => (
        <p key={`hint-${i}`} className="text-foreground">
          {t('geometryProof.oneStepAway')}{' '}
          <FactButton fact={hint.missingFact} onUseFact={onUseFact} />{' '}
          <span className="text-muted-foreground">({lemmaName(hint.viaLemma, locale)})</span>
        </p>
      ))}

      {suggestions.length > 0 && (
        <p className="flex flex-wrap items-center gap-content-gap-xs text-foreground">
          {t('geometryProof.didYouMean')}
          {suggestions.map((s, i) => (
            <FactButton key={`suggestion-${i}`} fact={s.fact} onUseFact={onUseFact} />
          ))}
        </p>
      )}

      {diagnostics && (
        <div className="text-foreground">
          <p>
            {t('geometryProof.closestTheorem')} {lemmaName(diagnostics.lemma, locale)}
          </p>
          <ul className="mt-1 flex flex-col gap-1">
            {diagnostics.preconditions.map((check, i) => (
              <li key={i} className="flex items-center gap-content-gap-xs">
                {check.satisfied ? (
                  <Check className="h-4 w-4 shrink-0 text-success" aria-hidden />
                ) : (
                  <X className="h-4 w-4 shrink-0 text-error" aria-hidden />
                )}
                <span dir="ltr">{formatFactHe(check.substituted)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
