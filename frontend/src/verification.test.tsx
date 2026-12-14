import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import './i18n'
import en from './i18n/en.json'
import { PlaceCard } from './components/PlaceCard'
import { ApiError, api, resetApiState, type Place } from './lib/api'

const samplePlace: Place = {
  id: 'place-1',
  name: 'Salar Jung Museum',
  category: 'Museum',
  lat: 17.3713,
  lng: 78.4804,
  accessibility_score: 95,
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

describe('Place crowd verification UI (P2-4)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
  })

  it('prompts logged-out users to sign in without calling the verify endpoint', () => {
    const verifySpy = vi.spyOn(api, 'verifyPlace')

    render(
      <MemoryRouter>
        <PlaceCard place={samplePlace} isAuthenticated={false} />
      </MemoryRouter>
    )

    const confirmBtn = screen.getByRole('button', {
      name: new RegExp(en.verification.confirm_btn, 'i'),
    })
    fireEvent.click(confirmBtn)

    expect(verifySpy).not.toHaveBeenCalled()
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(en.verification.login_required)
    expect(screen.getByRole('link', { name: en.verification.sign_in_link })).toHaveAttribute(
      'href',
      '/passport'
    )
  })

  it('shows loading, confirms accessibility on success, and invokes onVerified with updated count', async () => {
    let resolveVerify!: (value: {
      place_id: string
      verified_count: number
      last_verified_at: string
    }) => void

    const verifySpy = vi.spyOn(api, 'verifyPlace').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveVerify = resolve
        })
    )
    const onVerified = vi.fn()

    render(
      <MemoryRouter>
        <PlaceCard
          place={samplePlace}
          isAuthenticated={true}
          onVerified={onVerified}
        />
      </MemoryRouter>
    )

    const confirmBtn = screen.getByRole('button', {
      name: new RegExp(en.verification.confirm_btn, 'i'),
    })

    await act(async () => {
      fireEvent.click(confirmBtn)
    })

    expect(verifySpy).toHaveBeenCalledWith('place-1')
    expect(
      screen.getByRole('button', { name: new RegExp(en.verification.confirming, 'i') })
    ).toBeDisabled()

    await act(async () => {
      resolveVerify({
        place_id: 'place-1',
        verified_count: 3,
        last_verified_at: '2026-12-14T13:30:00+00:00',
      })
    })

    expect(onVerified).toHaveBeenCalledWith('place-1', 3, '2026-12-14T13:30:00+00:00')
    expect(screen.getByRole('status')).toHaveTextContent(en.verification.confirm_success)
    expect(
      screen.getByRole('button', { name: new RegExp(en.verification.confirmed_btn, 'i') })
    ).toBeDisabled()
  })

  it('shows friendly duplicate error when backend rejects with 409 CONFLICT', async () => {
    vi.spyOn(api, 'verifyPlace').mockRejectedValue(
      new ApiError(409, 'CONFLICT', 'You have already verified this place')
    )

    render(
      <MemoryRouter>
        <PlaceCard place={samplePlace} isAuthenticated={true} />
      </MemoryRouter>
    )

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', {
          name: new RegExp(en.verification.confirm_btn, 'i'),
        })
      )
    })

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(en.verification.already_confirmed)
  })
})
