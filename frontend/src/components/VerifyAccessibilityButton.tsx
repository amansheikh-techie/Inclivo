import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useInRouterContext } from 'react-router-dom'
import { CheckCircle2, Loader2, LogIn, ShieldCheck } from 'lucide-react'
import { useAuthSession } from '../hooks/useAuthSession'
import { ApiError, getApiErrorMessage } from '../lib/api'

interface VerifyAccessibilityButtonProps {
  entityName: string
  isAuthenticated?: boolean
  onVerify: () => Promise<{ verified_count: number; last_verified_at?: string | null }>
  onVerified?: (verifiedCount: number, lastVerifiedAt: string | null) => void
}

export function VerifyAccessibilityButton({
  entityName,
  isAuthenticated: authOverride,
  onVerify,
  onVerified,
}: VerifyAccessibilityButtonProps) {
  const { t } = useTranslation()
  const authSession = useAuthSession()
  const inRouter = useInRouterContext()

  const isAuthenticated = authOverride ?? authSession.isAuthenticated

  const [loading, setLoading] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [needsLogin, setNeedsLogin] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleConfirm = async () => {
    setErrorMessage(null)
    setStatusMessage(null)
    setNeedsLogin(false)

    if (!isAuthenticated) {
      setNeedsLogin(true)
      setErrorMessage(t('verification.login_required'))
      return
    }

    setLoading(true)
    try {
      const result = await onVerify()
      setConfirmed(true)
      setStatusMessage(t('verification.confirm_success'))
      onVerified?.(result.verified_count, result.last_verified_at ?? null)
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.code === 'UNAUTHORIZED')) {
        setNeedsLogin(true)
        setErrorMessage(t('verification.login_required'))
      } else if (err instanceof ApiError && (err.status === 409 || err.code === 'CONFLICT')) {
        setConfirmed(true)
        setErrorMessage(t('verification.already_confirmed'))
      } else {
        setErrorMessage(getApiErrorMessage(err, t))
      }
    } finally {
      setLoading(false)
    }
  }

  const buttonText = loading
    ? t('verification.confirming')
    : confirmed
      ? t('verification.confirmed_btn')
      : t('verification.confirm_btn')

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleConfirm}
        disabled={loading || confirmed}
        aria-busy={loading}
        aria-pressed={confirmed}
        aria-label={`${buttonText} — ${entityName}`}
        className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${
          confirmed
            ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-ink)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)] disabled:opacity-60'
        }`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : confirmed ? (
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
        )}
        <span>{buttonText}</span>
      </button>

      {statusMessage && (
        <p
          role="status"
          className="text-xs font-medium text-[var(--success-ink)] bg-[var(--success-bg)] border border-[var(--success-border)] rounded-xl px-3 py-2"
        >
          {statusMessage}
        </p>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--danger-ink)] bg-[var(--danger-bg)] border border-[var(--danger-border)] rounded-xl px-3 py-2"
        >
          <span>{errorMessage}</span>
          {needsLogin &&
            (inRouter ? (
              <Link
                to="/passport"
                className="inline-flex items-center gap-1 font-bold underline whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('verification.sign_in_link')}</span>
              </Link>
            ) : (
              <a
                href="/passport"
                className="inline-flex items-center gap-1 font-bold underline whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('verification.sign_in_link')}</span>
              </a>
            ))}
        </div>
      )}
    </div>
  )
}
