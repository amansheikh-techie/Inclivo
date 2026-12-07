import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, MessageSquare, Send, X } from 'lucide-react'
import { api, type EmergencyContact } from '../lib/api'
import { supabase } from '../lib/supabase'

export function SOSButton() {
  const { t } = useTranslation()
  const [holding, setHolding] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [locationDenied, setLocationDenied] = useState(false)
  const [smsHref, setSmsHref] = useState<string | null>(null)

  const holdTimerRef = useRef<number | null>(null)
  const countdownIntervalRef = useRef<number | null>(null)
  const countdownRemainingRef = useRef<number>(0)
  const cancelNoticeTimerRef = useRef<number | null>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  const getSavedFirstPhone = useCallback(async (): Promise<string> => {
    try {
      if (supabase) {
        const { data } = await supabase.auth.getSession()
        if (data.session?.access_token) {
          const contacts: EmergencyContact[] = await api.getContacts()
          return contacts[0]?.phone?.trim() ?? ''
        }
      }
    } catch {
      // Keep local SMS/Web Share available even if contact fetch fails
    }
    return ''
  }, [])

  const shareAlert = useCallback(
    async (text: string, mapsUrl?: string) => {
      const firstPhone = await getSavedFirstPhone()
      const encodedBody = encodeURIComponent(text)
      setSmsHref(`sms:${firstPhone}?body=${encodedBody}`)
      setLocationDenied(false)
      setStatusMessage(mapsUrl ? t('sos.dispatched') : t('sos.dispatched_no_location'))

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: t('sos.share_title'),
            text,
            ...(mapsUrl ? { url: mapsUrl } : {}),
          })
        } catch {
          // SMS fallback link remains ready in the status card
        }
      }
    },
    [getSavedFirstPhone, t]
  )

  const dispatchEmergencyAlert = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationDenied(true)
      setSmsHref(null)
      setStatusMessage(t('sos.location_denied'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const mapsUrl = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`
        const messageText = t('sos.message', { url: mapsUrl })
        void shareAlert(messageText, mapsUrl)
      },
      () => {
        setLocationDenied(true)
        setSmsHref(null)
        setStatusMessage(t('sos.location_denied'))
      }
    )
  }, [shareAlert, t])

  const sendWithoutLocation = () => {
    void shareAlert(t('sos.message_no_location'))
  }

  const clearCountdownTimer = useCallback(() => {
    if (countdownIntervalRef.current !== null) {
      clearInterval(countdownIntervalRef.current)
      countdownIntervalRef.current = null
    }
  }, [])

  const startHold = () => {
    if (countdown !== null || holdTimerRef.current !== null) return
    setHolding(true)
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null
      setHolding(false)
      setLocationDenied(false)
      setSmsHref(null)
      setStatusMessage(null)
      countdownRemainingRef.current = 5
      setCountdown(5)
      clearCountdownTimer()
      countdownIntervalRef.current = window.setInterval(() => {
        countdownRemainingRef.current -= 1
        if (countdownRemainingRef.current <= 0) {
          clearCountdownTimer()
          setCountdown(null)
          dispatchEmergencyAlert()
        } else {
          setCountdown(countdownRemainingRef.current)
        }
      }, 1000)
    }, 2000)
  }

  const endHold = () => {
    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
    setHolding(false)
  }

  const cancelEmergency = useCallback(() => {
    clearCountdownTimer()
    countdownRemainingRef.current = 0
    setCountdown(null)
    setLocationDenied(false)
    setSmsHref(null)
    setStatusMessage(t('sos.cancelled'))
    if (cancelNoticeTimerRef.current !== null) {
      clearTimeout(cancelNoticeTimerRef.current)
    }
    cancelNoticeTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null)
      cancelNoticeTimerRef.current = null
    }, 5000)
  }, [clearCountdownTimer, t])

  const isCountdownActive = countdown !== null

  useEffect(() => {
    if (!isCountdownActive) return
    cancelBtnRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        cancelEmergency()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isCountdownActive, cancelEmergency])

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) clearTimeout(holdTimerRef.current)
      clearCountdownTimer()
      if (cancelNoticeTimerRef.current !== null) clearTimeout(cancelNoticeTimerRef.current)
    }
  }, [clearCountdownTimer])

  return (
    <>
      <div
        role="status"
        aria-live="assertive"
        className="pointer-events-none fixed bottom-36 right-4 z-50 max-w-xs lg:bottom-24 lg:right-6"
      >
        {statusMessage && (
          <div className="pointer-events-auto flex flex-col gap-2 rounded-2xl border-2 border-[var(--danger-border)] bg-[var(--danger-solid)] px-4 py-3 text-sm font-semibold text-[var(--danger-solid-ink)] shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <span>{statusMessage}</span>
              <button
                type="button"
                onClick={() => {
                  setStatusMessage(null)
                  setLocationDenied(false)
                  setSmsHref(null)
                }}
                aria-label={t('nav.close')}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-current/30"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs font-normal opacity-95">{t('sos.disclaimer')}</p>
            {locationDenied && (
              <button
                type="button"
                onClick={sendWithoutLocation}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--ink)]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{t('sos.send_without_location')}</span>
              </button>
            )}
            {smsHref && (
              <a
                href={smsHref}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--ink)]"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>{t('sos.sms_action')}</span>
              </a>
            )}
          </div>
        )}
      </div>

      <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
        {countdown !== null ? (
          <div className="flex max-w-xs flex-col items-center gap-2 rounded-2xl border-2 border-[var(--danger-border)] bg-[var(--danger-solid)] p-4 text-center text-[var(--danger-solid-ink)] shadow-2xl">
            <span className="text-sm font-extrabold uppercase tracking-wide">
              {t('sos.cancelling').replace('{seconds}', String(countdown))}
            </span>
            <p className="text-xs opacity-95">{t('sos.disclaimer')}</p>
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={cancelEmergency}
              className="min-h-[44px] cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-bold text-[var(--ink)]"
            >
              {t('sos.cancel')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onPointerLeave={endHold}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
                e.preventDefault()
                startHold()
              }
            }}
            onKeyUp={endHold}
            aria-label={`${t('sos.button')}. ${t('sos.holding')} ${t('sos.disclaimer')}`}
            className={`flex min-h-[52px] min-w-[52px] cursor-pointer items-center gap-2 rounded-full border-2 border-[var(--danger-solid-ink)] bg-[var(--danger-solid)] px-5 py-3 text-sm font-extrabold text-[var(--danger-solid-ink)] shadow-xl transition-transform ${
              holding ? 'scale-105 ring-4 ring-[var(--danger-border)]' : ''
            }`}
          >
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{holding ? t('sos.holding') : t('sos.button')}</span>
          </button>
        )}
      </div>
    </>
  )
}
