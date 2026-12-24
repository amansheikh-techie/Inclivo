import { useTranslation } from 'react-i18next'
import { Edit3, Trash2 } from 'lucide-react'
import type { PassportData } from '../lib/api'
import { resolvePassportSettings } from '../lib/passportSettings'
import { Card, SecondaryButton } from './ui'

interface PassportSummaryCardProps {
  passport: PassportData
  deleting?: boolean
  editLabel?: string
  deleteLabel?: string
  onEdit: () => void
  onDelete: () => void
}

export function PassportSummaryCard({
  passport,
  deleting = false,
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}: PassportSummaryCardProps) {
  const { t } = useTranslation()
  const resolved = resolvePassportSettings(passport)
  const effectiveTextSize = resolved.extraLargeText
    ? 'xlarge'
    : resolved.largeText
      ? 'large'
      : 'normal'

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[var(--ink)]">
          {t('passport_onboarding.summary_heading')}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <SecondaryButton type="button" onClick={onEdit}>
            <Edit3 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{editLabel ?? t('passport_onboarding.redo_btn')}</span>
          </SecondaryButton>
          <SecondaryButton
            type="button"
            disabled={deleting}
            onClick={onDelete}
            className="text-[var(--danger-ink)]"
          >
            <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{deleteLabel ?? t('passport_onboarding.delete_btn')}</span>
          </SecondaryButton>
        </div>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
          <dt className="text-xs font-semibold text-[var(--ink-muted)]">
            {t('passport_onboarding.summary_needs')}
          </dt>
          <dd className="font-semibold text-[var(--ink)] mt-1">
            {passport.needs.length > 0
              ? passport.needs.map((n) => t(`passport_onboarding.need_${n}`)).join(', ')
              : t('passport_onboarding.summary_none')}
          </dd>
        </div>

        <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
          <dt className="text-xs font-semibold text-[var(--ink-muted)]">
            {t('passport_onboarding.summary_language')}
          </dt>
          <dd className="font-semibold text-[var(--ink)] mt-1 uppercase">
            {passport.language}
          </dd>
        </div>

        <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
          <dt className="text-xs font-semibold text-[var(--ink-muted)]">
            {t('passport_onboarding.summary_display')}
          </dt>
          <dd className="font-semibold text-[var(--ink)] mt-1">
            {[
              t(`passport_onboarding.text_${effectiveTextSize}`),
              resolved.highContrast ? t('passport_onboarding.contrast_label') : null,
              resolved.dyslexiaFont ? t('passport_onboarding.dyslexia_label') : null,
              resolved.captionsDefault ? t('passport_onboarding.captions_label') : null,
            ]
              .filter(Boolean)
              .join(' • ')}
          </dd>
        </div>

        <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
          <dt className="text-xs font-semibold text-[var(--ink-muted)]">
            {t('passport_onboarding.summary_contact')}
          </dt>
          <dd className="font-semibold text-[var(--ink)] mt-1">
            {passport.emergency_contact_name || passport.emergency_contact_phone
              ? [passport.emergency_contact_name, passport.emergency_contact_phone]
                  .filter(Boolean)
                  .join(' • ')
              : t('passport_onboarding.summary_none')}
          </dd>
        </div>
      </dl>
    </Card>
  )
}
