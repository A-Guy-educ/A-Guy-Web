'use client'

import { uploadFileAsMedia } from '@/infra/media/uploadDataUrl'
import { logger } from '@/infra/utils/logger'
import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'
import { MathPicker } from '@/ui/web/shared/MathInput/MathPicker'
import { MixedMathInput, type MixedMathInputRef } from '@/ui/web/shared/MathInput/MixedMathInput'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  FileUp,
  Image as ImageIcon,
  Loader2,
  Plus,
  X,
} from 'lucide-react'
import { useCallback, useRef, useState } from 'react'

import {
  ChatInputQuotaBadge,
  ChatInputQuotaStatus,
  type ChatViewQuota,
  useChatViewQuota,
} from './ChatInputQuota'

interface ChatInputPanelProps {
  disabled?: boolean
  isSending: boolean
  placeholder: string
  sendLabel: string
  /**
   * Uploaded media ids arrive in the second arg; when it's empty the send is
   * a plain text message. The parent (`ChatLessonRunnerView`) forwards this
   * straight to `useChatChannel.send`, which now accepts an optional
   * `mediaIds` array.
   */
  onSubmit: (text: string, mediaIds: string[]) => void
  /** AI quota for the counter + upgrade offer; `null` hides both. */
  quota?: ChatViewQuota | null
}

interface UploadItem {
  localId: string
  file: File
  status: 'uploading' | 'complete' | 'failed'
  mediaId?: string
  error?: string
}

const MAX_ATTACHMENTS = 5
const ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf'

/**
 * The chat view's input panel with the student's AI quota. Its own component
 * so the quota is only fetched where the panel is shown (not for guests).
 */
export function ChatInputDock({
  isQuotaExhausted,
  ...panel
}: Omit<ChatInputPanelProps, 'disabled' | 'quota'> & { isQuotaExhausted: boolean }) {
  const quota = useChatViewQuota(panel.isSending, isQuotaExhausted)
  return <ChatInputPanel {...panel} disabled={quota?.exhausted} quota={quota} />
}

export function ChatInputPanel({
  disabled,
  isSending,
  placeholder,
  sendLabel,
  onSubmit,
  quota = null,
}: ChatInputPanelProps) {
  const t = useTranslations('courses')
  const [value, setValue] = useState('')
  const [toolbarOpen, setToolbarOpen] = useState(false)
  const [uploads, setUploads] = useState<UploadItem[]>([])
  // The input pill starts folded to give the chat area more vertical room on
  // small screens. The chevron on the physical left expands it on demand.
  const [isFolded, setIsFolded] = useState(true)
  const mathInputRef = useRef<MixedMathInputRef>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleInsertMath = useCallback((latex: string) => {
    mathInputRef.current?.insert(latex)
  }, [])

  const isUploading = uploads.some((u) => u.status === 'uploading')
  const hasFailedUpload = uploads.some((u) => u.status === 'failed')
  const completedMediaIds = uploads
    .filter((u): u is UploadItem & { mediaId: string } => u.status === 'complete' && !!u.mediaId)
    .map((u) => u.mediaId)

  const submit = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || disabled || isSending || isUploading || hasFailedUpload) return
    onSubmit(trimmed, completedMediaIds)
    setValue('')
    setUploads([])
    setToolbarOpen(false)
  }, [value, disabled, isSending, isUploading, hasFailedUpload, onSubmit, completedMediaIds])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submit()
  }

  const addFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return
      // Compute the batch + fire uploads OUTSIDE setUploads. React 18 StrictMode
      // double-invokes state updaters in dev; if we scheduled uploads from
      // inside the updater we'd upload each file twice and leak orphan media
      // docs for the losing invocation whose localIds never landed in state.
      const remaining = MAX_ATTACHMENTS - uploads.length
      if (remaining <= 0) return
      const nextItems: UploadItem[] = Array.from(files)
        .slice(0, remaining)
        .map((file) => ({
          localId: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          status: 'uploading',
        }))
      setUploads((prev) => [...prev, ...nextItems])
      for (const item of nextItems) {
        uploadFileAsMedia(item.file)
          .then((mediaId) =>
            setUploads((cur) =>
              cur.map((u) =>
                u.localId === item.localId ? { ...u, status: 'complete', mediaId } : u,
              ),
            ),
          )
          .catch((err: unknown) => {
            logger.error({ err }, 'Chat attachment upload failed')
            setUploads((cur) =>
              cur.map((u) =>
                u.localId === item.localId
                  ? {
                      ...u,
                      status: 'failed',
                      error: err instanceof Error ? err.message : 'Failed',
                    }
                  : u,
              ),
            )
          })
      }
    },
    [uploads.length],
  )

  const removeUpload = useCallback((localId: string) => {
    setUploads((cur) => cur.filter((u) => u.localId !== localId))
  }, [])

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'absolute bottom-0 inset-x-0 z-30 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] print:hidden',
        'bg-gradient-to-t from-background via-background/92 to-transparent',
        'pointer-events-none',
      )}
    >
      <div
        className="max-w-2xl mx-auto relative pointer-events-auto flex items-end gap-content-gap-xs"
        dir="ltr"
        data-math-controls
      >
        <button
          type="button"
          onClick={() => setIsFolded((v) => !v)}
          aria-label={isFolded ? t('chatExpandInput') : t('chatCollapseInput')}
          aria-expanded={!isFolded}
          title={isFolded ? t('chatExpandInput') : t('chatCollapseInput')}
          className={cn(
            'relative shrink-0 w-9 h-9 rounded-full border border-border bg-card/95 backdrop-blur-md',
            'text-foreground flex items-center justify-center shadow-elevation-1 transition-colors',
            'hover:bg-muted',
          )}
        >
          {isFolded ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {isFolded && quota && <ChatInputQuotaBadge quota={quota} />}
        </button>

        <div className={cn('flex-1 min-w-0', isFolded && 'hidden')} dir="rtl">
          {quota && <ChatInputQuotaStatus quota={quota} onSkip={() => setIsFolded(true)} />}
          {uploads.length > 0 && (
            <div className="flex flex-wrap gap-content-gap-xs mb-2">
              {uploads.map((u) => (
                <div
                  key={u.localId}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-body-sm border',
                    u.status === 'complete' && 'border-success/30 bg-success/10',
                    u.status === 'failed' && 'border-destructive/30 bg-destructive/10',
                    u.status === 'uploading' && 'border-border bg-muted',
                  )}
                >
                  {u.file.type.startsWith('image/') ? (
                    <ImageIcon
                      className={cn(
                        'w-4 h-4',
                        u.status === 'failed' ? 'text-destructive' : 'text-muted-foreground',
                      )}
                    />
                  ) : (
                    <FileUp
                      className={cn(
                        'w-4 h-4',
                        u.status === 'failed' ? 'text-destructive' : 'text-muted-foreground',
                      )}
                    />
                  )}
                  <span className="max-w-[120px] truncate text-foreground">{u.file.name}</span>
                  {u.status === 'uploading' && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                  )}
                  {u.status === 'failed' && (
                    <span className="text-body-xs text-destructive" title={u.error}>
                      {u.error || 'Failed'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeUpload(u.localId)}
                    className="p-0.5 hover:bg-destructive/20 rounded-full transition-colors"
                    aria-label={t('chatRemoveFile')}
                  >
                    <X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div
            className={cn(
              'flex items-center gap-content-gap-xs px-3 py-1.5 rounded-full',
              'bg-card/95 backdrop-blur-md border border-border shadow-card',
            )}
          >
            {/* Unified + menu: math atoms + image upload. Lives at the pill's
              right edge (dir=rtl, first flex child) opposite the Send button. */}
            {!disabled && (
              <button
                type="button"
                onClick={() => setToolbarOpen((v) => !v)}
                aria-label={t('insertFormula')}
                title={t('insertFormula')}
                className={cn(
                  'w-8 h-8 rounded-full shrink-0 flex items-center justify-center transition-all active:scale-90',
                  toolbarOpen
                    ? 'bg-primary text-primary-foreground border border-primary'
                    : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20',
                )}
              >
                <Plus className="w-4 h-4" />
              </button>
            )}

            <MixedMathInput
              ref={mathInputRef}
              value={value}
              onChange={setValue}
              onEnterKey={submit}
              disabled={disabled || isSending}
              placeholder={placeholder}
              className="flex-1 min-w-0 py-2 px-1"
            />

            {/* Hidden file input the picker's Image action triggers. */}
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT}
              multiple
              className="hidden"
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />

            <button
              type="submit"
              disabled={disabled || isSending || isUploading || hasFailedUpload || !value.trim()}
              aria-label={sendLabel}
              className={cn(
                'w-8 h-8 rounded-full shrink-0 flex items-center justify-center transition-all active:scale-90',
                'bg-primary text-primary-foreground hover:bg-primary/90 shadow-elevation-1',
                'disabled:opacity-50 disabled:cursor-not-allowed',
              )}
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowUp className="w-4 h-4" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {toolbarOpen && !disabled && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                className="absolute bottom-full inset-x-0 mb-2 rounded-lg border border-border bg-card/95 backdrop-blur-md shadow-card p-2"
                data-math-controls
              >
                <MathPicker
                  onInsert={handleInsertMath}
                  onClose={() => setToolbarOpen(false)}
                  onImageUpload={uploads.length < MAX_ATTACHMENTS ? openFilePicker : undefined}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </form>
  )
}
