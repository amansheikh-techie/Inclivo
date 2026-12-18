import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertCircle,
  Edit3,
  IdCard,
  LogOut,
  Mail,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import {
  api,
  ApiError,
  getApiErrorMessage,
  useDemoData,
  type EmergencyContact,
  type PassportData,
  type PassportLanguage,
} from '../lib/api'
import {
  clearLocalPassport,
  DEFAULT_PASSPORT,
  loadLocalPassport,
  saveLocalPassport,
} from '../lib/passportStorage'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useSensoryMode } from '../hooks/useSensoryMode'
import { PassportOnboarding } from '../components/PassportOnboarding'
import { Toast } from '../components/Toast'
import {
  ActionButton,
  Card,
  DemoBanner,
  SecondaryButton,
  StateMessage,
} from '../components/ui'

export function Passport() {
  const { t, i18n } = useTranslation()
  const isDemo = useDemoData()
  const { setMode } = useSensoryMode()

  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(() => Boolean(supabase))
  const [authEmail, setAuthEmail] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)

  const [initialLocal] = useState<PassportData | null>(() => loadLocalPassport())
  const [passport, setPassport] = useState<PassportData>(
    () => initialLocal ?? { ...DEFAULT_PASSPORT, needs: [] }
  )
  const [hasSavedPassport, setHasSavedPassport] = useState(() => Boolean(initialLocal))
  const [showOnboarding, setShowOnboarding] = useState(() => !initialLocal)

  const [passportLoading, setPassportLoading] = useState(false)
  const [passportError, setPassportError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [contacts, setContacts] = useState<EmergencyContact[]>([])
  const [contactsLoading, setContactsLoading] = useState(false)
  const [contactsError, setContactsError] = useState(false)
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [contactError, setContactError] = useState<string | null>(null)
  const [addingContact, setAddingContact] = useState(false)

  const [toast, setToast] = useState<{
    message: string
    type: 'success' | 'error' | 'info'
  } | null>(null)

  const applyPassportPreferences = useCallback(
    (p: PassportData) => {
      if (p.language) {
        void i18n.changeLanguage(p.language)
      }
      setMode('large-text', p.text_size === 'large' || p.text_size === 'xlarge')
      setMode('high-contrast', Boolean(p.high_contrast))
      setMode('dyslexia', Boolean(p.dyslexia_font))
    },
    [i18n, setMode]
  )

  const handleLanguagePreview = useCallback(
    (lang: PassportLanguage) => {
      void i18n.changeLanguage(lang)
    },
    [i18n]
  )

  const loadPassport = useCallback(() => {
    setPassportLoading(true)
    setPassportError(false)
    api
      .getPassport()
      .then((p) => {
        if (p.updated_at) {
          const clean = saveLocalPassport(p)
          setPassport(clean)
          setHasSavedPassport(true)
          setShowOnboarding(false)
          applyPassportPreferences(clean)
        }
      })
      .catch(() => setPassportError(true))
      .finally(() => setPassportLoading(false))
  }, [applyPassportPreferences])

  const loadContacts = useCallback(() => {
    setContactsLoading(true)
    setContactsError(false)
    api
      .getContacts()
      .then((c) => setContacts(c))
      .catch(() => setContactsError(true))
      .finally(() => setContactsLoading(false))
  }, [])

  useEffect(() => {
    if (!supabase) return
    let active = true

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return
        const email = data.user?.email ?? null
        setUserEmail(email)
        if (email) {
          loadPassport()
          loadContacts()
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const email = session?.user?.email ?? null
      setUserEmail(email)
      if (email) {
        loadPassport()
        loadContacts()
      } else {
        setContacts([])
      }
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [loadPassport, loadContacts])

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!authEmail.trim() || !supabase) {
      setToast({ message: t('passport_ui.otp_error'), type: 'info' })
      return
    }
    setSendingOtp(true)
    try {
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: authEmail.trim(),
      })
      if (otpErr) throw otpErr
      setToast({ message: t('passport_ui.otp_sent'), type: 'success' })
    } catch {
      setToast({ message: t('passport_ui.otp_error'), type: 'error' })
    } finally {
      setSendingOtp(false)
    }
  }

  const handleSignOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setUserEmail(null)
  }

  const handleCompleteOnboarding = async (nextData: PassportData) => {
    setSaving(true)

    const localSaved = saveLocalPassport(nextData)
    setPassport(localSaved)
    setHasSavedPassport(true)
    setShowOnboarding(false)
    applyPassportPreferences(localSaved)

    if (!userEmail) {
      setToast({ message: t('passport_onboarding.guest_saved'), type: 'success' })
      setSaving(false)
      return
    }

    try {
      const remoteSaved = await api.savePassport(localSaved)
      const cleanRemote = saveLocalPassport(remoteSaved)
      setPassport(cleanRemote)
      applyPassportPreferences(cleanRemote)
      setToast({ message: t('passport_onboarding.account_saved'), type: 'success' })
    } catch {
      setToast({ message: t('passport_onboarding.save_error'), type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePassport = async () => {
    setDeleting(true)
    try {
      if (userEmail) {
        await api.deletePassport()
      }
      clearLocalPassport()
      setPassport({ ...DEFAULT_PASSPORT, needs: [] })
      setHasSavedPassport(false)
      setShowOnboarding(true)
      setToast({ message: t('passport_onboarding.deleted_msg'), type: 'info' })
    } catch (err) {
      const msg =
        err instanceof ApiError ? getApiErrorMessage(err, t) : t('passport_ui.save_error')
      setToast({ message: msg, type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactName.trim() || !contactPhone.trim()) {
      setContactError(t('passport_ui.contact_validation'))
      return
    }
    setContactError(null)
    setAddingContact(true)
    try {
      const added = await api.addContact({
        name: contactName.trim(),
        phone: contactPhone.trim(),
      })
      setContacts((prev) => [...prev, added])
      setContactName('')
      setContactPhone('')
      setToast({ message: t('passport_ui.contact_added'), type: 'success' })
    } catch (err) {
      const message =
        err instanceof ApiError ? getApiErrorMessage(err, t) : t('passport_ui.save_error')
      setToast({ message, type: 'error' })
    } finally {
      setAddingContact(false)
    }
  }

  const handleDeleteContact = async (id: string) => {
    try {
      await api.deleteContact(id)
      setContacts((prev) => prev.filter((c) => c.id !== id))
      setToast({ message: t('passport_ui.contact_removed'), type: 'info' })
    } catch (err) {
      const message =
        err instanceof ApiError ? getApiErrorMessage(err, t) : t('passport_ui.save_error')
      setToast({ message, type: 'error' })
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      {isDemo && <DemoBanner />}

      <header className="flex items-start gap-4">
        <span
          data-accent-fill="true"
          className="w-12 h-12 rounded-2xl bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <IdCard className="w-6 h-6" />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            {t('nav.passport')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] mt-1">
            {t('passport.subtitle')}
          </p>
        </div>
      </header>

      <Card>
        {userEmail ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[var(--ink)]">
              <ShieldCheck className="w-5 h-5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <span>
                {t('passport_ui.signed_in_as')}: {userEmail}
              </span>
            </div>
            <SecondaryButton type="button" onClick={() => void handleSignOut()}>
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('passport_ui.sign_out')}</span>
            </SecondaryButton>
          </div>
        ) : !isSupabaseConfigured ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                {t('passport_onboarding.guest_badge')}
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">
                {t('passport_onboarding.guest_saved')}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-3">
            <h2 className="text-base font-bold text-[var(--ink)]">
              {t('passport_ui.auth_title')}
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              {t('passport_ui.auth_desc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder={t('passport_ui.email_placeholder')}
                aria-label={t('passport_ui.email_label')}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] text-sm placeholder:text-[var(--ink-muted)]"
              />
              <ActionButton type="submit" disabled={sendingOtp || !authEmail.trim()}>
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('passport_ui.send_otp')}</span>
              </ActionButton>
            </div>
          </form>
        )}
      </Card>

      {authLoading || passportLoading ? (
        <StateMessage kind="loading" />
      ) : passportError && userEmail ? (
        <StateMessage kind="error" onRetry={loadPassport} />
      ) : showOnboarding ? (
        <PassportOnboarding
          initialValue={passport}
          saving={saving}
          onLanguagePreview={handleLanguagePreview}
          onComplete={handleCompleteOnboarding}
        />
      ) : hasSavedPassport ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[var(--ink)]">
              {t('passport_onboarding.summary_heading')}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <SecondaryButton
                type="button"
                onClick={() => {
                  setToast(null)
                  setShowOnboarding(true)
                }}
              >
                <Edit3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('passport_onboarding.redo_btn')}</span>
              </SecondaryButton>
              <SecondaryButton
                type="button"
                disabled={deleting}
                onClick={() => void handleDeletePassport()}
                className="text-[var(--danger-ink)]"
              >
                <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('passport_onboarding.delete_btn')}</span>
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
                  t(`passport_onboarding.text_${passport.text_size}`),
                  passport.high_contrast ? t('passport_onboarding.contrast_label') : null,
                  passport.dyslexia_font ? t('passport_onboarding.dyslexia_label') : null,
                  passport.captions_default ? t('passport_onboarding.captions_label') : null,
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
      ) : null}

      {userEmail && (
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-[var(--ink)]">
            {t('passport_ui.contacts_heading')}
          </h2>

          {contactsLoading ? (
            <StateMessage kind="loading" />
          ) : contactsError ? (
            <StateMessage kind="error" onRetry={loadContacts} />
          ) : (
            <>
              {contacts.length === 0 ? (
                <StateMessage
                  kind="empty"
                  title={t('passport_ui.contacts_empty')}
                />
              ) : (
                <ul className="space-y-2">
                  {contacts.map((c) => (
                    <li
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]"
                    >
                      <div className="space-y-0.5">
                        <p className="font-bold text-sm text-[var(--ink)]">{c.name}</p>
                        <p className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                          <Phone className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                          <span>{c.phone}</span>
                        </p>
                      </div>

                      <SecondaryButton
                        type="button"
                        onClick={() => void handleDeleteContact(c.id)}
                        aria-label={t('passport_ui.delete_contact_aria', { name: c.name })}
                        className="px-3 py-2 text-xs text-[var(--danger-ink)]"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </SecondaryButton>
                    </li>
                  ))}
                </ul>
              )}

              <form
                onSubmit={handleAddContact}
                noValidate
                className="pt-3 border-t border-[var(--border)] flex flex-col gap-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                      {t('passport_ui.contact_name')}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => {
                        setContactName(e.target.value)
                        if (contactError) setContactError(null)
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                      {t('passport_ui.contact_phone')}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => {
                        setContactPhone(e.target.value)
                        if (contactError) setContactError(null)
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] text-sm"
                    />
                  </div>
                </div>

                {contactError && (
                  <p
                    role="alert"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--danger-ink)]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{contactError}</span>
                  </p>
                )}

                <div>
                  <ActionButton type="submit" disabled={addingContact}>
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('passport_ui.add_contact_btn')}</span>
                  </ActionButton>
                </div>
              </form>
            </>
          )}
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
