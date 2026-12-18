import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './i18n'
import en from './i18n/en.json'
import hi from './i18n/hi.json'
import ta from './i18n/ta.json'
import te from './i18n/te.json'
import { PassportOnboarding } from './components/PassportOnboarding'
import { Passport } from './pages/Passport'
import { api, resetApiState } from './lib/api'
import { DEFAULT_PASSPORT, loadLocalPassport, PASSPORT_STORAGE_KEY } from './lib/passportStorage'

describe('Passport onboarding flow (P3-2)', () => {
  beforeEach(async () => {
    localStorage.clear()
    await i18n.changeLanguage('en')
    document.documentElement.removeAttribute('data-mode')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
    localStorage.clear()
    document.documentElement.removeAttribute('data-mode')
  })

  it('navigates across all 4 steps with Next, Back, and Skip and announces progress', async () => {
    const onComplete = vi.fn()

    render(
      <PassportOnboarding
        initialValue={DEFAULT_PASSPORT}
        onComplete={onComplete}
      />
    )

    // Step 1 of 4
    expect(screen.getByRole('status')).toHaveTextContent('Step 1 of 4')
    expect(screen.getByRole('heading', { name: en.passport_onboarding.step1_title })).toBeInTheDocument()

    const visionBox = screen.getByRole('checkbox', { name: new RegExp(en.passport_onboarding.need_vision, 'i') })
    fireEvent.click(visionBox)
    expect(visionBox).toBeChecked()

    // Next -> Step 2 of 4
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))
    expect(screen.getByRole('status')).toHaveTextContent('Step 2 of 4')
    expect(screen.getByRole('heading', { name: en.passport_onboarding.step2_title })).toBeInTheDocument()

    // Back -> returns to Step 1 preserving selection
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.back }))
    expect(screen.getByRole('status')).toHaveTextContent('Step 1 of 4')
    expect(
      screen.getByRole('checkbox', { name: new RegExp(en.passport_onboarding.need_vision, 'i') })
    ).toBeChecked()

    // Advance via Next -> Skip Step 2 -> Step 3 -> Next -> Step 4
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.skip }))
    expect(screen.getByRole('status')).toHaveTextContent('Step 3 of 4')
    expect(screen.getByRole('heading', { name: en.passport_onboarding.step3_title })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: en.passport_onboarding.text_large }))
    fireEvent.click(screen.getByRole('checkbox', { name: en.passport_onboarding.contrast_label }))
    const step3NextBtn = screen.getByRole('button', { name: en.passport_onboarding.next })
    fireEvent.click(step3NextBtn)

    // Step 4 of 4 includes privacy consent notice and distinct submit button DOM node
    expect(screen.getByRole('status')).toHaveTextContent('Step 4 of 4')
    expect(screen.getByRole('note')).toHaveTextContent(en.passport_onboarding.consent_notice)
    const finishBtn = screen.getByRole('button', { name: en.passport_onboarding.finish })
    expect(finishBtn).not.toBe(step3NextBtn)
    expect(onComplete).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText(en.passport_onboarding.contact_name), {
      target: { value: 'Asha' },
    })

    // Skipping step 4 clears the optional emergency contact fields cleanly
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.skip }))
    })

    expect(onComplete).toHaveBeenCalledWith({
      text_size: 'large',
      high_contrast: true,
      dyslexia_font: false,
      language: 'en',
      needs: ['vision'],
      captions_default: false,
      emergency_contact_name: null,
      emergency_contact_phone: null,
      updated_at: null,
    })
  })

  it('allows guests on /passport to complete onboarding and persists preferences in localStorage', async () => {
    const saveApiSpy = vi.spyOn(api, 'savePassport')

    render(
      <MemoryRouter>
        <Passport />
      </MemoryRouter>
    )

    // Step 1: pick Hearing + Mobility
    fireEvent.click(screen.getByRole('checkbox', { name: new RegExp(en.passport_onboarding.need_hearing, 'i') }))
    fireEvent.click(screen.getByRole('checkbox', { name: new RegExp(en.passport_onboarding.need_mobility, 'i') }))
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))

    // Step 2: keep English and advance
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))

    // Step 3: enable large text & captions default
    fireEvent.click(screen.getByRole('radio', { name: en.passport_onboarding.text_large }))
    fireEvent.click(screen.getByRole('checkbox', { name: en.passport_onboarding.captions_label }))
    fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.next }))

    // Step 4: enter trusted contact & Save & Finish
    fireEvent.change(screen.getByLabelText(en.passport_onboarding.contact_name), {
      target: { value: 'Rahul' },
    })
    fireEvent.change(screen.getByLabelText(en.passport_onboarding.contact_phone), {
      target: { value: '+91 9876543210' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.finish }))
    })

    expect(saveApiSpy).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent(en.passport_onboarding.guest_saved)
    expect(screen.getByRole('heading', { name: en.passport_onboarding.summary_heading })).toBeInTheDocument()

    const stored = loadLocalPassport()
    expect(stored).not.toBeNull()
    expect(stored?.needs).toEqual(['hearing', 'mobility'])
    expect(stored?.text_size).toBe('large')
    expect(stored?.captions_default).toBe(true)
    expect(stored?.emergency_contact_name).toBe('Rahul')
    expect(stored?.emergency_contact_phone).toBe('+91 9876543210')
    expect(localStorage.getItem(PASSPORT_STORAGE_KEY)).toBeTruthy()

    // Deleting saved preferences clears localStorage and reopens onboarding
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.passport_onboarding.delete_btn }))
    })
    expect(localStorage.getItem(PASSPORT_STORAGE_KEY)).toBeNull()
    expect(screen.getByRole('heading', { name: en.passport_onboarding.step1_title })).toBeInTheDocument()
  })

  it('includes complete passport_onboarding translations across en, hi, te, and ta', () => {
    const requiredKeys = Object.keys(en.passport_onboarding)
    for (const pack of [hi, te, ta]) {
      const target = pack.passport_onboarding as Record<string, string>
      for (const key of requiredKeys) {
        expect(typeof target[key]).toBe('string')
        expect(target[key].trim().length).toBeGreaterThan(0)
      }
    }
  })
})
