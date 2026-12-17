import { useTranslation } from 'react-i18next'
import { BadgeCheck, Clock3 } from 'lucide-react'

interface VerificationBadgeProps {
  count?: number | null
}

export function VerificationBadge({ count = 0 }: VerificationBadgeProps) {
  const { t } = useTranslation()
  const safeCount = Math.max(0, count ?? 0)
  const isVerified = safeCount > 0

  const label = !isVerified
    ? t('verification.not_verified_yet')
    : safeCount === 1
      ? t('verification.verified_by_one', { count: 1 })
      : t('verification.verified_by', { count: safeCount })

  return (
    <span
      data-testid="verification-badge"
      className="max-w-full inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-[var(--surface-muted)] text-[var(--ink)] border-[var(--border)]"
    >
      {isVerified ? (
        <BadgeCheck className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
      ) : (
        <Clock3 className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  )
}
