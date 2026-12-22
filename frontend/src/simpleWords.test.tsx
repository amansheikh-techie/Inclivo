import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './i18n'
import en from './i18n/en.json'
import hi from './i18n/hi.json'
import ta from './i18n/ta.json'
import te from './i18n/te.json'
import { PlaceCard } from './components/PlaceCard'
import { SchemeCard } from './components/SchemeCard'
import { ApiError, api, resetApiState, type Place, type Scheme } from './lib/api'
import { clearSimpleTextCache } from './lib/simplifyCache'

const sampleScheme: Scheme = {
  id: 's1',
  name: 'Aasara Pension Scheme',
  display_name: 'Aasara Pension Scheme',
  disability_type: 'all',
  state: 'Telangana',
  eligibility: 'Telangana resident with 40% disability.',
  benefits: 'Monthly financial aid of Rs 4,016.',
  apply_url: 'https://www.telangana.gov.in/',
  name_hi: null,
  name_te: null,
  name_ta: null,
}

const samplePlace: Place = {
  id: 'p1',
  name: 'Salar Jung Museum',
  category: 'Museum',
  lat: 17.3713,
  lng: 78.4804,
  accessibility_score: 100,
  score_breakdown: ['Ramp (+30)', 'Elevator (+25)', 'Accessible parking (+20)', 'Wheelchair friendly (+25)'],
  has_ramp: true,
  has_elevator: true,
  accessible_parking: true,
  wheelchair_friendly: true,
  quiet: true,
  rating: 4.8,
  address: 'Darulshifa, Hyderabad',
  distance_km: 1.4,
  verified_count: 2,
  last_verified_at: null,
  source: null,
}

describe('Simple words toggle (P3-5)', () => {
  beforeEach(async () => {
    clearSimpleTextCache()
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
    clearSimpleTextCache()
  })

  it('calls /simplify with loading state, caches per text & language, restores original when toggled off, and keeps official source link below', async () => {
    let resolveSimplify!: (val: { simplified: string }) => void
    const simplifySpy = vi
      .spyOn(api, 'simplifyText')
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSimplify = resolve
          })
      )
      .mockResolvedValueOnce({ simplified: 'आपको हर महीने Rs 4,016 मिलेंगे।' })

    render(
      <MemoryRouter>
        <SchemeCard scheme={sampleScheme} />
      </MemoryRouter>
    )

    expect(screen.getByText('Monthly financial aid of Rs 4,016.')).toBeInTheDocument()
    const sourceLinkBefore = screen.getByRole('link', { name: en.simple_words.official_source })
    expect(sourceLinkBefore).toHaveAttribute('href', 'https://www.telangana.gov.in/')

    const toggleBtn = screen.getByRole('button', {
      name: new RegExp(en.simple_words.toggle_label, 'i'),
    })
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')

    // Turn ON -> loading state
    await act(async () => {
      fireEvent.click(toggleBtn)
    })
    expect(simplifySpy).toHaveBeenCalledTimes(1)
    expect(
      screen.getByRole('button', { name: new RegExp(en.simple_words.loading, 'i') })
    ).toBeDisabled()

    await act(async () => {
      resolveSimplify({ simplified: 'You get Rs 4,016 every month with 40% disability.' })
    })

    const simpleText = screen.getByText('You get Rs 4,016 every month with 40% disability.')
    expect(simpleText).toBeInTheDocument()
    expect(screen.queryByText('Monthly financial aid of Rs 4,016.')).not.toBeInTheDocument()

    // Official source link stays visible below the simplified text
    const sourceLinkAfter = screen.getByRole('link', { name: en.simple_words.official_source })
    expect(sourceLinkAfter).toHaveAttribute('href', 'https://www.telangana.gov.in/')
    expect(
      Boolean(simpleText.compareDocumentPosition(sourceLinkAfter) & Node.DOCUMENT_POSITION_FOLLOWING)
    ).toBe(true)

    // Turn OFF -> shows original text again
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(en.simple_words.toggle_label, 'i') })
      )
    })
    expect(screen.getByText('Monthly financial aid of Rs 4,016.')).toBeInTheDocument()

    // Turn ON again in same language -> uses cache (no duplicate API call)
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(en.simple_words.toggle_label, 'i') })
      )
    })
    expect(simplifySpy).toHaveBeenCalledTimes(1)
    expect(screen.getByText('You get Rs 4,016 every month with 40% disability.')).toBeInTheDocument()

    // Switching language fetches separately and caches per language
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(en.simple_words.toggle_label, 'i') })
      )
      await i18n.changeLanguage('hi')
    })
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(hi.simple_words.toggle_label, 'i') })
      )
    })
    expect(simplifySpy).toHaveBeenCalledTimes(2)
    expect(screen.getByText('आपको हर महीने Rs 4,016 मिलेंगे।')).toBeInTheDocument()
  })

  it('shows friendly error alert and keeps original details on PlaceCard when /simplify fails', async () => {
    vi.spyOn(api, 'simplifyText').mockRejectedValue(
      new ApiError(503, 'SERVICE_UNAVAILABLE', 'Unavailable')
    )

    render(
      <MemoryRouter>
        <PlaceCard place={samplePlace} isAuthenticated={false} />
      </MemoryRouter>
    )

    const toggleBtn = screen.getByRole('button', {
      name: new RegExp(en.simple_words.toggle_label, 'i'),
    })
    await act(async () => {
      fireEvent.click(toggleBtn)
    })

    expect(screen.getByRole('alert')).toHaveTextContent(en.errors.SERVICE_UNAVAILABLE)
    expect(
      screen.getByText(
        'Ramp (+30) • Elevator (+25) • Accessible parking (+20) • Wheelchair friendly (+25)'
      )
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: en.simple_words.official_source_map })).toHaveAttribute(
      'href',
      `https://www.openstreetmap.org/directions?to=${samplePlace.lat},${samplePlace.lng}`
    )
  })

  it('provides simple_words and SERVICE_UNAVAILABLE translations across en, hi, te, and ta', () => {
    const keys = Object.keys(en.simple_words)
    for (const pack of [hi, te, ta]) {
      expect(pack.errors.SERVICE_UNAVAILABLE.trim().length).toBeGreaterThan(0)
      const section = pack.simple_words as Record<string, string>
      for (const key of keys) {
        expect(typeof section[key]).toBe('string')
        expect(section[key].trim().length).toBeGreaterThan(0)
      }
    }
  })
})
