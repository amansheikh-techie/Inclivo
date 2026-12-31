import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Edit3, IdCard, Phone, ShieldCheck, Trash2, WifiOff } from 'lucide-react'
import { useAuthSession } from '../hooks/useAuthSession'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { api, ApiError, getApiErrorMessage, type EmergencyCardData } from '../lib/api'
import {
  clearLocalEmergencyCard,
  DEFAULT_EMERGENCY_CARD,
  loadLocalEmergencyCard,
  saveLocalEmergencyCard,
} from '../lib/emergencyCardStorage'
import { ActionButton, Card, SecondaryButton } from '../components/ui'

export function EmergencyCard() {
  const { t } = useTranslation()
  const { isAuthenticated } = useAuthSession()
  const isOnline = useOnlineStatus()

  const [savedCard, setSavedCard] = useState<EmergencyCardData | null>(() =>
    loadLocalEmergencyCard()
  )
  const [editing, setEditing] = useState(() => !loadLocalEmergencyCard())
  const [displayName, setDisplayName] = useState(() => savedCard?.display_name ?? '')
  const [contactName, setContactName] = useState(
    () => savedCard?.emergency_contact_name ?? ''
  )
  const [contactPhone, setContactPhone] = useState(
    () => savedCard?.emergency_contact_phone ?? ''
  )
  const [notes, setNotes] = useState(() => savedCard?.notes ?? '')
  const [consented, setConsented] = useState(false)

  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || !isOnline) return
    let active = true
    api
      .getEmergencyCard()
      .then((remote) => {
        if (!active || !remote.updated_at) return
        const cached = saveLocalEmergencyCard(remote)
        setSavedCard(cached)
        setDisplayName(cached.display_name)
        setContactName(cached.emergency_contact_name ?? '')
        setContactPhone(cached.emergency_contact_phone ?? '')
        setNotes(cached.notes ?? '')
        setEditing(false)
      })
      .catch(() => {
        // Keep cached device copy visible when server cannot be reached
      })
    return () => {
      active = false
    }
  }, [isAuthenticated, isOnline])

  const openEditor = () => {
    const base = savedCard ?? DEFAULT_EMERGENCY_CARD
    setDisplayName(base.display_name)
    setContactName(base.emergency_contact_name ?? '')
    setContactPhone(base.emergency_contact_phone ?? '')
    setNotes(base.notes ?? '')
    setConsented(false)
    setErrorMsg(null)
    setStatusMsg(null)
    setEditing(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setStatusMsg(null)

    if (!displayName.trim()) {
      setErrorMsg(t('emergency_card.validation_name'))
      return
    }
    if (!consented) {
      setErrorMsg(t('emergency_card.validation_consent'))
      return
    }

    const payload: EmergencyCardData = {
      display_name: displayName.trim(),
      emergency_contact_name: contactName.trim() || null,
      emergency_contact_phone: contactPhone.trim() || null,
      notes: notes.trim() || null,
    }

    setSaving(true)
    try {
      if (isAuthenticated && isOnline) {
        const remote = await api.saveEmergencyCard(payload)
        const cached = saveLocalEmergencyCard(remote)
        setSavedCard(cached)
        setStatusMsg(t('emergency_card.saved_account'))
      } else {
        const cached = saveLocalEmergencyCard(payload)
        setSavedCard(cached)
        setStatusMsg(t('emergency_card.saved_device'))
      }
      setEditing(false)
    } catch (err) {
      const cached = saveLocalEmergencyCard(payload)
      setSavedCard(cached)
      setEditing(false)
      setErrorMsg(
        err instanceof ApiError
          ? `${getApiErrorMessage(err, t)} ${t('emergency_card.saved_device')}`
          : t('emergency_card.saved_device')
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setErrorMsg(null)
    setStatusMsg(null)
    setDeleting(true)
    try {
      if (isAuthenticated && isOnline) {
        await api.deleteEmergencyCard()
      }
      clearLocalEmergencyCard()
      setSavedCard(null)
      setDisplayName('')
      setContactName('')
      setContactPhone('')
      setNotes('')
      setConsented(false)
      setEditing(true)
      setStatusMsg(
        isAuthenticated && isOnline
          ? t('emergency_card.deleted_account')
          : t('emergency_card.deleted_device')
      )
    } catch (err) {
      clearLocalEmergencyCard()
      setSavedCard(null)
      setEditing(true)
      setErrorMsg(
        err instanceof ApiError
          ? `${getApiErrorMessage(err, t)} ${t('emergency_card.deleted_device')}`
          : t('emergency_card.deleted_device')
      )
    } finally {
      setDeleting(false)
    }
  }

  const safeTelHref = savedCard?.emergency_contact_phone
    ? `tel:${savedCard.emergency_contact_phone.replace(/[^\d+]/g, '')}`
    : null

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <IdCard className="h-7 w-7 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
            {t('emergency_card.title')}
          </h1>
        </div>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          {t('emergency_card.subtitle')}
        </p>
        {!isOnline && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-1 text-xs font-semibold text-[var(--warn-ink)]"
          >
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('emergency_card.offline_ready')}</span>
          </p>
        )}
      </header>

      {statusMsg && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm font-semibold text-[var(--ink)]"
        >
          {statusMsg}
        </p>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-3 text-sm font-semibold text-[var(--danger-ink)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </p>
      )}

      {!editing && savedCard ? (
        <Card className="space-y-6 border-2 border-[var(--primary)] p-6 sm:p-8">
          <div className="space-y-1 border-b border-[var(--border)] pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              {t('emergency_card.name_label')}
            </p>
            <p className="text-3xl font-extrabold text-[var(--ink)] sm:text-4xl">
              {savedCard.display_name}
            </p>
          </div>

          <div className="space-y-2 border-b border-[var(--border)] pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              {t('emergency_card.contact_heading')}
            </p>
            {savedCard.emergency_contact_name && (
              <p className="text-2xl font-bold text-[var(--ink)]">
                {savedCard.emergency_contact_name}
              </p>
            )}
            {savedCard.emergency_contact_phone && safeTelHref ? (
              <a
                href={safeTelHref}
                data-action-fill="true"
                className="inline-flex min-h-[52px] items-center gap-3 rounded-2xl bg-[var(--action)] px-5 py-3 text-xl font-extrabold text-[var(--action-ink)] hover:bg-[var(--action-hover)] sm:text-2xl"
              >
                <Phone className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span>{savedCard.emergency_contact_phone}</span>
              </a>
            ) : (
              <p className="text-lg text-[var(--ink-muted)]">
                {t('emergency_card.none_added')}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              {t('emergency_card.notes_label')}
            </p>
            <p className="whitespace-pre-wrap text-xl leading-relaxed font-medium text-[var(--ink)] sm:text-2xl">
              {savedCard.notes || t('emergency_card.none_added')}
            </p>
          </div>

          <p className="text-xs font-medium text-[var(--ink-muted)]">
            {t('emergency_card.device_cache_note')}
          </p>

          <div className="flex flex-wrap gap-3 border-t border-[var(--border)] pt-4">
            <SecondaryButton type="button" onClick={openEditor}>
              <Edit3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('emergency_card.edit_btn')}</span>
            </SecondaryButton>
            <SecondaryButton
              type="button"
              disabled={deleting}
              onClick={() => void handleDelete()}
              className="text-[var(--danger-ink)]"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {deleting ? t('emergency_card.deleting') : t('emergency_card.delete_btn')}
              </span>
            </SecondaryButton>
          </div>
        </Card>
      ) : (
        <Card>
          <form onSubmit={(e) => void handleSave(e)} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="ec-name"
                className="mb-1 block text-sm font-semibold text-[var(--ink)]"
              >
                {t('emergency_card.name_label')}
              </label>
              <input
                id="ec-name"
                name="display_name"
                type="text"
                maxLength={120}
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t('emergency_card.name_placeholder')}
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ec-contact-name"
                  className="mb-1 block text-sm font-semibold text-[var(--ink)]"
                >
                  {t('emergency_card.contact_name_label')}
                </label>
                <input
                  id="ec-contact-name"
                  name="emergency_contact_name"
                  type="text"
                  maxLength={120}
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={t('emergency_card.contact_name_placeholder')}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--ink)]"
                />
              </div>

              <div>
                <label
                  htmlFor="ec-contact-phone"
                  className="mb-1 block text-sm font-semibold text-[var(--ink)]"
                >
                  {t('emergency_card.contact_phone_label')}
                </label>
                <input
                  id="ec-contact-phone"
                  name="emergency_contact_phone"
                  type="tel"
                  maxLength={40}
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder={t('emergency_card.contact_phone_placeholder')}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--ink)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ec-notes"
                className="mb-1 block text-sm font-semibold text-[var(--ink)]"
              >
                {t('emergency_card.notes_label')}
              </label>
              <textarea
                id="ec-notes"
                name="notes"
                rows={3}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('emergency_card.notes_placeholder')}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--ink)]"
              />
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--ink)]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]"
                  aria-hidden="true"
                />
                <span>{t('emergency_card.consent_notice')}</span>
              </p>
              <label
                htmlFor="ec-consent"
                className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-semibold text-[var(--ink)]"
              >
                <input
                  id="ec-consent"
                  name="consent"
                  type="checkbox"
                  checked={consented}
                  onChange={(e) => setConsented(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-[var(--action)]"
                />
                <span>{t('emergency_card.consent_checkbox')}</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <ActionButton type="submit" disabled={saving}>
                <span>
                  {saving ? t('emergency_card.saving') : t('emergency_card.save_btn')}
                </span>
              </ActionButton>

              {savedCard && (
                <>
                  <SecondaryButton type="button" onClick={() => setEditing(false)}>
                    <span>{t('verification.report_cancel')}</span>
                  </SecondaryButton>
                  <SecondaryButton
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                    className="text-[var(--danger-ink)]"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('emergency_card.delete_btn')}</span>
                  </SecondaryButton>
                </>
              )}
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
