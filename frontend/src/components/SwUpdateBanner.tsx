import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RefreshCw } from 'lucide-react'
import { applyServiceWorkerUpdate, registerServiceWorker } from '../lib/registerSW'

interface SwUpdateBannerProps {
  waitingRegistration?: ServiceWorkerRegistration | null
  onRefresh?: (registration: ServiceWorkerRegistration) => void
}

export function SwUpdateBanner({
  waitingRegistration: externalRegistration,
  onRefresh,
}: SwUpdateBannerProps = {}) {
  const { t } = useTranslation()
  const [detectedRegistration, setDetectedRegistration] =
    useState<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    if (externalRegistration !== undefined) return
    return registerServiceWorker((reg) => {
      setDetectedRegistration(reg)
    })
  }, [externalRegistration])

  const registration =
    externalRegistration !== undefined ? externalRegistration : detectedRegistration

  if (!registration) {
    return null
  }

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh(registration)
    } else {
      applyServiceWorkerUpdate(registration)
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--primary)] bg-[var(--surface)] px-4 py-3 shadow-sm"
    >
      <p className="text-sm font-semibold text-[var(--ink)]">
        {t('offline.update_available')}
      </p>
      <button
        type="button"
        onClick={handleRefresh}
        data-action-fill="true"
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--action)] px-4 py-2 text-sm font-bold text-[var(--action-ink)] hover:bg-[var(--action-hover)]"
      >
        <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t('offline.update_refresh')}</span>
      </button>
    </div>
  )
}
