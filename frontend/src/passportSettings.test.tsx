import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './i18n'
import en from './i18n/en.json'
import hi from './i18n/hi.json'
import ta from './i18n/ta.json'
import te from './i18n/te.json'
import App from './App'
import { PassportSummaryCard } from './components/PassportSummaryCard'
import { Settings } from './pages/Settings'
import { resetApiState } from './lib/api'
import {
  applyPassportSettings,
  clearPassportAppliedSettings,
  PASSPORT_CAPTIONS_AUTO_KEY,
  resolvePassportSettings,
} from './lib/passportSettings'
import {
  DEFAULT_PASSPORT,
  loadLocalPassport,
  saveLocalPassport,
} from './lib/passportStorage'

describe('Passport settings mapping and startup sync (P3-3)', () => {
  beforeEach(async () => {
    localStorage.clear()
    sessionStorage.clear()
    window.history.pushState({}, '', '/')
    document.documentElement.removeAttribute('data-mode')
    document.documentElement.removeAttribute('data-text-size')
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
    localStorage.clear()
    sessionStorage.clear()
    document.documentElement.removeAttribute('data-mode')
    document.documentElement.removeAttribute('data-text-size')
    window.history.pushState({}, '', '/')
  })

  it('maps vision need to large text and high contrast', () => {
    const resolved = resolvePassportSettings({
      ...DEFAULT_PASSPORT,
      needs: ['vision'],
      text_size: 'normal',
      high_contrast: false,
    })

    expect(resolved.largeText).toBe(true)
    expect(resolved.highContrast).toBe(true)
    expect(resolved.extraLargeText).toBe(false)
    expect(resolved.sensoryModes).toEqual(['large-text', 'high-contrast'])
  })

  it('maps hearing need to opening live captions by default', () => {
    const resolved = resolvePassportSettings({
      ...DEFAULT_PASSPORT,
      needs: ['hearing'],
      captions_default: false,
    })

    expect(resolved.captionsDefault).toBe(true)
    expect(resolved.openCaptionsByDefault).toBe(true)
    expect(resolved.sensoryModes).toEqual([])
  })

  it('applies xlarge text size, dyslexia font, and language, and clears only passport modes', () => {
    const modeMap = new Map<string, boolean>([['dark', true]])
    const setMode = (mode: string, enabled: boolean) => {
      modeMap.set(mode, enabled)
    }
    const changeLanguage = vi.fn()

    const resolved = applyPassportSettings(
      {
        ...DEFAULT_PASSPORT,
        text_size: 'xlarge',
        dyslexia_font: true,
        language: 'te',
      },
      { setMode, changeLanguage }
    )

    expect(resolved.extraLargeText).toBe(true)
    expect(resolved.largeText).toBe(true)
    expect(modeMap.get('large-text')).toBe(true)
    expect(modeMap.get('dyslexia')).toBe(true)
    expect(document.documentElement.getAttribute('data-text-size')).toBe('xlarge')
    expect(changeLanguage).toHaveBeenCalledWith('te')

    clearPassportAppliedSettings(setMode)
    expect(modeMap.get('large-text')).toBe(false)
    expect(modeMap.get('high-contrast')).toBe(false)
    expect(modeMap.get('dyslexia')).toBe(false)
    expect(modeMap.get('dark')).toBe(true)
    expect(document.documentElement.getAttribute('data-text-size')).toBeNull()
  })

  it('loads localStorage passport on App startup, applies modes, and redirects to captions once for hearing need', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
    )
    saveLocalPassport({
      ...DEFAULT_PASSPORT,
      needs: ['vision', 'hearing'],
      language: 'hi',
    })

    await act(async () => {
      render(<App />)
    })

    expect(document.documentElement.getAttribute('data-mode')).toContain('large-text')
    expect(document.documentElement.getAttribute('data-mode')).toContain('high-contrast')
    expect(i18n.language).toBe('hi')
    expect(window.location.pathname).toBe('/captions')
    expect(sessionStorage.getItem(PASSPORT_CAPTIONS_AUTO_KEY)).toBe('1')
  })

  it('lets guests review, edit, and delete passport preferences from Settings page', async () => {
    saveLocalPassport({
      ...DEFAULT_PASSPORT,
      needs: ['vision'],
      text_size: 'xlarge',
      language: 'en',
    })

    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: en.settings_ui.title })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: en.passport_onboarding.summary_heading })).toBeInTheDocument()
    expect(screen.getByText(new RegExp(en.passport_onboarding.contrast_label))).toBeInTheDocument()

    // Edit opens the 4-step Passport onboarding flow
    fireEvent.click(screen.getByRole('button', { name: en.settings_ui.edit_passport }))
    expect(screen.getByRole('heading', { name: en.passport_onboarding.step1_title })).toBeInTheDocument()

    // Save immediately? Cancel by advancing to summary via completing onboarding
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.finish }))
    })
    expect(screen.getByRole('heading', { name: en.passport_onboarding.summary_heading })).toBeInTheDocument()

    // Delete removes localStorage copy and restores empty state + clears data-text-size
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.settings_ui.delete_passport }))
    })
    expect(loadLocalPassport()).toBeNull()
    expect(document.documentElement.getAttribute('data-text-size')).toBeNull()
    expect(screen.getByText(en.settings_ui.empty_title)).toBeInTheDocument()
  })

  it('shows effective auto-applied overrides in PassportSummaryCard', () => {
    render(
      <PassportSummaryCard
        passport={{
          ...DEFAULT_PASSPORT,
          needs: ['vision', 'hearing'],
          text_size: 'normal',
          high_contrast: false,
          captions_default: false,
        }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(screen.getByText(new RegExp(en.passport_onboarding.text_large))).toBeInTheDocument()
    expect(screen.getByText(new RegExp(en.passport_onboarding.contrast_label))).toBeInTheDocument()
    expect(screen.getByText(new RegExp(en.passport_onboarding.captions_label))).toBeInTheDocument()
  })

  it('provides settings_ui and nav.settings translations across en, hi, te, and ta', () => {
    const keys = Object.keys(en.settings_ui)
    for (const pack of [hi, te, ta]) {
      expect(pack.nav.settings.trim().length).toBeGreaterThan(0)
      const section = pack.settings_ui as Record<string, string>
      for (const key of keys) {
        expect(typeof section[key]).toBe('string')
        expect(section[key].trim().length).toBeGreaterThan(0)
      }
    }
  })
})
