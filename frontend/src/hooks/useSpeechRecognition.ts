import { useCallback, useEffect, useRef, useState } from 'react'

interface SpeechRecognitionOptions {
  continuous?: boolean
  interimResults?: boolean
  lang?: string
  onFinalTranscript?: (text: string) => void
  onError?: (code: string) => void
}

// Window typing for Web Speech API
type SpeechRecognitionType = any

export function useSpeechRecognition({
  continuous = false,
  interimResults = false,
  lang = 'en-IN',
  onFinalTranscript,
  onError,
}: SpeechRecognitionOptions = {}) {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSupported] = useState(() =>
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
  )
  const recognitionRef = useRef<SpeechRecognitionType | null>(null)
  const onFinalRef = useRef(onFinalTranscript)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onFinalRef.current = onFinalTranscript
  }, [onFinalTranscript])

  useEffect(() => {
    onErrorRef.current = onError
  }, [onError])

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = continuous
    recognition.interimResults = interimResults
    recognition.lang = lang

    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript + ' '
        } else {
          interim += event.results[i][0].transcript
        }
      }

      if (final) {
        setTranscript((prev) => (continuous ? prev + final : final))
        onFinalRef.current?.(final.trim())
      }
      setInterimTranscript(interim)
    }

    recognition.onerror = (event: any) => {
      const code = typeof event?.error === 'string' ? event.error : 'unknown'
      setIsListening(false)
      setError(code)
      onErrorRef.current?.(code)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition

    return () => {
      recognition.abort()
    }
  }, [continuous, interimResults, lang])

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return
    try {
      setTranscript('')
      setInterimTranscript('')
      setError(null)
      recognitionRef.current.start()
      setIsListening(true)
    } catch {
      // Ignore if already active
    }
  }, [])

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return
    recognitionRef.current.stop()
    setIsListening(false)
  }, [])

  const resetTranscript = useCallback(() => {
    setTranscript('')
    setInterimTranscript('')
    setError(null)
  }, [])

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  }
}
