import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function InstallAppButton() {
  const { t } = useTranslation()
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [installed, setInstalled] = useState(() => isRunningStandalone())

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    const onAppInstalled = () => {
      setDeferredPrompt(null)
      setInstalled(true)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  if (installed || dismissed || !deferredPrompt) {
    return null
  }

  const handleInstall = async () => {
    const promptEvent = deferredPrompt
    setDeferredPrompt(null)
    try {
      await promptEvent.prompt()
      const { outcome } = await promptEvent.userChoice
      if (outcome === 'accepted') {
        setInstalled(true)
      }
    } catch {
      // Prompt dismissed or cancelled cleanly
    }
  }

  return (
    <div
      role="region"
      aria-label={t('pwa.install_aria')}
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-sm"
    >
      <p className="text-sm font-medium text-[var(--ink)]">{t('pwa.install_hint')}</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void handleInstall()}
          data-action-fill="true"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--action)] px-4 py-2 text-sm font-bold text-[var(--action-ink)] hover:bg-[var(--action-hover)]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('pwa.install_app')}</span>
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t('pwa.dismiss')}
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--ink)] hover:opacity-90"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
