'use client'

import { ChatMessageRole } from '@/infra/llm/chat-message-role'
import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { cn } from '@/infra/utils/ui'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'
import {
  ArrowUp,
  BookOpen,
  CheckCircle,
  FileText,
  FileUp,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  MessageSquare,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChatErrorSurface } from '../ChatErrorSurface'
import { ChatMessageView } from '../ChatMessageView'
import { ChatQuotaBar } from '../ChatQuotaBar'
import {
  ChatUpgradeOffer,
  NOTEBOOK_QUOTA_OFFER_EVENT,
  type NotebookQuotaOfferDetail,
} from '../ChatUpgradeOffer'
import { TTSButton } from '../TTSButton'
import { useChatQuota } from '../hooks/useChatQuota'
import { useNotebookChat } from '../hooks/useNotebookChat'
import { useTeacherProfileLabel } from '../hooks/useTeacherProfileLabel'
import { useTTS } from '../hooks/useTTS'
import { formatMessageTime } from '../utils/formatMessageTime'
import { formatAuthoredChatContent } from '@/infra/utils/formatAuthoredChatContent'
import { MathPicker } from '@/ui/web/shared/MathInput/MathPicker'
import { useChatToolsMenuEntries } from '@/ui/web/chat-tools/ChatToolsMenuContext'
import { ChatWelcomeTools } from '@/ui/web/chat-tools/ChatWelcomeTools'
import { MixedMathInput, type MixedMathInputRef } from '@/ui/web/shared/MathInput/MixedMathInput'
import { FormulaSheetButton } from '@/ui/web/shared/FormulaSheetViewer/FormulaSheetButton'
import { FormulaSheetContent } from '@/ui/web/shared/FormulaSheetViewer/FormulaSheetContent'
import { uploadDataUrlAsMedia } from '@/infra/media/uploadDataUrl'
import { logger } from '@/infra/utils/logger'
import {
  CHAT_ATTACH_FILES_EVENT,
  type ChatAttachFilesDetail,
} from '@/ui/web/chat/attach-files-event'

export type ViewMode = 'PDF' | 'Chat'

export interface ChatInterfaceProps {
  // Context
  courseId?: string
  chapterId?: string
  lessonId?: string
  exerciseId?: string

  // Exercise context (optional - for injecting exercise context on navigation)
  // Using loose types to accommodate exercise shapes from different sources.
  currentExercise?: {
    id: string
    title: string
    content: {
      blocks: Array<{
        id: string
        type: string
        [key: string]: unknown
      }>
    }
  }
  mediaMap?: Record<
    string,
    {
      id: string
      url?: string | null
      filename?: string
      mimeType?: string
      altText?: string
    }
  >

  // Admin context - category for admin chat scope
  categoryId?: string

  // Admin mode - uses user-specific context without course/lesson context
  adminMode?: boolean
  userId?: string

  // Translations
  translationNamespace?: string

  // Features
  showQuickActions?: boolean
  showResetButton?: boolean
  showMathTools?: boolean

  // Formula Sheet
  formulaSheet?: import('@/infra/types/content').FormulaSheet | null

  // Override computed contextKey (e.g. for Ask page per-session conversations)
  contextKeyOverride?: string

  // Called when the server creates/returns a conversationId (e.g. after first message)
  onConversationCreated?: (conversationId: string, contextKey: string) => void

  // Display
  displayMode?: 'full' | 'input-only'

  // Mobile
  isMobile?: boolean
  viewMode?: ViewMode
  onModeToggle?: () => void
  onChatInteraction?: () => void
  fabOpen?: boolean
}

export function ChatInterface({
  courseId,
  chapterId,
  lessonId,
  exerciseId,
  currentExercise,
  mediaMap,
  categoryId,
  adminMode = false,
  userId,
  translationNamespace = 'homepage.ask',
  showQuickActions = false,
  showResetButton = false,
  showMathTools = false,
  formulaSheet,
  contextKeyOverride,
  onConversationCreated,
  displayMode = 'full',
  isMobile,
  viewMode,
  onModeToggle,
  onChatInteraction,
  fabOpen = false,
}: ChatInterfaceProps) {
  const t = useTranslations(translationNamespace)
  const tCourses = useTranslations('courses')
  const locale = useLocale()

  const {
    messages,
    inputValue,
    isLoading,
    isLoadingHistory,
    messagesContainerRef,
    messagesEndRef,
    inputRef,
    fileInputRef,
    contextKey,
    setInputValue,
    handleSubmit,
    sendMessage,
    handleQuickAction,
    handleReset,
    // Direct-to-Blob uploads
    directUploads,
    addDirectUploads,
    removeDirectUpload,
    retryDirectUpload,
    isDirectUploading,
    completedChatAssetIds,
    openFilePicker,
    // Error handling
    chatError,
    dismissError,
    quotaOffer,
    notebookQuotaOffer,
    // External media injection (Ask page uploads)
    addExternalMedia,
    askMedia: _askMedia,
    clearAskMedia: _clearAskMedia,
    // Programmatic message injection
    injectExerciseContext,
    clearPendingExerciseContext,
    addAssistantMessage,
    // Contextual help for incorrect answers
    sendContextualHelp,
    sendVisibleHelp,
    sendContextualHelpWithMedia,
    sendContextualHelpWithMediaId,
    checkNotebookPage,
  } = useNotebookChat({
    initialMessage: t('chatWelcome'),
    authRequiredMessage: t('chatAuthRequired'),
    errorMessage: tCourses('chatError'),
    attachmentUnavailableMessage: tCourses('chatAttachmentUnavailable'),
    retryLabel: tCourses('chatRetry'),
    hintPrompt: tCourses('chatHintPrompt'),
    solutionPrompt: tCourses('chatSolutionPrompt'),
    fullSolutionPrompt: tCourses('chatFullSolutionPrompt'),
    resetConfirmMessage: tCourses('chatResetConfirm'),
    resetSuccessMessage: tCourses('chatResetSuccess'),
    resetErrorMessage: tCourses('chatResetError'),
    acknowledgment: tCourses('chatAIAcknowledgment'),
    courseId,
    chapterId,
    lessonId,
    exerciseId,
    categoryId,
    adminMode,
    userId,
    contextKeyOverride,
    onConversationCreated,
  })

  const { speak, playingMessageId, pause, resume, setRate, isPaused, currentRate } = useTTS()

  // Teacher profile badge (authenticated users only)
  const { user: currentUser } = useCurrentUser()
  const { label: teacherProfileLabel } = useTeacherProfileLabel(!!currentUser)
  const isAdmin = (currentUser as unknown as { role?: string })?.role === 'admin'
  const quota = useChatQuota()
  const { refreshQuota } = quota
  // Out of AI quota: either a turn was just rejected (shown to anyone the
  // server turned away), or the counter already said so on load (hidden for
  // admins, like the counter itself).
  const offer =
    quotaOffer ??
    (currentUser && !isAdmin && quota.isLoaded && quota.isLimitReached
      ? { source: 'chat' as const, reason: 'messages' as const }
      : null)

  // A rejection lands the offer at the bottom of the conversation; bring it
  // into view and sync the counter with the server.
  useEffect(() => {
    if (!quotaOffer) return
    void refreshQuota()
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [quotaOffer, refreshQuota, messagesEndRef])

  // A rejected page check isn't a chat message: hand it to the notebook,
  // which shows it as a popup.
  useEffect(() => {
    if (!notebookQuotaOffer) return
    window.dispatchEvent(
      new CustomEvent<NotebookQuotaOfferDetail>(NOTEBOOK_QUOTA_OFFER_EVENT, {
        detail: { reason: notebookQuotaOffer.reason },
      }),
    )
  }, [notebookQuotaOffer])

  // Auto-send contextual help on incorrect answer (ref pattern for stable listener)
  const incorrectAnswerRef = useRef<(e: Event) => void>(() => {})
  incorrectAnswerRef.current = (e: Event) => {
    const { questionJson, studentAnswer } = (e as CustomEvent).detail as {
      questionJson: string
      studentAnswer: string
    }
    onChatInteraction?.()
    sendContextualHelp(
      `The student answered incorrectly. Here is the full question data:\n${questionJson}\n\nThe student's answer was: "${studentAnswer}"\n\nPlease help them understand why their answer is wrong and guide them toward the correct solution. Be encouraging and supportive.`,
    )
  }

  useEffect(() => {
    const handler = (e: Event) => incorrectAnswerRef.current(e)
    window.addEventListener('exercise-incorrect-answer', handler)
    return () => window.removeEventListener('exercise-incorrect-answer', handler)
  }, [])

  // Ask page: attach uploaded exercise images to the chat's pending media
  const askMediaAttachRef = useRef<(e: Event) => void>(() => {})
  askMediaAttachRef.current = (e: Event) => {
    const { mediaId, filename } = (e as CustomEvent).detail as {
      mediaId: string
      filename: string
    }
    addExternalMedia(mediaId, filename)
  }

  useEffect(() => {
    const handler = (e: Event) => askMediaAttachRef.current(e)
    window.addEventListener('ask-media-attach', handler)
    return () => window.removeEventListener('ask-media-attach', handler)
  }, [])

  // Notebook cuts (and any other feature) attaching files to the composer as
  // regular attachment chips — opens the chat on mobile and focuses the input.
  const attachFilesRef = useRef<(e: Event) => void>(() => {})
  attachFilesRef.current = (e: Event) => {
    const { files } = (e as CustomEvent<ChatAttachFilesDetail>).detail
    if (!files?.length) return
    onChatInteraction?.()
    addDirectUploads(files)
    inputRef.current?.focus()
  }

  useEffect(() => {
    const handler = (e: Event) => attachFilesRef.current(e)
    window.addEventListener(CHAT_ATTACH_FILES_EVENT, handler)
    return () => window.removeEventListener(CHAT_ATTACH_FILES_EVENT, handler)
  }, [])

  // Course composer → /ask handoff: prefill (not send) the student's question,
  // so they can check it or add to it first.
  useEffect(() => {
    const handler = (e: Event) => {
      const { question } = (e as CustomEvent<{ question: string }>).detail
      if (!question) return
      setInputValue(question)
      inputRef.current?.focus()
    }
    window.addEventListener('ask-question-prefill', handler)
    return () => window.removeEventListener('ask-question-prefill', handler)
  }, [setInputValue, inputRef])

  // FloatingAskButton: focus the chat input when the floating button is clicked
  useEffect(() => {
    const handleFocusChatInput = () => {
      onChatInteraction?.()
      inputRef.current?.focus()
    }
    window.addEventListener('focus-chat-input', handleFocusChatInput)
    return () => window.removeEventListener('focus-chat-input', handleFocusChatInput)
  }, [onChatInteraction, inputRef])

  // Ask page actions (hint, solution, check solution from canvas)
  const askActionRef = useRef<(e: Event) => void>(() => {})
  askActionRef.current = (e: Event) => {
    const { type, title, imageData, mediaId, pdfPageImage, pdfPageNumber } = (e as CustomEvent)
      .detail as {
      type: 'hint' | 'solution' | 'check' | 'page-check'
      title: string
      imageData?: string
      mediaId?: string
      pdfPageImage?: string
      pdfPageNumber?: number
    }
    onChatInteraction?.()
    if (type === 'hint') {
      if (mediaId) {
        sendContextualHelpWithMediaId(
          `The student is working on "${title}" and needs a hint. Look at the uploaded exercise image carefully. Provide a helpful hint without giving away the answer. Be encouraging.`,
          mediaId,
        )
      } else {
        sendContextualHelp(
          `The student is working on "${title}" and needs a hint. Provide a helpful hint without giving away the answer. Be encouraging.`,
        )
      }
    } else if (type === 'solution') {
      if (mediaId) {
        sendContextualHelpWithMediaId(
          `The student is working on "${title}" and wants to see the solution approach. Look at the uploaded exercise image carefully. Guide them step by step through the solution.`,
          mediaId,
        )
      } else {
        sendContextualHelp(
          `The student is working on "${title}" and wants to see the solution approach. Guide them step by step through the solution.`,
        )
      }
    } else if (type === 'page-check' && imageData) {
      void checkNotebookPage(imageData, mediaId, locale === 'he' ? 'he' : 'en')
    } else if (type === 'check' && imageData) {
      if (pdfPageImage) {
        // PDF path: student is working against a multi-exercise PDF.
        // Gemini receives the notebook work + an image of the current PDF
        // page and must either match the work to an exercise on that page
        // or explicitly say it can't — never guess an exercise that isn't
        // visible on the page.
        void (async () => {
          try {
            const pageMediaId = await uploadDataUrlAsMedia(
              pdfPageImage,
              `pdf-page-${pdfPageNumber ?? 1}.png`,
            )
            const pageInfo = pdfPageNumber ? ` (page ${pdfPageNumber})` : ''
            const prompt =
              `The student is working through a PDF of homework exercises${pageInfo}. ` +
              `You are receiving two images:\n` +
              `1. The student's handwritten work from the notebook canvas.\n` +
              `2. The PDF page the student is currently viewing, which contains one or more exercises.\n\n` +
              `Your task:\n` +
              `- Identify which exercise on the PDF page the notebook work corresponds to. ` +
              `Only make a match if it is clearly supported by what's visible — do NOT guess ` +
              `and do NOT reference exercises that are not visible on this page.\n` +
              `- If you can match the notebook work to an exercise on this page, check the ` +
              `student's solution (approach and final answer). If they got it right, give a ` +
              `short encouraging confirmation. If they made a mistake, point to the step ` +
              `where it went wrong and ask a guiding question instead of revealing the full ` +
              `solution.\n` +
              `- If nothing on this page clearly matches the notebook work, respond with ` +
              `exactly this message and nothing else: ` +
              `"אני לא רואה התאמה בין מה שכתבת לבין התרגילים בעמוד הזה — אתה בטוח ` +
              `שאנחנו מסתכלים על העמוד הנכון? אם לא, אפשר להגיד לי את מספר התרגיל."`
            await sendContextualHelpWithMedia(prompt, imageData, [
              pageMediaId,
              ...(mediaId ? [mediaId] : []),
            ])
          } catch (err) {
            logger.error({ err }, '[ChatInterface] Failed to upload PDF page snapshot for check')
            // Fall back to the generic path so the student still gets a response.
            await sendContextualHelpWithMedia(
              `The student drew a solution for "${title}" on the canvas. You are receiving two images: the first is the student's handwritten work from the canvas, and the second is the original exercise/question. Compare the student's work against the original question and tell them if their approach and answer look correct. Be encouraging and supportive.`,
              imageData,
              mediaId ? [mediaId] : undefined,
            )
          }
        })()
      } else {
        sendContextualHelpWithMedia(
          `The student drew a solution for "${title}" on the canvas. You are receiving two images: the first is the student's handwritten work from the canvas, and the second is the original exercise/question. Compare the student's work against the original question and tell them if their approach and answer look correct. Be encouraging and supportive.`,
          imageData,
          mediaId ? [mediaId] : undefined,
        )
      }
    }
  }

  useEffect(() => {
    const handler = (e: Event) => askActionRef.current(e)
    window.addEventListener('ask-action', handler)
    return () => window.removeEventListener('ask-action', handler)
  }, [])

  // Exercise help system actions (hint/guiding/solution from HelpSystem component).
  //
  // Three dispatch shapes to handle, in priority order:
  //   1. `previousContent` present → second click. The pre-written content was
  //      already shown; ask Gemini for a different/deeper response and pass
  //      the previous content as context so it doesn't just repeat it.
  //   2. `backendContent` present → first click, block has pre-written content.
  //      Post it as an assistant message, no AI call.
  //   3. Neither → first click, block has no pre-written content. Call AI
  //      with the generic hint/guiding/solution prompt.
  const exerciseHelpRef = useRef<(e: Event) => void>(() => {})
  exerciseHelpRef.current = (e: Event) => {
    const { type, questionContent, backendContent, previousContent, studentWork } = (
      e as CustomEvent
    ).detail as {
      type: 'hint' | 'guiding' | 'solution'
      questionContent?: string
      backendContent?: string
      previousContent?: string
      exerciseId?: string
      lessonId?: string
      studentWork?: string
    }
    onChatInteraction?.()
    // Help that fits where the student is: their work so far follows the request.
    const sendHelp = (prompt: string) =>
      sendVisibleHelp(
        studentWork ? `${prompt}\n\nThe student's work so far:\n${studentWork}` : prompt,
      )

    if (previousContent) {
      if (type === 'hint') {
        sendHelp(
          `The student is working on this exercise question: "${questionContent}". They already received this hint, but it wasn't enough: "${previousContent}". Provide a different, more specific hint that pushes them further — do not repeat the previous hint, and still do not give away the answer.`,
        )
      } else if (type === 'guiding') {
        sendHelp(
          `The student is working on this exercise question: "${questionContent}". They already received this guiding question, but need more direction: "${previousContent}". Ask a different, more pointed guiding question that builds on it without giving the answer.`,
        )
      } else {
        sendHelp(
          `The student is working on this exercise question: "${questionContent}". They already saw this full solution but still need help understanding it: "${previousContent}". Walk them through it step by step, explaining the reasoning for each step clearly.`,
        )
      }
    } else if (backendContent) {
      // Reformat authored content before posting so admin-written strings get
      // the same visual rhythm as AI replies — each sentence on its own line
      // and every math expression promoted to block form so it picks up the
      // muted `math-long` background in the chat bubble.
      addAssistantMessage(formatAuthoredChatContent(backendContent))
    } else if (type === 'hint') {
      sendHelp(
        `The student needs a hint for this exercise question: "${questionContent}". Provide a short, helpful hint that nudges them in the right direction without giving away the answer.`,
      )
    } else if (type === 'guiding') {
      sendHelp(
        `The student needs a guiding question for this exercise question: "${questionContent}". Ask them a thought-provoking guiding question that helps them think about the problem without giving the answer.`,
      )
    } else if (type === 'solution') {
      sendHelp(
        `The student is requesting the full solution for this exercise question: "${questionContent}". Provide a clear, step-by-step solution.`,
      )
    }
  }

  useEffect(() => {
    const handler = (e: Event) => exerciseHelpRef.current(e)
    window.addEventListener('exercise-help-action', handler)
    return () => window.removeEventListener('exercise-help-action', handler)
  }, [])

  // Inject exercise context when student navigates to an exercise. When
  // navigating away from an exercise (e.g. into a content-page block of the
  // same lesson), drop any pending context so a later typed message in the
  // new view isn't silently prefixed with the previous exercise's blocks.
  useEffect(() => {
    if (currentExercise && injectExerciseContext) {
      injectExerciseContext(currentExercise, mediaMap)
    } else if (!currentExercise && clearPendingExerciseContext) {
      clearPendingExerciseContext()
    }
  }, [currentExercise, injectExerciseContext, clearPendingExerciseContext, mediaMap])

  const [toolbarOpen, setToolbarOpen] = useState(false)
  const [formulaSheetOpen, setFormulaSheetOpen] = useState(false)
  const toolMenuEntries = useChatToolsMenuEntries()
  const mathInputRef = useRef<MixedMathInputRef>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setToolbarOpen(false)
    if (onChatInteraction) onChatInteraction()
    handleSubmit(e)
    if (currentUser && !isAdmin) {
      setTimeout(() => quota.refreshQuota(), 2000)
    }
  }

  const triggerSubmit = useCallback(() => {
    formRef.current?.requestSubmit()
  }, [])

  const handleInsertMath = useCallback((latex: string) => {
    mathInputRef.current?.insert(latex)
  }, [])

  /**
   * Post a renderer choice (selection, multi-select, approval action) as the
   * user's next message. Mirrors Kody chat: clicking a renderer control is
   * equivalent to typing the answer. We seed the visible input so the new
   * user bubble matches what was clicked, then send through the same hook
   * pipeline as a typed message (streaming / sync / persistence).
   */
  const handleViewChoice = useCallback(
    (text: string) => {
      if (!text.trim()) return
      setInputValue(text)
      onChatInteraction?.()
      sendMessage(text)
    },
    [sendMessage, setInputValue, onChatInteraction],
  )

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header with optional reset button and teacher profile badge */}
      {showResetButton && (
        <div className="flex items-center justify-between p-3 border-b border-border">
          <div className="flex items-center gap-content-gap-xs">
            <h3 className="font-medium text-body-sm text-foreground">{tCourses('chatTitle')}</h3>
            {teacherProfileLabel && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-body-xs font-medium bg-primary/10 text-primary">
                {teacherProfileLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-content-gap-xs">
            {contextKey && (
              <button
                onClick={handleReset}
                disabled={isLoading}
                className="flex items-center gap-1 text-body-xs text-muted-foreground hover:text-foreground transition-all duration-normal disabled:opacity-disabled disabled:cursor-not-allowed"
                title={tCourses('chatReset')}
              >
                <RefreshCw className="w-3 h-3" />
                <span>{tCourses('chatReset')}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Formula Sheet Content - overlays chat messages when open */}
      {formulaSheetOpen && formulaSheet && (
        <div className="flex-grow overflow-y-auto p-5 min-h-0">
          <div className="mb-4">
            <h2 className="text-body-lg font-semibold text-foreground">{formulaSheet.title}</h2>
            <p className="text-body-sm text-muted-foreground">{tCourses('formulaSheetTitle')}</p>
          </div>
          <FormulaSheetContent sheet={formulaSheet} />
        </div>
      )}

      {/* Messages Area - Hidden when displayMode is 'input-only' or formula sheet is open */}
      <div
        ref={messagesContainerRef}
        className={cn(
          'flex-grow overflow-y-auto p-1.5 sm:p-5 space-y-4 min-h-0',
          displayMode === 'input-only' && 'hidden',
          formulaSheetOpen && 'hidden',
        )}
      >
        {isLoadingHistory && (
          <div className="flex items-center justify-center p-card-padding-sm text-muted-foreground text-body-sm">
            <Loader2 className="w-4 h-4 animate-spin me-2" />
            {tCourses('chatLoadingHistory')}
          </div>
        )}
        {!isLoadingHistory &&
          messages.map((msg) => {
            const isAssistant = msg.role !== ChatMessageRole.User
            const messageId = msg.id
            const isCurrentlyPlaying = playingMessageId === messageId

            return (
              <div
                key={msg.id}
                className={cn(
                  'max-w-[95%] px-[18px] py-3.5 text-body-md leading-relaxed shadow-elevation-1 animate-in fade-in-0 duration-normal',
                  msg.role === ChatMessageRole.User
                    ? 'ms-auto bg-primary text-primary-foreground rounded-chat-lg rounded-bl-[4px]'
                    : 'me-auto bg-card text-foreground border border-border rounded-chat-lg rounded-br-[4px]',
                  isCurrentlyPlaying && 'ring-2 ring-primary/30',
                )}
              >
                {/* Ask-page exercise media (`msg.media`) is sent with every message
                    silently — no chip in the bubble. It stays on the message so
                    history restore can re-attach it. */}
                {msg.chatAssets && msg.chatAssets.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {msg.chatAssets.map((asset) => (
                      <div
                        key={asset.chatAssetId}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-body-xs',
                          msg.role === ChatMessageRole.User
                            ? 'bg-primary-foreground/20'
                            : 'bg-muted',
                        )}
                      >
                        <FileUp className="w-3 h-3" />
                        <span className="max-w-[120px] truncate">
                          {asset.filename || asset.chatAssetId}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {msg.stepContext && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    <div
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-body-xs',
                        msg.role === ChatMessageRole.User ? 'bg-primary-foreground/20' : 'bg-muted',
                      )}
                      title={msg.stepContext.stepTitle || undefined}
                    >
                      <Play className="w-3 h-3" />
                      <span className="max-w-[200px] truncate">
                        {tCourses('chatStepContextBadge')
                          .replace('{current}', String(msg.stepContext.currentStepId))
                          .replace('{total}', String(msg.stepContext.totalSteps))}
                        {msg.stepContext.stepTitle ? `: ${msg.stepContext.stepTitle}` : ''}
                      </span>
                    </div>
                  </div>
                )}
                {isAssistant ? (
                  <div className="flex items-end gap-content-gap-xs">
                    <div className="flex-1 min-w-0">
                      <ChatMessageView
                        content={msg.content}
                        onChoice={handleViewChoice}
                        disabled={isLoading}
                      />
                      {/* The opening message links to the lesson's study tools. */}
                      {msg.id === messages[0].id && <ChatWelcomeTools />}
                    </div>
                    <TTSButton
                      isPlaying={isCurrentlyPlaying}
                      isPaused={isPaused && isCurrentlyPlaying}
                      currentRate={currentRate}
                      onToggle={() => speak(messageId, msg.content)}
                      onPause={pause}
                      onResume={resume}
                      onSetRate={setRate}
                      labelPlay={tCourses('chatReadAloud')}
                      labelStop={tCourses('chatStopReading')}
                      labelPause={tCourses('chatPause')}
                      labelResume={tCourses('chatResume')}
                      labelSpeed={tCourses('chatSpeed')}
                    />
                  </div>
                ) : (
                  <ChatMessageView
                    content={msg.content}
                    onChoice={handleViewChoice}
                    disabled={isLoading}
                  />
                )}
                {adminMode && msg.createdAt && (
                  <span className="block mt-1.5 text-body-xs text-muted-foreground">
                    {formatMessageTime(msg.createdAt, locale)}
                  </span>
                )}
              </div>
            )
          })}
        {isLoading && (
          <div className="me-auto bg-card text-foreground border border-border px-[18px] py-3.5 rounded-chat-lg rounded-br-chat-sm max-w-[85%] flex items-center gap-content-gap-xs shadow-elevation-1">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{tCourses('chatThinking')}</span>
          </div>
        )}
        {!isLoadingHistory && offer && (
          <ChatUpgradeOffer source={offer.source} reason={offer.reason} />
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Formula Sheet Toggle Button */}
      {formulaSheet && (
        <div className="flex gap-content-gap-xs px-5 pt-3">
          <FormulaSheetButton
            isOpen={formulaSheetOpen}
            onToggle={() => setFormulaSheetOpen(!formulaSheetOpen)}
          />
        </div>
      )}

      {/* Quick Actions */}
      {showQuickActions && (
        <div className="flex gap-content-gap-xs p-3 border-t border-border">
          <button
            className="flex-1 flex items-center justify-center gap-content-gap-xs py-2 px-3 rounded-lg bg-muted hover:bg-muted/80 text-body-sm font-medium transition-all duration-normal disabled:opacity-disabled disabled:cursor-not-allowed"
            onClick={() => handleQuickAction('hint')}
            disabled={isLoading}
          >
            <Lightbulb className="w-4 h-4 text-warning" />
            <span>{tCourses('chatHint')}</span>
          </button>
          <button
            className="flex-1 flex items-center justify-center gap-content-gap-xs py-2 px-3 rounded-lg bg-muted hover:bg-muted/80 text-body-sm font-medium transition-all duration-normal disabled:opacity-disabled disabled:cursor-not-allowed"
            onClick={() => handleQuickAction('solution')}
            disabled={isLoading}
          >
            <CheckCircle className="w-4 h-4 text-success" />
            <span>{tCourses('chatSolution')}</span>
          </button>
          <button
            className="flex-1 flex items-center justify-center gap-content-gap-xs py-2 px-3 rounded-lg bg-muted hover:bg-muted/80 text-body-sm font-medium transition-all duration-normal disabled:opacity-disabled disabled:cursor-not-allowed"
            onClick={() => handleQuickAction('full')}
            disabled={isLoading}
          >
            <BookOpen className="w-4 h-4 text-primary" />
            <span>{tCourses('chatFullSolution')}</span>
          </button>
        </div>
      )}

      {/* Chat Error Surface */}
      {chatError && (
        <div className="flex-grow-0 flex-shrink-0 px-1.5 sm:px-5 pt-3">
          <ChatErrorSurface
            type={chatError.type}
            message={chatError.message}
            onDismiss={dismissError}
          />
        </div>
      )}

      {/* Chat Quota Counter */}
      {currentUser && !isAdmin && quota.isLoaded && (
        <div className="flex-grow-0 flex-shrink-0 px-1.5 sm:px-5 pt-2">
          <ChatQuotaBar
            questionsUsed={quota.questionsUsed}
            maxQuestions={quota.maxQuestions}
            resetAt={quota.resetAt}
          />
        </div>
      )}

      {/* Input Container */}
      <div
        className={cn(
          'flex-grow-0 flex-shrink-0 bg-card border-t border-border px-1 py-1 sm:p-5 sm:pb-8 relative',
          fabOpen && 'hidden',
        )}
        data-math-controls
      >
        {/* Math quick-insert toolbar */}
        {showMathTools && toolbarOpen && (
          <div className="mb-2.5 max-w-chat mx-auto rounded-lg border border-border bg-card shadow-card p-2">
            <MathPicker
              onInsert={handleInsertMath}
              onClose={() => setToolbarOpen(false)}
              onImageUpload={openFilePicker}
              extraEntries={toolMenuEntries}
            />
          </div>
        )}

        {/* Mobile Toggle */}
        {isMobile && viewMode && onModeToggle && (
          <div className="flex mb-2.5 px-1.5 justify-end max-w-chat mx-auto">
            <button
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-body-sm font-medium transition-colors bg-muted hover:bg-muted/80"
              onClick={onModeToggle}
              aria-label={viewMode === 'PDF' ? tCourses('switchToChat') : tCourses('switchToPdf')}
            >
              {viewMode === 'PDF' ? (
                <>
                  <MessageSquare className="w-4 h-4" />
                  <span className="hidden sm:inline">{tCourses('chat')}</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">{tCourses('content')}</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Direct Upload Previews */}
        {directUploads.length > 0 && (
          <div className="flex flex-wrap gap-content-gap-xs mb-2.5 max-w-chat mx-auto">
            {directUploads.map((file) => (
              <div
                key={file.localId}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-body-sm border',
                  file.status === 'complete' && 'border-success/30 bg-success/10',
                  file.status === 'failed' && 'border-destructive/30 bg-destructive/10',
                  file.status === 'uploading' && 'border-border bg-muted',
                  file.status === 'finalizing' && 'border-border bg-muted',
                  file.status === 'cancelled' && 'border-muted bg-muted/50',
                  file.status === 'queued' && 'border-border bg-muted',
                )}
              >
                {file.file.type.startsWith('image/') ? (
                  <ImageIcon
                    className={cn(
                      'w-4 h-4',
                      file.status === 'failed' ? 'text-destructive' : 'text-muted-foreground',
                    )}
                  />
                ) : (
                  <FileUp
                    className={cn(
                      'w-4 h-4',
                      file.status === 'failed' ? 'text-destructive' : 'text-muted-foreground',
                    )}
                  />
                )}
                <span className="max-w-[120px] truncate text-foreground">{file.file.name}</span>
                {file.status === 'uploading' && (
                  <span className="text-body-xs text-muted-foreground">{file.progress}%</span>
                )}
                {file.status === 'complete' && <CheckCircle className="w-3.5 h-3.5 text-success" />}
                {file.status === 'failed' && (
                  <>
                    <span
                      className="text-body-xs text-destructive max-w-[100px] truncate"
                      title={file.error}
                    >
                      {file.error || 'Failed'}
                    </span>
                    <button
                      type="button"
                      onClick={() => retryDirectUpload(file.localId)}
                      className="p-0.5 hover:bg-primary/20 rounded-full transition-colors"
                      aria-label="Retry upload"
                    >
                      <RotateCcw className="w-3 h-3 text-muted-foreground hover:text-primary" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => removeDirectUpload(file.localId)}
                  className="p-0.5 hover:bg-destructive/20 rounded-full transition-colors"
                  aria-label={tCourses('chatRemoveFile')}
                >
                  <X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Wrapper */}
        <form ref={formRef} onSubmit={handleFormSubmit}>
          <div
            dir="rtl"
            className="max-w-chat mx-auto bg-muted rounded-chat-2xl flex items-center px-4 py-1.5 border border-input gap-3 relative"
          >
            {/* Unified + menu: math atoms + image upload. Lives at the pill's
                right edge (dir=rtl, first flex child) opposite the Send button. */}
            {showMathTools && (
              <button
                type="button"
                onClick={() => setToolbarOpen((v) => !v)}
                className={cn(
                  'p-1.5 rounded-lg border transition-colors',
                  toolbarOpen
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-primary/10 text-primary border-primary/20 hover:bg-primary/20',
                )}
                title={tCourses('insertFormula')}
              >
                <Plus className="w-5 h-5" />
              </button>
            )}

            {/* Mixed-mode math input — WYSIWYG, math atoms render inline */}
            <MixedMathInput
              ref={mathInputRef}
              value={inputValue}
              onChange={setInputValue}
              onEnterKey={triggerSubmit}
              onReady={(el) => {
                inputRef.current = el
              }}
              disabled={isLoading}
              placeholder={t('chatInputPlaceholder')}
              className="flex-1 py-2.5"
            />

            {/* Hidden file input the picker's Image action triggers. */}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              multiple
              onChange={(e) => {
                if (e.target.files) addDirectUploads(e.target.files)
                e.target.value = ''
              }}
            />

            {/* Send Button */}
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-input hover:bg-primary/90 transition-all hover:scale-105 disabled:opacity-disabled disabled:cursor-not-allowed"
              disabled={
                isLoading ||
                isDirectUploading ||
                (!inputValue.trim() && completedChatAssetIds.length === 0) ||
                !!(currentUser && !isAdmin && quota.isLimitReached)
              }
              aria-label={tCourses('sendMessage')}
            >
              {isDirectUploading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <ArrowUp className="w-5 h-5" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
