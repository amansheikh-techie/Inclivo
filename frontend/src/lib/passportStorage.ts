import type { PassportData, PassportLanguage, PassportNeed, PassportTextSize } from './api'

export const PASSPORT_STORAGE_KEY = 'inclivo_passport_preferences'

const VALID_NEEDS = new Set<PassportNeed>(['vision', 'hearing', 'mobility', 'cognitive'])
const VALID_SIZES = new Set<PassportTextSize>(['normal', 'large', 'xlarge'])
const VALID_LANGS = new Set<PassportLanguage>(['en', 'hi', 'te', 'ta'])

export const DEFAULT_PASSPORT: PassportData = {
  text_size: 'normal',
  high_contrast: false,
  dyslexia_font: false,
  language: 'en',
  needs: [],
  captions_default: false,
  emergency_contact_name: null,
  emergency_contact_phone: null,
}

export function normalizePassport(raw: Partial<PassportData> | null | undefined): PassportData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PASSPORT, needs: [] }
  }
  const needs = Array.isArray(raw.needs)
    ? Array.from(new Set(raw.needs.filter((n): n is PassportNeed => VALID_NEEDS.has(n))))
    : []
  const text_size: PassportTextSize = VALID_SIZES.has(raw.text_size as PassportTextSize)
    ? (raw.text_size as PassportTextSize)
    : 'normal'
  const language: PassportLanguage = VALID_LANGS.has(raw.language as PassportLanguage)
    ? (raw.language as PassportLanguage)
    : 'en'

  return {
    text_size,
    high_contrast: Boolean(raw.high_contrast),
    dyslexia_font: Boolean(raw.dyslexia_font),
    language,
    needs,
    captions_default: Boolean(raw.captions_default),
    emergency_contact_name:
      typeof raw.emergency_contact_name === 'string' && raw.emergency_contact_name.trim()
        ? raw.emergency_contact_name.trim()
        : null,
    emergency_contact_phone:
      typeof raw.emergency_contact_phone === 'string' && raw.emergency_contact_phone.trim()
        ? raw.emergency_contact_phone.trim()
        : null,
    updated_at: raw.updated_at ?? null,
  }
}

export function loadLocalPassport(): PassportData | null {
  try {
    const raw = localStorage.getItem(PASSPORT_STORAGE_KEY)
    if (!raw) return null
    return normalizePassport(JSON.parse(raw) as Partial<PassportData>)
  } catch {
    return null
  }
}

export function saveLocalPassport(prefs: PassportData): PassportData {
  const clean = normalizePassport(prefs)
  try {
    localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(clean))
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
  return clean
}

export function clearLocalPassport(): void {
  try {
    localStorage.removeItem(PASSPORT_STORAGE_KEY)
  } catch {
    // Ignore storage restriction errors cleanly
  }
}
