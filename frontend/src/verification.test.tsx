import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import './i18n'
import en from './i18n/en.json'
import { PlaceCard } from './components/PlaceCard'
import { VerificationBadge } from './components/VerificationBadge'
import { WashroomCard } from './components/WashroomCard'
import { Places } from './pages/Places'
import * as authHook from './hooks/useAuthSession'
import { ApiError, api, resetApiState, type Place, type Washroom } from './lib/api'

vi.mock('./components/MapView', () => ({
  MapView: () => <div data-testid="mock-map" />,
}))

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

describe('Place verification badge (P2-5)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
  })

  it('displays "Not verified yet" when count is 0 and keeps score breakdown unchanged', () => {
    render(
      <MemoryRouter>
        <PlaceCard place={{ ...samplePlace, verified_count: 0 }} />
      </MemoryRouter>
    )

    expect(screen.getByTestId('verification-badge')).toHaveTextContent(
      en.verification.not_verified_yet
    )
    expect(screen.getByText('95/100')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Ramp (+30) • Elevator (+25) • Accessible parking (+20) • Wheelchair friendly (+25)'
      )
    ).toBeInTheDocument()
  })

  it('displays singular and plural "Verified by N" labels matching verified_count', () => {
    const { rerender } = render(<VerificationBadge count={1} />)
    expect(screen.getByTestId('verification-badge')).toHaveTextContent('Verified by 1 person')

    rerender(<VerificationBadge count={5} />)
    expect(screen.getByTestId('verification-badge')).toHaveTextContent('Verified by 5 people')
  })

  it('updates the badge count after confirming accessibility', async () => {
    vi.spyOn(api, 'verifyPlace').mockResolvedValue({
      place_id: 'place-1',
      verified_count: 3,
      last_verified_at: '2026-12-14T13:30:00+00:00',
    })

    function StatefulPlaceHarness() {
      const [place, setPlace] = useState<Place>(samplePlace)
      return (
        <MemoryRouter>
          <PlaceCard
            place={place}
            isAuthenticated={true}
            onVerified={(_id, verifiedCount, lastVerifiedAt) =>
              setPlace((prev) => ({
                ...prev,
                verified_count: verifiedCount,
                last_verified_at: lastVerifiedAt,
              }))
            }
          />
        </MemoryRouter>
      )
    }

    render(<StatefulPlaceHarness />)
    expect(screen.getByTestId('verification-badge')).toHaveTextContent('Verified by 2 people')

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', {
          name: new RegExp(en.verification.confirm_btn, 'i'),
        })
      )
    })

    expect(screen.getByTestId('verification-badge')).toHaveTextContent('Verified by 3 people')
  })
})

describe('Report wrong data flow (P2-6)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
  })

  it('opens wrong-data form, submits reason and optional note, and restores focus on Escape', async () => {
    const reportSpy = vi.spyOn(api, 'reportWrongPlaceData').mockResolvedValue({
      id: 'wdr-1',
      place_id: 'place-1',
      reason: 'missing_ramp',
      note: 'Ramp removed during work',
      created_at: '2026-12-14T13:40:00+00:00',
    })

    render(
      <MemoryRouter>
        <PlaceCard place={samplePlace} isAuthenticated={false} />
      </MemoryRouter>
    )

    const reportTrigger = screen.getByRole('button', {
      name: new RegExp(en.verification.report_wrong_btn, 'i'),
    })
    fireEvent.click(reportTrigger)

    const reasonSelect = screen.getByLabelText(en.verification.report_reason_label)
    expect(document.activeElement).toBe(reasonSelect)

    fireEvent.keyDown(reasonSelect, { key: 'Escape' })
    expect(screen.queryByLabelText(en.verification.report_reason_label)).not.toBeInTheDocument()
    expect(document.activeElement).toBe(reportTrigger)

    fireEvent.click(reportTrigger)
    fireEvent.change(screen.getByLabelText(en.verification.report_reason_label), {
      target: { value: 'missing_ramp' },
    })
    fireEvent.change(screen.getByLabelText(en.verification.report_note_label), {
      target: { value: '  Ramp removed during work  ' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.verification.report_submit }))
    })

    expect(reportSpy).toHaveBeenCalledWith('place-1', {
      reason: 'missing_ramp',
      note: 'Ramp removed during work',
    })
    expect(screen.getByRole('status')).toHaveTextContent(en.verification.report_success)
  })
})

const sampleWashroom: Washroom = {
  id: 'w-1',
  name: 'HITEC City Metro Station Restroom',
  lat: 17.4474,
  lng: 78.3762,
  cleanliness_rating: 4.8,
  verified: false,
  last_verified: null,
  address: 'Concourse Level, HITEC City Metro',
  distance_km: 0.7,
  verified_count: 0,
  last_verified_at: null,
  source: null,
}

describe('Washroom verification reuse (P2-7)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
  })

  it('reuses confirm button, badge updates, and wrong-data report flow on WashroomCard', async () => {
    vi.spyOn(api, 'verifyWashroom').mockResolvedValue({
      washroom_id: 'w-1',
      verified_count: 1,
      last_verified_at: '2026-12-14T13:50:00+00:00',
      verified: true,
    })
    const reportSpy = vi.spyOn(api, 'reportWrongWashroomData').mockResolvedValue({
      id: 'wdr-1',
      washroom_id: 'w-1',
      reason: 'closed_or_moved',
      note: null,
      created_at: '2026-12-14T13:51:00+00:00',
    })

    function StatefulWashroomHarness() {
      const [washroom, setWashroom] = useState<Washroom>(sampleWashroom)
      return (
        <MemoryRouter>
          <WashroomCard
            washroom={washroom}
            isAuthenticated={true}
            onVerified={(_id, verifiedCount, lastVerifiedAt) =>
              setWashroom((prev) => ({
                ...prev,
                verified: true,
                verified_count: verifiedCount,
                last_verified_at: lastVerifiedAt,
              }))
            }
          />
        </MemoryRouter>
      )
    }

    render(<StatefulWashroomHarness />)
    expect(screen.getByTestId('verification-badge')).toHaveTextContent(
      en.verification.not_verified_yet
    )

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', {
          name: new RegExp(en.verification.confirm_btn, 'i'),
        })
      )
    })

    expect(screen.getByTestId('verification-badge')).toHaveTextContent('Verified by 1 person')

    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(en.verification.report_wrong_btn, 'i'),
      })
    )
    fireEvent.change(screen.getByLabelText(en.verification.report_reason_label), {
      target: { value: 'closed_or_moved' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.verification.report_submit }))
    })

    expect(reportSpy).toHaveBeenCalledWith('w-1', {
      reason: 'closed_or_moved',
      note: undefined,
    })
    expect(screen.getByText(en.verification.report_success)).toHaveAttribute('role', 'status')
  })
})

describe('P2-8: Verification correctness & edge cases', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
  })

  it('blocks logged-out users on WashroomCard with login prompt and zero API calls', () => {
    const verifySpy = vi.spyOn(api, 'verifyWashroom')

    render(
      <MemoryRouter>
        <WashroomCard washroom={sampleWashroom} isAuthenticated={false} />
      </MemoryRouter>
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(en.verification.confirm_btn, 'i'),
      })
    )

    expect(verifySpy).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(en.verification.login_required)
    expect(screen.getByRole('link', { name: en.verification.sign_in_link })).toHaveAttribute(
      'href',
      '/passport'
    )
  })

  it('keeps badge count unchanged on 409 duplicate and 401 unauthorized responses', async () => {
    vi.spyOn(api, 'verifyPlace')
      .mockRejectedValueOnce(new ApiError(409, 'CONFLICT', 'Already verified'))
      .mockRejectedValueOnce(new ApiError(401, 'UNAUTHORIZED', 'Expired session'))

    const { rerender } = render(
      <MemoryRouter>
        <PlaceCard place={{ ...samplePlace, verified_count: 2 }} isAuthenticated={true} />
      </MemoryRouter>
    )

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(en.verification.confirm_btn, 'i') })
      )
    })
    expect(screen.getByRole('alert')).toHaveTextContent(en.verification.already_confirmed)
    expect(screen.getByTestId('verification-badge')).toHaveTextContent('Verified by 2 people')

    rerender(
      <MemoryRouter>
        <PlaceCard
          key="fresh-card"
          place={{ ...samplePlace, id: 'place-2', verified_count: 4 }}
          isAuthenticated={true}
        />
      </MemoryRouter>
    )

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(en.verification.confirm_btn, 'i') })
      )
    })
    expect(screen.getByRole('alert')).toHaveTextContent(en.verification.login_required)
    expect(screen.getByTestId('verification-badge')).toHaveTextContent('Verified by 4 people')
  })

  it('increments verified_count by exactly 1 across Selected and List cards on Places page', async () => {
    vi.spyOn(authHook, 'useAuthSession').mockReturnValue({
      isAuthenticated: true,
      authLoading: false,
    })
    vi.spyOn(api, 'getPlaces').mockResolvedValue([{ ...samplePlace, verified_count: 2 }])
    const verifySpy = vi.spyOn(api, 'verifyPlace').mockResolvedValue({
      place_id: 'place-1',
      verified_count: 3,
      last_verified_at: '2026-12-17T11:10:00+00:00',
    })

    await act(async () => {
      render(
        <MemoryRouter>
          <Places />
        </MemoryRouter>
      )
    })

    const badgesBefore = screen.getAllByTestId('verification-badge')
    expect(badgesBefore.length).toBeGreaterThanOrEqual(1)
    for (const badge of badgesBefore) {
      expect(badge).toHaveTextContent('Verified by 2 people')
    }

    const confirmButtons = screen.getAllByRole('button', {
      name: new RegExp(en.verification.confirm_btn, 'i'),
    })
    await act(async () => {
      fireEvent.click(confirmButtons[0])
    })

    expect(verifySpy).toHaveBeenCalledTimes(1)
    const badgesAfter = screen.getAllByTestId('verification-badge')
    for (const badge of badgesAfter) {
      expect(badge).toHaveTextContent('Verified by 3 people')
    }
  })

  it('serves all 30 collected Hyderabad places in offline fallback data (T2-9)', async () => {
    vi.useFakeTimers()
    try {
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
      const req = api.getPlaces()
      await act(async () => {
        await vi.advanceTimersByTimeAsync(30000)
      })
      const offlinePlaces = await req
      expect(offlinePlaces.length).toBeGreaterThanOrEqual(35)
      const sarath = offlinePlaces.find((p) => p.name === 'Sarath City Capital Mall')
      const miyapur = offlinePlaces.find((p) => p.name === 'Miyapur Metro Station')
      expect(sarath?.accessibility_score).toBe(100)
      expect(miyapur?.accessibility_score).toBe(80)
    } finally {
      vi.useRealTimers()
    }
  })
})
