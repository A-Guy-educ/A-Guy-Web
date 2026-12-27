/**
 * A school student's "הכיתה החדשה" / "מורה פרטי" switch at the top of the
 * course page, above the course title, in both modes (see the school demo).
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { toast } from 'sonner'

import { useLearningMode } from '@/client/hooks/useLearningMode'
import { LEARNING_MODES, type LearningMode } from '@/infra/learning-state/learning-mode'
import { useTranslations } from '@/ui/web/providers/I18n'

export function LearningModeSwitch({ initialMode }: { initialMode: LearningMode }) {
  const t = useTranslations('coursePage.hub.learningMode')
  const { mode, switchTo, isSaving } = useLearningMode(initialMode)

  const pick = async (next: LearningMode) => {
    if (!(await switchTo(next))) toast.error(t('saveFailed'))
  }

  return (
    <div className="mode-switch">
      <div className="mode-switch-group" role="group" aria-label={t('label')}>
        {LEARNING_MODES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === mode}
            disabled={isSaving}
            onClick={() => pick(option)}
          >
            {t(option)}
          </button>
        ))}
      </div>
    </div>
  )
}
