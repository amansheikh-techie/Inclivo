import { type FormEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  Check,
  Ear,
  Eye,
  Languages,
  Loader2,
  Phone,
  ShieldCheck,
  Sparkles,
  Type,
} from 'lucide-react'
import type {
  PassportData,
  PassportLanguage,
  PassportNeed,
  PassportTextSize,
} from '../lib/api'
import { normalizePassport } from '../lib/passportStorage'
import { ActionButton, Card, SecondaryButton } from './ui'

const TOTAL_STEPS = 4

const NEED_OPTIONS: {
  id: PassportNeed
  titleKey: string
  descKey: string
  icon: typeof Eye
}[] = [
  {
    id: 'vision',
    titleKey: 'passport_onboarding.need_vision',
    descKey: 'passport_onboarding.need_vision_desc',
    icon: Eye,
  },
  {
    id: 'hearing',
    titleKey: 'passport_onboarding.need_hearing',
    descKey: 'passport_onboarding.need_hearing_desc',
    icon: Ear,
  },
  {
    id: 'mobility',
    titleKey: 'passport_onboarding.need_mobility',
    descKey: 'passport_onboarding.need_mobility_desc',
    icon: Accessibility,
  },
  {
    id: 'cognitive',
    titleKey: 'passport_onboarding.need_cognitive',
    descKey: 'passport_onboarding.need_cognitive_desc',
    icon: Sparkles,
  },
]

const LANGUAGE_OPTIONS: { code: PassportLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
]

const TEXT_SIZE_OPTIONS: { value: PassportTextSize; labelKey: string }[] = [
  { value: 'normal', labelKey: 'passport_onboarding.text_normal' },
  { value: 'large', labelKey: 'passport_onboarding.text_large' },
  { value: 'xlarge', labelKey: 'passport_onboarding.text_xlarge' },
]

interface PassportOnboardingProps {
  initialValue: PassportData
  saving?: boolean
  onLanguagePreview?: (lang: PassportLanguage) => void
  onComplete: (data: PassportData) => Promise<void> | void
}

export function PassportOnboarding({
  initialValue,
  saving = false,
  onLanguagePreview,
  onComplete,
}: PassportOnboardingProps) {
  const { t } = useTranslation()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<PassportData>(() => normalizePassport(initialValue))
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)

  const focusHeading = () => {
    setTimeout(() => {
      stepHeadingRef.current?.focus()
    }, 0)
  }

  const goToStep = (nextStep: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep))
    setStep(clamped)
    focusHeading()
  }

  const toggleNeed = (need: PassportNeed) => {
    setDraft((prev) => {
      const has = prev.needs.includes(need)
      const needs = has ? prev.needs.filter((n) => n !== need) : [...prev.needs, need]
      return { ...prev, needs }
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (step < TOTAL_STEPS - 1) {
      goToStep(step + 1)
      return
    }
    await onComplete(normalizePassport(draft))
  }

  const handleSkip = async () => {
    if (step < TOTAL_STEPS - 1) {
      goToStep(step + 1)
      return
    }
    await onComplete(
      normalizePassport({
        ...draft,
        emergency_contact_name: null,
        emergency_contact_phone: null,
      })
    )
  }

  const stepMeta = [
    {
      title: t('passport_onboarding.step1_title'),
      desc: t('passport_onboarding.step1_desc'),
    },
    {
      title: t('passport_onboarding.step2_title'),
      desc: t('passport_onboarding.step2_desc'),
    },
    {
      title: t('passport_onboarding.step3_title'),
      desc: t('passport_onboarding.step3_desc'),
    },
    {
      title: t('passport_onboarding.step4_title'),
      desc: t('passport_onboarding.step4_desc'),
    },
  ][step]

  return (
    <Card className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--ink)]">
            {t('passport_onboarding.title')}
          </h2>
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--ink)]"
          >
            {t('passport_onboarding.step_progress', {
              current: step + 1,
              total: TOTAL_STEPS,
            })}
          </span>
        </div>

        <p className="text-sm text-[var(--ink-muted)]">
          {t('passport_onboarding.subtitle')}
        </p>

        <progress
          max={TOTAL_STEPS}
          value={step + 1}
          aria-label={t('passport_onboarding.progress_aria')}
          className="sr-only"
        />
        <div className="grid grid-cols-4 gap-2" aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-colors ${
                idx <= step ? 'bg-[var(--action)]' : 'bg-[var(--surface-muted)] border border-[var(--border)]'
              }`}
            />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <h3
            ref={stepHeadingRef}
            tabIndex={-1}
            className="text-xl font-extrabold text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--action)] rounded-lg"
          >
            {stepMeta.title}
          </h3>
          <p className="text-sm text-[var(--ink-muted)]">{stepMeta.desc}</p>
        </div>

        {step === 0 && (
          <fieldset className="space-y-3">
            <legend className="sr-only">{stepMeta.title}</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {NEED_OPTIONS.map(({ id, titleKey, descKey, icon: Icon }) => {
                const checked = draft.needs.includes(id)
                return (
                  <label
                    key={id}
                    data-accent-fill={checked ? 'true' : undefined}
                    className={`min-h-[60px] flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      checked
                        ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] ring-2 ring-[var(--action)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <input
                      id={`passport-need-${id}`}
                      name="passport-needs"
                      value={id}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleNeed(id)}
                      className="mt-1 h-5 w-5 shrink-0 accent-[var(--action)]"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-bold text-sm">
                        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t(titleKey)}</span>
                      </span>
                      <span
                        className={`block text-xs mt-0.5 ${
                          checked ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {t(descKey)}
                      </span>
                    </div>
                  </label>
                )
              })}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <fieldset className="space-y-3">
            <legend className="sr-only">{stepMeta.title}</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LANGUAGE_OPTIONS.map(({ code, label }) => {
                const selected = draft.language === code
                return (
                  <label
                    key={code}
                    data-accent-fill={selected ? 'true' : undefined}
                    className={`min-h-[52px] flex items-center gap-3 px-4 py-3 rounded-2xl border cursor-pointer transition-all ${
                      selected
                        ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] font-bold ring-2 ring-[var(--action)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] font-semibold hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="passport-language"
                      value={code}
                      checked={selected}
                      onChange={() => {
                        setDraft((prev) => ({ ...prev, language: code }))
                        onLanguagePreview?.(code)
                      }}
                      className="h-4 w-4 shrink-0 accent-[var(--action)]"
                    />
                    <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-sm">{label}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-[var(--ink)]">
                {t('passport_ui.font_size_label')}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {TEXT_SIZE_OPTIONS.map(({ value, labelKey }) => {
                  const selected = draft.text_size === value
                  return (
                    <label
                      key={value}
                      data-accent-fill={selected ? 'true' : undefined}
                      className={`min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer text-sm ${
                        selected
                          ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] font-bold ring-2 ring-[var(--action)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] font-semibold hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="passport-text-size"
                        value={value}
                        checked={selected}
                        onChange={() =>
                          setDraft((prev) => ({ ...prev, text_size: value }))
                        }
                        className="h-4 w-4 shrink-0 accent-[var(--action)]"
                      />
                      <Type className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t(labelKey)}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label
                className={`min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer text-sm font-semibold ${
                  draft.high_contrast
                    ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] ring-2 ring-[var(--action)]'
                    : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--ink)]'
                }`}
              >
                <input
                  id="passport-high-contrast"
                  name="high_contrast"
                  type="checkbox"
                  checked={draft.high_contrast}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, high_contrast: e.target.checked }))
                  }
                  className="h-4 w-4 shrink-0 accent-[var(--action)]"
                />
                <span>{t('passport_onboarding.contrast_label')}</span>
              </label>

              <label
                className={`min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer text-sm font-semibold ${
                  draft.dyslexia_font
                    ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] ring-2 ring-[var(--action)]'
                    : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--ink)]'
                }`}
              >
                <input
                  id="passport-dyslexia-font"
                  name="dyslexia_font"
                  type="checkbox"
                  checked={draft.dyslexia_font}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, dyslexia_font: e.target.checked }))
                  }
                  className="h-4 w-4 shrink-0 accent-[var(--action)]"
                />
                <span>{t('passport_onboarding.dyslexia_label')}</span>
              </label>

              <label
                className={`min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer text-sm font-semibold ${
                  draft.captions_default
                    ? 'border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-ink)] ring-2 ring-[var(--action)]'
                    : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--ink)]'
                }`}
              >
                <input
                  id="passport-captions-default"
                  name="captions_default"
                  type="checkbox"
                  checked={draft.captions_default}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, captions_default: e.target.checked }))
                  }
                  className="h-4 w-4 shrink-0 accent-[var(--action)]"
                />
                <span>{t('passport_onboarding.captions_label')}</span>
              </label>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div
              role="note"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] text-xs text-[var(--ink)] leading-relaxed"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>{t('passport_onboarding.consent_notice')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="onboarding-contact-name"
                  className="block text-xs font-semibold text-[var(--ink)] mb-1"
                >
                  {t('passport_onboarding.contact_name')}
                </label>
                <input
                  id="onboarding-contact-name"
                  type="text"
                  maxLength={120}
                  value={draft.emergency_contact_name ?? ''}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      emergency_contact_name: e.target.value,
                    }))
                  }
                  placeholder={t('passport_onboarding.contact_name_placeholder')}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] text-sm placeholder:text-[var(--ink-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="onboarding-contact-phone"
                  className="block text-xs font-semibold text-[var(--ink)] mb-1"
                >
                  {t('passport_onboarding.contact_phone')}
                </label>
                <div className="relative flex items-center">
                  <Phone
                    className="w-4 h-4 text-[var(--accent-text)] absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="onboarding-contact-phone"
                    type="tel"
                    maxLength={40}
                    value={draft.emergency_contact_phone ?? ''}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        emergency_contact_phone: e.target.value,
                      }))
                    }
                    placeholder={t('passport_onboarding.contact_phone_placeholder')}
                    className="w-full min-h-[44px] pl-9 pr-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] text-sm placeholder:text-[var(--ink-muted)]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <SecondaryButton
                type="button"
                onClick={() => goToStep(step - 1)}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('passport_onboarding.back')}</span>
              </SecondaryButton>
            )}
            <SecondaryButton
              type="button"
              onClick={() => void handleSkip()}
              disabled={saving}
            >
              <span>{t('passport_onboarding.skip')}</span>
            </SecondaryButton>
          </div>

          {step < TOTAL_STEPS - 1 ? (
            <ActionButton
              key="onboarding-next"
              type="button"
              onClick={() => goToStep(step + 1)}
            >
              <span>{t('passport_onboarding.next')}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </ActionButton>
          ) : (
            <ActionButton
              key="onboarding-finish"
              type="submit"
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {saving ? t('passport_onboarding.saving') : t('passport_onboarding.finish')}
              </span>
            </ActionButton>
          )}
        </div>
      </form>
    </Card>
  )
}
