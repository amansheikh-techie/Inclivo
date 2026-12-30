import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ExternalLink, Loader2, Sparkles } from 'lucide-react'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { api, getApiErrorMessage } from '../lib/api'
import { getCachedSimpleText, setCachedSimpleText } from '../lib/simplifyCache'

interface SimpleWordsToggleProps {
  originalText: string
  entityName: string
  officialSourceUrl?: string | null
  officialSourceLabel?: string
  children: ReactNode
}

export function SimpleWordsToggle({
  originalText,
  entityName,
  officialSourceUrl,
  officialSourceLabel,
  children,
}: SimpleWordsToggleProps) {
  const { t, i18n } = useTranslation()
  const isOnline = useOnlineStatus()
  const [isSimple, setIsSimple] = useState(false)
  const [loading, setLoading] = useState(false)
  const [simplified, setSimplified] = useState<string | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const currentLang = (i18n.language || 'en').split('-')[0].toLowerCase()
  const trimmedSource = originalText.trim().slice(0, 2000)
  const currentKey = `${currentLang}::${trimmedSource}`

  const handleToggle = async () => {
    setErrorMessage(null)

    if (isSimple) {
      setIsSimple(false)
      return
    }

    if (!trimmedSource) return

    const cached = getCachedSimpleText(trimmedSource, currentLang)
    if (cached) {
      setSimplified(cached)
      setLoadedKey(currentKey)
      setIsSimple(true)
      return
    }

    if (!isOnline) {
      setErrorMessage(t('offline.ai_needs_internet'))
      setIsSimple(false)
      return
    }

    setLoading(true)
    try {
      const res = await api.simplifyText(trimmedSource, currentLang)
      setCachedSimpleText(trimmedSource, currentLang, res.simplified)
      setSimplified(res.simplified)
      setLoadedKey(currentKey)
      setIsSimple(true)
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, t))
      setIsSimple(false)
    } finally {
      setLoading(false)
    }
  }

  const activeSimplified =
    isSimple && loadedKey === currentKey
      ? simplified
      : isSimple
        ? getCachedSimpleText(trimmedSource, currentLang) ?? null
        : null

  const label = loading
    ? t('simple_words.loading')
    : t('simple_words.toggle_label')

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => void handleToggle()}
          disabled={loading}
          aria-pressed={isSimple}
          aria-busy={loading}
          aria-label={`${label} — ${entityName}`}
          data-accent-fill={isSimple ? 'true' : undefined}
          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
            isSimple
              ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] font-bold shadow-sm ring-2 ring-[var(--action)]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)]'
          }`}
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles
              className={`h-3.5 w-3.5 shrink-0 ${
                isSimple ? 'text-[var(--accent-ink)]' : 'text-[var(--accent-text)]'
              }`}
              aria-hidden="true"
            />
          )}
          <span>{label}</span>
          {isSimple && !loading && (
            <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
          )}
        </button>

        {activeSimplified && (
          <span className="text-xs font-semibold text-[var(--accent-text)]">
            {t('simple_words.showing_simple')}
          </span>
        )}
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs font-medium text-[var(--danger-ink)]"
        >
          {errorMessage}
        </p>
      )}

      {activeSimplified ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-1.5 rounded-xl border border-[var(--accent)] bg-[var(--surface-muted)] p-3.5 text-sm"
        >
          <p className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-text)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('schemes_ui.simple_summary')}</span>
          </p>
          <p className="leading-relaxed text-[var(--ink)]">{activeSimplified}</p>
        </div>
      ) : (
        children
      )}

      {officialSourceUrl && (
        <a
          href={officialSourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] underline underline-offset-2 hover:opacity-80"
        >
          <span>{officialSourceLabel ?? t('simple_words.official_source')}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      )}
    </div>
  )
}
