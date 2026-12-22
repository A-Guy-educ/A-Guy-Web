'use client'

import { useEffect, useRef, useState } from 'react'

type RecognitionCtor = new () => SpeechRecognition

/** Error codes for a mic the student (or the browser) has refused us. */
const BLOCKED_ERRORS = new Set(['not-allowed', 'service-not-allowed'])

/**
 * The demo's mic button: browser dictation that drops what was said into the
 * composer. Browsers without speech recognition get `onUnavailable` instead;
 * a refused mic gets `onBlocked`, any other failure `onFailed`.
 */
export function useDictation({
  locale,
  onText,
  onUnavailable,
  onBlocked,
  onFailed,
}: {
  locale: 'en' | 'he'
  onText: (text: string) => void
  onUnavailable: () => void
  onBlocked: () => void
  onFailed: () => void
}) {
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const handlers = useRef({ onText, onBlocked, onFailed })
  useEffect(() => {
    handlers.current = { onText, onBlocked, onFailed }
  })

  useEffect(() => {
    // Not on TS's Window type; Safari and older Chrome only have the prefixed one.
    const w = window as Window & {
      SpeechRecognition?: RecognitionCtor
      webkitSpeechRecognition?: RecognitionCtor
    }
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!Ctor) return
    const recognition = new Ctor()
    recognition.lang = locale === 'he' ? 'he-IL' : 'en-US'
    recognition.interimResults = false
    recognition.onresult = (event) => handlers.current.onText(event.results[0][0].transcript)
    recognition.onend = () => setListening(false)
    recognition.onerror = (event) => {
      setListening(false)
      if (BLOCKED_ERRORS.has(event.error)) handlers.current.onBlocked()
      else handlers.current.onFailed()
    }
    recognitionRef.current = recognition
    return () => {
      recognition.onend = null
      recognition.onerror = null
      recognition.stop()
      recognitionRef.current = null
    }
  }, [locale])

  const toggle = () => {
    const recognition = recognitionRef.current
    if (!recognition) {
      onUnavailable()
      return
    }
    try {
      recognition.start()
      setListening(true)
    } catch {
      // Already listening: a second press stops it.
      recognition.stop()
    }
  }

  return { listening, toggle }
}
