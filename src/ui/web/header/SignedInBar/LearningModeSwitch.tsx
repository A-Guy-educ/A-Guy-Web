'use client'

import { House, School } from 'lucide-react'
import { toast } from 'sonner'

import { LEARNING_MODES, type LearningMode } from '@/infra/learning-state/learning-mode'
import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'

const ICONS = { class: School, solo: House } as const

interface LearningModeSwitchProps {
  mode: LearningMode
  onSwitch: (next: LearningMode) => Promise<boolean>
  disabled: boolean
}

/** A school student's "בית ספר" / "פרטי" switch in the signed-in header. */
export function LearningModeSwitch({ mode, onSwitch, disabled }: LearningModeSwitchProps) {
  const t = useTranslations('common.header.learningMode')

  const pick = async (next: LearningMode) => {
    if (!(await onSwitch(next))) toast.error(t('saveFailed'))
  }

  return (
    <div
      role="group"
      aria-label={t('label')}
      className="flex items-center rounded-full border border-border bg-muted/40 p-0.5"
    >
      {LEARNING_MODES.map((option) => {
        const Icon = ICONS[option]
        const active = option === mode
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => pick(option)}
            className={cn(
              'flex h-8 items-center gap-1 rounded-full px-2.5 font-semibold transition-colors duration-normal disabled:cursor-wait sm:px-3',
              active
                ? 'bg-primary text-primary-foreground shadow-elevation-1'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="hidden h-4 w-4 sm:block" aria-hidden />
            {/* The size sits on the span: cn() would drop a text-body-* next to a text colour. */}
            <span className="whitespace-nowrap text-body-xs sm:text-body-sm">{t(option)}</span>
          </button>
        )
      })}
    </div>
  )
}
