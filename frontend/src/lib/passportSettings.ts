import type { SensoryMode } from '../hooks/useSensoryMode'
import type { PassportData, PassportLanguage } from './api'

export const PASSPORT_CAPTIONS_AUTO_KEY = 'inclivo_captions_auto_applied'

export interface ResolvedPassportSettings {
  largeText: boolean
  extraLargeText: boolean
  highContrast: boolean
  dyslexiaFont: boolean
  language: PassportLanguage
  captionsDefault: boolean
  openCaptionsByDefault: boolean
  sensoryModes: SensoryMode[]
}

const CAPTION_LANG_MAP: Record<PassportLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
}

export function getSpeechLangForPassport(lang: PassportLanguage): string {
  return CAPTION_LANG_MAP[lang] ?? 'en-IN'
}

export function resolvePassportSettings(passport: PassportData): ResolvedPassportSettings {
  const needs = Array.isArray(passport.needs) ? passport.needs : []
  const hasVision = needs.includes('vision')
  const hasHearing = needs.includes('hearing')

  const extraLargeText = passport.text_size === 'xlarge'
  const largeText = passport.text_size === 'large' || extraLargeText || hasVision
  const highContrast = Boolean(passport.high_contrast) || hasVision
  const dyslexiaFont = Boolean(passport.dyslexia_font)
  const captionsDefault = Boolean(passport.captions_default) || hasHearing

  const sensoryModes: SensoryMode[] = []
  if (largeText) sensoryModes.push('large-text')
  if (highContrast) sensoryModes.push('high-contrast')
  if (dyslexiaFont) sensoryModes.push('dyslexia')

  return {
    largeText,
    extraLargeText,
    highContrast,
    dyslexiaFont,
    language: passport.language || 'en',
    captionsDefault,
    openCaptionsByDefault: captionsDefault,
    sensoryModes,
  }
}

export function applyPassportSettings(
  passport: PassportData,
  handlers: {
    setMode: (mode: SensoryMode, enabled: boolean) => void
    changeLanguage: (lang: string) => unknown
  }
): ResolvedPassportSettings {
  const resolved = resolvePassportSettings(passport)

  handlers.setMode('large-text', resolved.largeText)
  handlers.setMode('high-contrast', resolved.highContrast)
  handlers.setMode('dyslexia', resolved.dyslexiaFont)

  if (resolved.extraLargeText) {
    document.documentElement.setAttribute('data-text-size', 'xlarge')
  } else {
    document.documentElement.removeAttribute('data-text-size')
  }

  void handlers.changeLanguage(resolved.language)
  return resolved
}

export function clearPassportAppliedSettings(
  setMode: (mode: SensoryMode, enabled: boolean) => void
): void {
  setMode('large-text', false)
  setMode('high-contrast', false)
  setMode('dyslexia', false)
  document.documentElement.removeAttribute('data-text-size')
}
