/**
 * The homework screen. The exercise comes as a photo or a file, never typed:
 * either opens a fresh Ask room with it (dropping a file on the screen works
 * too). Below, the student's earlier Ask rooms for the course, to pick one
 * back up. Signed-out visitors are sent to log in before anything is uploaded.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { Loader2, Upload } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'

import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'

import { useCourseComposerDropToAsk } from '../CourseComposer/useCourseComposerDropToAsk'
import { RecentAskChats } from './RecentAskChats'
import { UploadActions } from './UploadActions'

interface HomeworkPickerProps {
  courseId: string
  isSignedIn: boolean
  loginHref: string
}

export function HomeworkPicker({ courseId, isSignedIn, loginHref }: HomeworkPickerProps) {
  const t = useTranslations('coursePage.hub.finder')
  const tComposer = useTranslations('coursePage.composer')
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  // Uploads and Ask rooms belong to an account, so a signed-out student signs
  // in first and comes back here.
  const goToLogin = () => router.push(loginHref)

  const handleFile = (file: File) => {
    if (isSignedIn) void uploadFile(file)
    else goToLogin()
  }

  const { isUploading, isDragOver, dropHandlers, uploadFile } = useCourseComposerDropToAsk({
    courseId,
    onFileDrop: handleFile,
    invalidTypeLabel: tComposer('dropInvalidType'),
    failureLabel: tComposer('dropFailed'),
  })

  const onPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  return (
    <div className={cn('homework-picker', isDragOver && 'drag-over')} {...dropHandlers}>
      <h2 id="finder-title">{t('homeworkTitle')}</h2>
      <p>{t('homeworkSub')}</p>
      <UploadActions
        t={t}
        disabled={isUploading}
        onCamera={() => (isSignedIn ? cameraInputRef.current?.click() : goToLogin())}
        onUpload={() => (isSignedIn ? fileInputRef.current?.click() : goToLogin())}
      />
      {(isDragOver || isUploading) && (
        <p className="homework-status" role="status" aria-live="polite">
          {isUploading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{isUploading ? tComposer('dropUploading') : tComposer('dropHint')}</span>
        </p>
      )}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept="image/*,application/pdf,.pdf"
        onChange={onPicked}
      />
      <input
        ref={cameraInputRef}
        type="file"
        className="hidden"
        accept="image/*"
        capture="environment"
        onChange={onPicked}
      />
      <RecentAskChats courseId={courseId} isSignedIn={isSignedIn} />
    </div>
  )
}
