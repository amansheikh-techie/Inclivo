import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight, Settings as SettingsIcon } from 'lucide-react'
import { useAuthSession } from '../hooks/useAuthSession'
import { useSensoryMode } from '../hooks/useSensoryMode'
import {
  api,
  ApiError,
  getApiErrorMessage,
  type PassportData,
  type PassportLanguage,
} from '../lib/api'
import {
  clearLocalPassport,
  DEFAULT_PASSPORT,
  loadLocalPassport,
  saveLocalPassport,
} from '../lib/passportStorage'
import {
  applyPassportSettings,
  clearPassportAppliedSettings,
} from '../lib/passportSettings'
import { PassportOnboarding } from '../components/PassportOnboarding'
import { PassportSummaryCard } from '../components/PassportSummaryCard'
import { Toast } from '../components/Toast'
import { ActionButton, Card, StateMessage } from '../components/ui'

export function Settings() {
  const { t, i18n } = useTranslation()
  const { isAuthenticated } = useAuthSession()
  const { setMode } = useSensoryMode()

  const [initialLocal] = useState<PassportData | null>(() => loadLocalPassport())
  const [passport, setPassport] = useState<PassportData>(
    () => initialLocal ?? { ...DEFAULT_PASSPORT, needs: [] }
  )
  const [hasSavedPassport, setHasSavedPassport] = useState(() => Boolean(initialLocal))
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{
    message: string
    type: 'success' | 'error' | 'info'
  } | null>(null)

  const handleLanguagePreview = useCallback(
    (lang: PassportLanguage) => {
      void i18n.changeLanguage(lang)
    },
    [i18n]
  )

  const handleSave = async (nextData: PassportData) => {
    setSaving(true)
    const localSaved = saveLocalPassport(nextData)
    setPassport(localSaved)
    setHasSavedPassport(true)
    setEditing(false)
    applyPassportSettings(localSaved, {
      setMode,
      changeLanguage: (lng) => i18n.changeLanguage(lng),
    })

    if (!isAuthenticated) {
      setToast({ message: t('passport_onboarding.guest_saved'), type: 'success' })
      setSaving(false)
      return
    }

    try {
      const remoteSaved = await api.savePassport(localSaved)
      const cleanRemote = saveLocalPassport(remoteSaved)
      setPassport(cleanRemote)
      applyPassportSettings(cleanRemote, {
        setMode,
        changeLanguage: (lng) => i18n.changeLanguage(lng),
      })
      setToast({ message: t('passport_onboarding.account_saved'), type: 'success' })
    } catch {
      setToast({ message: t('passport_onboarding.save_error'), type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      if (isAuthenticated) {
        await api.deletePassport()
      }
      clearLocalPassport()
      clearPassportAppliedSettings(setMode)
      setPassport({ ...DEFAULT_PASSPORT, needs: [] })
      setHasSavedPassport(false)
      setEditing(false)
      setToast({
        message: isAuthenticated
          ? t('settings_ui.account_deleted')
          : t('settings_ui.guest_deleted'),
        type: 'info',
      })
    } catch (err) {
      const msg =
        err instanceof ApiError ? getApiErrorMessage(err, t) : t('passport_ui.save_error')
      setToast({ message: msg, type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <header className="flex items-start gap-4">
        <span
          data-accent-fill="true"
          className="w-12 h-12 rounded-2xl bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <SettingsIcon className="w-6 h-6" />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            {t('settings_ui.title')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] mt-1">
            {t('settings_ui.subtitle')}
          </p>
        </div>
      </header>

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--ink-muted)]">
          {t('settings_ui.auto_applied_note')}
        </p>
        <Link
          to="/passport"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--accent-text)] hover:underline"
        >
          <span>{t('settings_ui.manage_account_link')}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Link>
      </Card>

      {editing ? (
        <PassportOnboarding
          initialValue={passport}
          saving={saving}
          onLanguagePreview={handleLanguagePreview}
          onComplete={handleSave}
        />
      ) : hasSavedPassport ? (
        <PassportSummaryCard
          passport={passport}
          deleting={deleting}
          editLabel={t('settings_ui.edit_passport')}
          deleteLabel={t('settings_ui.delete_passport')}
          onEdit={() => {
            setToast(null)
            setEditing(true)
          }}
          onDelete={() => void handleDelete()}
        />
      ) : (
        <Card className="space-y-4">
          <StateMessage
            kind="empty"
            title={t('settings_ui.empty_title')}
            description={t('settings_ui.empty_desc')}
          />
          <div className="flex justify-center">
            <ActionButton
              type="button"
              onClick={() => {
                setToast(null)
                setEditing(true)
              }}
            >
              <span>{t('settings_ui.start_setup')}</span>
            </ActionButton>
          </div>
        </Card>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
