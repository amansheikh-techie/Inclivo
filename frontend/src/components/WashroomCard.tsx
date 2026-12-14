import { useTranslation } from 'react-i18next'
import {
  BadgeCheck,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Star,
  Users,
} from 'lucide-react'
import { api, type Washroom } from '../lib/api'
import { Card } from './ui'
import { ReportWrongDataButton } from './ReportWrongDataButton'
import { VerificationBadge } from './VerificationBadge'
import { VerifyAccessibilityButton } from './VerifyAccessibilityButton'

interface WashroomCardProps {
  washroom: Washroom
  isSelected?: boolean
  onSelect?: () => void
  isVerifiedFilterActive?: boolean
  isAuthenticated?: boolean
  onVerified?: (washroomId: string, verifiedCount: number, lastVerifiedAt: string | null) => void
}

export function WashroomCard({
  washroom,
  isSelected,
  onSelect,
  isVerifiedFilterActive,
  isAuthenticated,
  onVerified,
}: WashroomCardProps) {
  const { t } = useTranslation()
  const osmUrl = `https://www.openstreetmap.org/directions?to=${washroom.lat},${washroom.lng}`
  const isVerifiedHighlighted = washroom.verified && isVerifiedFilterActive

  return (
    <Card
      className={`flex flex-col justify-between gap-4 transition-all duration-150 ${
        isSelected
          ? 'ring-2 ring-[var(--action)] border-[var(--action)] shadow-lg'
          : 'hover:border-[var(--border-hover,var(--action))]'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-[var(--ink)] leading-snug">
            {onSelect ? (
              <button
                type="button"
                onClick={onSelect}
                aria-pressed={Boolean(isSelected)}
                className="text-left cursor-pointer rounded-lg hover:underline"
              >
                {washroom.name}
              </button>
            ) : (
              washroom.name
            )}
          </h3>

          <div className="shrink-0 flex flex-wrap items-center justify-end gap-1.5">
            <span
              data-accent-fill={washroom.verified ? 'true' : undefined}
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition-all duration-150 ${
                isVerifiedHighlighted
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--primary)] shadow-md ring-2 ring-[var(--action)] scale-[1.03]'
                  : washroom.verified
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent'
                    : 'bg-[var(--surface-muted)] text-[var(--ink)] border-[var(--border)]'
              }`}
            >
              {washroom.verified ? (
                <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {washroom.verified ? t('washrooms.verified') : t('washrooms.unverified')}
              </span>
            </span>
            <VerificationBadge count={washroom.verified_count ?? 0} />
          </div>
        </div>

        <p className="inline-flex items-start gap-1.5 text-xs text-[var(--ink-muted)]">
          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent-text)]" aria-hidden="true" />
          <span>{washroom.address || t('finder.address_unavailable')}</span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold text-[var(--ink)]">
            <Star className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            <span>
              {washroom.cleanliness_rating != null
                ? `${t('washrooms.rating')}: ${washroom.cleanliness_rating.toFixed(1)}/5`
                : t('finder.no_rating')}
            </span>
          </span>

          {washroom.distance_km != null && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-medium text-[var(--ink)]">
              <Navigation className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              <span>{t('finder.distance_away', { km: washroom.distance_km.toFixed(1) })}</span>
            </span>
          )}
        </div>

        {washroom.last_verified && (
          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t('washrooms.last_checked')}: {washroom.last_verified}
            </span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <VerifyAccessibilityButton
          entityName={washroom.name}
          isAuthenticated={isAuthenticated}
          onVerify={() => api.verifyWashroom(washroom.id)}
          onVerified={(count, ts) => onVerified?.(washroom.id, count, ts)}
        />

        <ReportWrongDataButton
          entityName={washroom.name}
          onSubmitReport={(payload) => api.reportWrongWashroomData(washroom.id, payload)}
        />

        <a
          href={osmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--action)] hover:bg-[var(--action-hover)] text-[var(--action-ink)] text-sm font-semibold transition-colors"
        >
          <span>{t('places.get_directions')}</span>
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </Card>
  )
}
