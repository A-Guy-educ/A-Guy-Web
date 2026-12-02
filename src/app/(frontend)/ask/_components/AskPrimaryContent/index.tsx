'use client'

import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { takeAskPendingQuestion } from '@/client/state/sessionStorage/askPendingQuestion'
import { interactiveLessonToGuidedExplanation } from '@/infra/llm/services/interactive-lesson/lesson-to-guided-explanation'
import { shrinkImageForUpload } from '@/infra/media/shrinkImageForUpload'
import { GuidedExplanationRunner } from '@/ui/web/GuidedExplanationRunner'
import { LessonNotebookPane } from '@/ui/web/notebook/LessonNotebookPane'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  MessageSquare,
  PlusCircle,
  RotateCcw,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type {
  AskMediaAttachEvent,
  AskMediaRestoreEvent,
  AskPendingMediaPayload,
  ExerciseFile,
} from '../ask-types'
import {
  ASK_MEDIA_ATTACH_EVENT,
  ASK_MEDIA_CLEAR_EVENT,
  ASK_MEDIA_RESTORE_EVENT,
  ASK_QUESTION_PREFILL_EVENT,
  getAskPendingMediaKey,
} from '../ask-types'
import { AskExerciseCard } from '../AskExerciseCard'
import { AskPdfWorkspace } from '../AskPdfWorkspace'
import { useGenerateLesson } from '../InteractivePlayer/useGenerateLesson'

function dispatchMediaAttach(detail: AskMediaAttachEvent) {
  window.dispatchEvent(new CustomEvent(ASK_MEDIA_ATTACH_EVENT, { detail }))
}

/** Park the room's current media so refresh / re-entry restores it, even before it's sent. */
function savePendingMedia(contextKey: string | undefined, payload: AskPendingMediaPayload) {
  if (!contextKey) return
  window.sessionStorage.setItem(getAskPendingMediaKey(contextKey), JSON.stringify(payload))
}

function hasPendingMedia(contextKey: string | undefined): boolean {
  return !!contextKey && window.sessionStorage.getItem(getAskPendingMediaKey(contextKey)) !== null
}

interface AskPrimaryContentProps {
  /**
   * Conversation contextKey — scopes the sessionStorage pending-media
   * lookup to this room so a drop in one Ask conversation doesn't bleed
   * into another, and so the dropped file survives sibling-tree remounts
   * (e.g. SplitPaneLayout's breakpoint switch when DevTools toggles).
   */
  contextKey?: string
}

export function AskPrimaryContent({ contextKey }: AskPrimaryContentProps) {
  const t = useTranslations('homepage.ask')
  const locale = useLocale()
  const { user } = useCurrentUser()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [currentFile, setCurrentFile] = useState<ExerciseFile | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  // Hides the player without discarding the lesson, so user can return to the
  // exercise card view (image + buttons) and re-enter the same lesson via
  // the Resume button without regenerating.
  const [showPlayer, setShowPlayer] = useState(true)
  const { lesson, status, error, generate, reset: resetLesson } = useGenerateLesson()

  // Revoke blob URL on unmount
  useEffect(() => {
    return () => {
      if (currentFile?.url.startsWith('blob:')) URL.revokeObjectURL(currentFile.url)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup only
  }, [])

  // Clear image when AI rejects it so student can upload a new one
  useEffect(() => {
    const handler = () => {
      if (currentFile?.url.startsWith('blob:')) URL.revokeObjectURL(currentFile.url)
      setCurrentFile(null)
      if (contextKey) {
        window.sessionStorage.removeItem(getAskPendingMediaKey(contextKey))
      }
    }
    window.addEventListener(ASK_MEDIA_CLEAR_EVENT, handler)
    return () => window.removeEventListener(ASK_MEDIA_CLEAR_EVENT, handler)
  }, [currentFile, contextKey])

  // Restore image from conversation history (or from a composer drop handoff).
  // A room-scoped sessionStorage entry wins: it's this tab's latest upload,
  // which may not have been sent (and so isn't in history) yet.
  useEffect(() => {
    const handler = (e: Event) => {
      if (hasPendingMedia(contextKey)) return
      const { mediaId, filename, url, mimeType } = (e as CustomEvent<AskMediaRestoreEvent>).detail
      setCurrentFile({
        id: Date.now(),
        title: filename.replace(/\.[^/.]+$/, '') || 'Uploaded image',
        url,
        date: '',
        mediaId,
        isUploading: false,
        filename,
        mimeType,
      })
      dispatchMediaAttach({ mediaId, filename })
    }
    window.addEventListener(ASK_MEDIA_RESTORE_EVENT, handler)
    return () => window.removeEventListener(ASK_MEDIA_RESTORE_EVENT, handler)
  }, [contextKey])

  // Pending-media handoff from the course search composer: a dropped file was
  // uploaded + a conversation was spun up before navigation, and the media
  // metadata was parked on sessionStorage under a per-room key. Read it on
  // every mount keyed by contextKey (and leave it in place) so the dropped
  // file survives sibling-tree remounts — e.g. SplitPaneLayout flipping
  // between its desktop and mobile branches when the viewport crosses the
  // lg breakpoint (DevTools open/close is the usual trigger). The entry
  // is only removed when the student explicitly clears or starts over.
  // Also defer the chat-attach dispatch by a microtask so the sibling
  // ChatInterface listener (which attaches later in sibling order) has
  // mounted first.
  useEffect(() => {
    if (typeof window === 'undefined' || !contextKey) return
    const raw = window.sessionStorage.getItem(getAskPendingMediaKey(contextKey))
    if (!raw) return
    let payload: AskPendingMediaPayload
    try {
      payload = JSON.parse(raw) as AskPendingMediaPayload
    } catch {
      return
    }
    const { mediaId, filename, mimeType, url } = payload
    if (!mediaId || !filename) return
    setCurrentFile({
      id: Date.now(),
      title: filename.replace(/\.[^/.]+$/, '') || 'Uploaded image',
      url,
      date: '',
      mediaId,
      isUploading: false,
      filename,
      mimeType,
    })
    queueMicrotask(() => {
      dispatchMediaAttach({ mediaId, filename })
    })
  }, [contextKey])

  // Question typed in the course composer before the handoff. Deferred like
  // the media attach above so ChatInterface's listener is mounted.
  useEffect(() => {
    if (!contextKey) return
    const question = takeAskPendingQuestion(contextKey)
    if (!question) return
    queueMicrotask(() => {
      window.dispatchEvent(new CustomEvent(ASK_QUESTION_PREFILL_EVENT, { detail: { question } }))
    })
  }, [contextKey])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    if (currentFile?.url.startsWith('blob:')) URL.revokeObjectURL(currentFile.url)

    const previewUrl = URL.createObjectURL(file)
    const title = file.name.replace(/\.[^/.]+$/, '')
    const fileId = Date.now()
    setCurrentFile({
      id: fileId,
      title,
      url: previewUrl,
      date: new Date().toLocaleDateString('he-IL'),
      isUploading: true,
      mimeType: file.type,
    })
    setIsUploading(true)

    try {
      const upload = await shrinkImageForUpload(file)
      const formData = new FormData()
      formData.append('file', upload)
      const response = await fetch('/api/media', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
      if (!response.ok) throw new Error('Upload failed')
      const doc = await response.json()
      const mediaId = doc.doc?.id || doc.id
      const filename = doc.doc?.filename || doc.filename || upload.name
      const uploadedUrl: string | undefined = doc.doc?.url || doc.url
      // Swap the local blob: preview URL for the server-side URL. Chrome
      // blocks blob-sourced PDFs inside iframes with "this content is
      // blocked", so for PDFs the ExerciseCard needs the real Vercel Blob
      // URL to route through our /api/pdfjs-viewer proxy. Image previews
      // work either way; using the server URL avoids keeping the blob
      // around after the ObjectURL is revoked below.
      setCurrentFile((prev) =>
        prev && prev.id === fileId
          ? { ...prev, mediaId, isUploading: false, url: uploadedUrl ?? prev.url, filename }
          : prev,
      )
      if (uploadedUrl) {
        URL.revokeObjectURL(previewUrl)
        savePendingMedia(contextKey, { mediaId, filename, mimeType: upload.type, url: uploadedUrl })
      }
      dispatchMediaAttach({ mediaId, filename })
    } catch {
      toast.error(t('uploadFailed'))
      URL.revokeObjectURL(previewUrl)
      setCurrentFile(null)
    } finally {
      setIsUploading(false)
    }
  }

  const handleGenerate = () => {
    if (!currentFile?.mediaId || status === 'generating') return
    setShowPlayer(true)
    generate(currentFile.mediaId, locale === 'he' ? 'he' : 'en')
  }

  // Hide the player but keep the image + lesson intact, so the user can
  // re-enter via "Resume" without regenerating.
  const handleBackToExercise = () => {
    setShowPlayer(false)
  }

  // Re-enter the existing player without regenerating.
  const handleResumePlayer = () => {
    setShowPlayer(true)
  }

  // Full reset — clears everything including the lesson and the image.
  const handleStartOver = () => {
    if (currentFile?.url.startsWith('blob:')) URL.revokeObjectURL(currentFile.url)
    setCurrentFile(null)
    resetLesson()
    setShowPlayer(true)
    if (contextKey) {
      window.sessionStorage.removeItem(getAskPendingMediaKey(contextKey))
    }
  }

  const guidedPayload = lesson ? interactiveLessonToGuidedExplanation(lesson) : null

  // PDF uploads need the full primary-content pane (width + height) so the
  // PDF.js viewer matches the lesson media tab. Images stay in the centered
  // max-w-2xl card layout.
  const isPdfFile = currentFile
    ? currentFile.mimeType === 'application/pdf' ||
      /\.pdf(\?|#|$)/i.test(currentFile.url) ||
      /\.pdf$/i.test(currentFile.title)
    : false

  // Once a PDF is uploaded, drop the title/upload chrome and the surrounding
  // padding so the PDF.js viewer + FloatingNotebook own the entire pane.
  const isPdfUploaded = isPdfFile && !!currentFile

  // Full-screen player takeover (only when explicitly showing it)
  if (status === 'done' && guidedPayload && showPlayer) {
    return (
      <div className="h-full flex flex-col">
        <button
          onClick={handleBackToExercise}
          className="flex items-center gap-content-gap-xs px-4 py-2 text-body-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          {t('backToUpload')}
        </button>
        <div className="flex-1 overflow-auto py-section-xs">
          <GuidedExplanationRunner payload={guidedPayload} />
        </div>
      </div>
    )
  }

  if (isPdfUploaded) {
    return (
      <div className="h-full w-full min-h-0">
        <AskPdfWorkspace file={currentFile} contextKey={contextKey} />
      </div>
    )
  }

  const material = (
    <div className="p-card-padding md:p-10 h-full min-h-0 flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto w-full">
        <header className="mb-10 text-center md:text-right">
          <h1 className="text-display-md font-black mb-2">{t('pageTitle')}</h1>
          <p className="text-muted-foreground">{t('pageSubtitle')}</p>
        </header>

        {!currentFile?.mediaId && (
          <div className="flex justify-center mb-10">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center gap-3 px-8 py-content-gap rounded-2xl font-black bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-normal shadow-elevation-3 hover:shadow-elevation-4 hover:-translate-y-0.5 group disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <PlusCircle className="w-6 h-6 group-hover:rotate-90 transition-transform duration-slow" />
              )}
              <span>{t('uploadButton')}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*,application/pdf"
              className="hidden"
            />
          </div>
        )}

        {/* Generation loading/error */}
        {status === 'generating' && (
          <div className="flex items-center justify-center gap-3 py-section-sm">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
            <span className="text-body-md font-medium text-primary">{t('generatingLesson')}</span>
          </div>
        )}
        {status === 'error' && error && (
          <div className="px-5 py-section-xs mb-4 rounded-xl bg-error/5 border border-error/20">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-body-sm font-semibold text-error">
                  {t('generationFailedTitle')}
                </p>
                <p className="text-body-sm text-error/80 mt-1">{error}</p>
                <p className="text-body-sm text-muted-foreground mt-2">
                  {t('generationFailedFallback')}
                </p>
                <div className="flex flex-wrap gap-content-gap-xs mt-3">
                  <button
                    onClick={handleGenerate}
                    disabled={!currentFile?.mediaId}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-body-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t('tryAgain')}
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-foreground/80 text-body-sm">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {t('askInChatHint')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {currentFile && !isPdfFile && (
        <div className="max-w-2xl mx-auto w-full">
          <AskExerciseCard
            file={currentFile}
            onGenerate={handleGenerate}
            generationStatus={status}
            hasLesson={status === 'done' && !!guidedPayload}
            onResumeLesson={handleResumePlayer}
            onStartOver={handleStartOver}
          />
        </div>
      )}
    </div>
  )

  // An uploaded image gets the room's saved notebook, same as a PDF.
  if (!user || !contextKey || !currentFile?.mediaId || isPdfFile) return material

  return (
    <div className="flex h-full min-h-0 flex-col">
      <LessonNotebookPane
        scope={{ kind: 'ask', contextKey }}
        cutSource={{ kind: 'image', mediaId: currentFile.mediaId, label: currentFile.title }}
      >
        {material}
      </LessonNotebookPane>
    </div>
  )
}
