'use client'

import type { KeyboardEvent } from 'react'
import { Button } from '@/ui/web/components/button'
import { Input } from '@/ui/web/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/web/components/select'
import { GIVEN_REASON, lemmasConcluding, type ProofMode } from '@/lib/geometry-engine/proof-problem'
import type { FactKind } from '@/lib/geometry-engine/types'
import { cn } from '@/infra/utils/ui'
import { lemmaName, type Translate } from './proofText'
import type { useClaimDraft } from './useClaimDraft'

interface ProofStepInputProps {
  draft: ReturnType<typeof useClaimDraft>
  kinds: readonly FactKind[]
  mode: ProofMode
  onAdd: () => void
  t: Translate
  locale: string
}

/** One proof step: the kind of claim, its points box by box, and (in hard mode) the reason. */
export function ProofStepInput({ draft, kinds, mode, onAdd, t, locale }: ProofStepInputProps) {
  const { shape } = draft
  const needsReason = mode === 'hard'
  const canAdd = draft.claim !== null && (!needsReason || draft.reason !== '')

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || !canAdd) return
    e.preventDefault()
    onAdd()
  }

  return (
    <div
      className="flex flex-col gap-content-gap rounded-xl border border-border/40 bg-muted/30 p-content-gap"
      onKeyDown={handleKeyDown}
    >
      <Select value={draft.kind} onValueChange={(kind) => draft.setKind(kind as FactKind)}>
        <SelectTrigger aria-label={t('geometryProof.claimKind')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {kinds.map((kind) => (
            <SelectItem key={kind} value={kind}>
              {t(`geometryProof.kinds.${kind}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div
        className="flex flex-wrap items-center justify-center gap-content-gap-xs font-mono text-body-lg"
        dir="ltr"
      >
        {shape.boxes.map((box, i) => (
          <span key={`${draft.kind}-${i}`} className="flex items-center gap-1">
            {i > 0 && shape.separator && (
              <span className="px-1 text-muted-foreground">{shape.separator}</span>
            )}
            {box.prefix && <span className="text-foreground">{box.prefix}</span>}
            <Input
              value={draft.texts[i] ?? ''}
              onChange={(e) => draft.setBox(i, e.target.value)}
              onFocus={() => draft.setActiveBox(i)}
              aria-label={`${t('geometryProof.points')} ${i + 1}`}
              placeholder={'·'.repeat(box.size)}
              autoComplete="off"
              spellCheck={false}
              className={cn(
                'h-12 text-center font-mono text-body-lg uppercase',
                box.size === 1
                  ? 'w-14'
                  : box.size === 2
                    ? 'w-20'
                    : box.size === 3
                      ? 'w-24'
                      : 'w-28',
                draft.activeBox === i && 'border-primary',
              )}
            />
          </span>
        ))}
        {shape.degrees && (
          <span className="flex items-center gap-1">
            <span className="px-1 text-muted-foreground">=</span>
            <Input
              type="number"
              inputMode="numeric"
              value={draft.degrees}
              onChange={(e) => draft.setDegrees(e.target.value)}
              aria-label={t('geometryProof.degrees')}
              className="h-12 w-24 text-center font-mono text-body-lg"
            />
            <span className="text-muted-foreground">°</span>
          </span>
        )}
      </div>

      <div className="flex flex-col gap-content-gap-xs @min-[420px]:flex-row">
        {needsReason && (
          <Select value={draft.reason} onValueChange={draft.setReason}>
            <SelectTrigger aria-label={t('geometryProof.chooseReason')} className="min-w-0 flex-1">
              <SelectValue placeholder={t('geometryProof.chooseReason')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={GIVEN_REASON}>{t('geometryProof.given')}</SelectItem>
              {lemmasConcluding(draft.kind).map((lemma) => (
                <SelectItem key={lemma.id} value={lemma.id}>
                  {lemmaName(lemma, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button onClick={onAdd} disabled={!canAdd} className="rounded-xl font-bold">
          {t('geometryProof.addStep')}
        </Button>
      </div>
    </div>
  )
}
