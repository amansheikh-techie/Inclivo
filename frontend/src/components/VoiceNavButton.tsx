import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, HelpCircle, Mic, MicOff, X } from 'lucide-react'
import type { PassportLanguage } from '../lib/api'
import { getSpeechLangForPassport } from '../lib/passportSettings'
import { matchSosConfirmation, matchVoiceCommand } from '../lib/voiceCommands'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable
}

export function VoiceNavButton() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()

  const shortLang = ((i18n.language || 'en').split('-')[0] || 'en') as PassportLanguage
  const speechLang = getSpeechLangForPassport(shortLang)

  const [recognizedText, setRecognizedText] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [showHelp, setShowHelp] = useState(false)
  const [pendingSosConfirm, setPendingSosConfirm] = useState(false)

  const handleFinalTranscript = useCallback(
    (finalText: string) => {
      const text = finalText.trim()
      if (!text) return
      setRecognizedText(text)

      if (pendingSosConfirm) {
        const decision = matchSosConfirmation(text, i18n.language)
        if (decision === 'cancel') {
          setPendingSosConfirm(false)
          setFeedback(t('voice_nav.sos_cancelled'))
          return
        }
        if (decision === 'confirm') {
          setPendingSosConfirm(false)
          setFeedback(t('voice_nav.sos_use_button'))
          return
        }
      }

      const matched = matchVoiceCommand(text, i18n.language)
      if (!matched) {
        setShowHelp(false)
        setFeedback(t('voice_nav.not_recognized'))
        return
      }

      if (matched.requiresConfirmation && matched.id === 'sos') {
        setShowHelp(false)
        setPendingSosConfirm(true)
        setFeedback(t('voice_nav.sos_confirm_prompt'))
        return
      }

      if (matched.id === 'help') {
        setPendingSosConfirm(false)
        setShowHelp(true)
        setFeedback(t('voice_nav.help_title'))
        return
      }

      if (matched.route) {
        setShowHelp(false)
        setPendingSosConfirm(false)
        setFeedback(t(`voice_nav.opening_${matched.id}`))
        navigate(matched.route)
      }
    },
    [i18n.language, navigate, pendingSosConfirm, t]
  )

  const {
    isListening,
    interimTranscript,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({
    continuous: false,
    interimResults: true,
    lang: speechLang,
    onFinalTranscript: handleFinalTranscript,
  })

  const toggleListening = useCallback(() => {
    if (!isSupported) return
    if (isListening) {
      stopListening()
    } else {
      setRecognizedText('')
      setFeedback(null)
      setShowHelp(false)
      startListening()
    }
  }, [isListening, isSupported, startListening, stopListening])

  useEffect(() => {
    if (!isSupported) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        e.key.toLowerCase() === 'v' &&
        !isEditableTarget(e.target)
      ) {
        e.preventDefault()
        toggleListening()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSupported, toggleListening])

  // Requirement 5: Hide the mic button when Web Speech API is unsupported.
  if (!isSupported) {
    return null
  }

  const displayText = interimTranscript || recognizedText
  const showPanel = isListening || Boolean(displayText) || Boolean(feedback) || showHelp || pendingSosConfirm

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleListening}
        aria-pressed={isListening}
        aria-label={isListening ? t('voice_nav.stop_label') : t('voice_nav.start_label')}
        title={t('voice_nav.shortcut_hint')}
        data-accent-fill={isListening ? 'true' : undefined}
        className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-all duration-150 ${
          isListening
            ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] ring-2 ring-[var(--action)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)]'
        }`}
      >
        {isListening ? (
          <MicOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Mic className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
        )}
        <span className="hidden xl:inline">
          {isListening ? t('voice_nav.listening_short') : t('voice_nav.button_short')}
        </span>
      </button>

      {showPanel && (
        <div
          role={pendingSosConfirm ? 'alert' : 'status'}
          aria-live={pendingSosConfirm ? 'assertive' : 'polite'}
          className="fixed right-3 top-20 z-40 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--ink)] shadow-xl sm:right-6"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 font-bold">
              {pendingSosConfirm ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--danger-ink)]" aria-hidden="true" />
              ) : showHelp ? (
                <HelpCircle className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              )}
              <span>
                {isListening
                  ? t('voice_nav.listening')
                  : pendingSosConfirm
                    ? t('voice_nav.sos_confirm_title')
                    : t('voice_nav.recognized_title')}
              </span>
            </div>
            <button
              type="button"
              aria-label={t('nav.close')}
              onClick={() => {
                stopListening()
                resetTranscript()
                setRecognizedText('')
                setFeedback(null)
                setShowHelp(false)
                setPendingSosConfirm(false)
              }}
              className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg hover:bg-[var(--surface-muted)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {displayText && (
            <p className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-medium text-[var(--ink)]">
              &ldquo;{displayText}&rdquo;
            </p>
          )}

          {feedback && (
            <p className="mt-2 text-xs font-semibold text-[var(--ink-muted)]">
              {feedback}
            </p>
          )}

          {pendingSosConfirm && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingSosConfirm(false)
                  setFeedback(t('voice_nav.sos_use_button'))
                }}
                className="min-h-[40px] cursor-pointer rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-1.5 text-xs font-bold text-[var(--danger-ink)]"
              >
                {t('voice_nav.sos_confirm_btn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingSosConfirm(false)
                  setFeedback(t('voice_nav.sos_cancelled'))
                }}
                className="min-h-[40px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
              >
                {t('verification.report_cancel')}
              </button>
            </div>
          )}

          {showHelp && (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--ink-muted)]">
              <li>{t('voice_nav.cmd_places')}</li>
              <li>{t('voice_nav.cmd_washrooms')}</li>
              <li>{t('voice_nav.cmd_assistant')}</li>
              <li>{t('voice_nav.cmd_captions')}</li>
              <li>{t('voice_nav.cmd_schemes')}</li>
              <li>{t('voice_nav.cmd_help')}</li>
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
