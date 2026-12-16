/**
 * "מה לומדים עכשיו בכיתה?": the course's chapters to pick the one the class
 * is on. The course page then recommends from that chapter.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/web/components/dialog'
import { useTranslations } from '@/ui/web/providers/I18n'

export interface ClassChapterOption {
  slug: string
  title: string
}

interface ClassChapterDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  chapters: ClassChapterOption[]
  onPick: (chapterSlug: string) => void
}

export function ClassChapterDialog({
  open,
  onOpenChange,
  chapters,
  onPick,
}: ClassChapterDialogProps) {
  const t = useTranslations('coursePage.hub.main')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('pickTitle')}</DialogTitle>
          <DialogDescription>{t('pickSub')}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-content-gap-xs">
          {chapters.map((chapter) => (
            <button
              key={chapter.slug}
              type="button"
              className="min-h-[44px] rounded-lg border border-border px-4 py-2 text-start text-body-sm transition-colors duration-normal hover:bg-muted"
              onClick={() => onPick(chapter.slug)}
            >
              {chapter.title}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
