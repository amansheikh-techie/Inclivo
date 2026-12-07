import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import './i18n'
import en from './i18n/en.json'
import App from './App'
import { PlaceCard } from './components/PlaceCard'
import { SOSButton } from './components/SOSButton'
import { WashroomCard } from './components/WashroomCard'
import { resetApiState } from './lib/api'

describe('Keyboard navigation across tools (P1-7)', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetApiState()
  })

  it('provides a skip-to-content link that focuses #main-content', () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
    )

    render(<App />)

    const skipLink = screen.getByRole('link', { name: en.nav.skip_to_content })
    const main = screen.getByRole('main')

    expect(skipLink).toHaveAttribute('href', '#main-content')
    fireEvent.click(skipLink)
    expect(document.activeElement).toBe(main)
  })

  it('traps Tab/Shift+Tab in SensoryDrawer, closes on Escape, and returns focus to opener', () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
    )

    render(<App />)

    const opener = screen.getAllByRole('button', { name: en.nav.sensory_settings })[0]
    opener.focus()
    expect(document.activeElement).toBe(opener)

    fireEvent.click(opener)

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()

    const closeBtn = screen.getByRole('button', { name: en.nav.close })
    const resetBtn = screen.getByRole('button', { name: en.sensory.reset })
    expect(document.activeElement).toBe(closeBtn)

    // Shift+Tab from first control wraps to last control inside dialog
    fireEvent.keyDown(window, { key: 'Shift+Tab', shiftKey: true, keyCode: 9 })
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(resetBtn)

    // Tab from last control wraps back to first control inside dialog
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: false })
    expect(document.activeElement).toBe(closeBtn)

    // Toggling a sensory mode does not kick focus out of the open modal
    const darkModeBtn = screen.getByRole('button', { name: en.sensory.dark_mode })
    darkModeBtn.focus()
    fireEvent.click(darkModeBtn)
    expect(dialog).toContainElement(document.activeElement as HTMLElement)

    // Escape closes modal and restores focus to opener button
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.activeElement).toBe(opener)
  })

  it('uses keyboard-focusable buttons instead of clickable divs on PlaceCard and WashroomCard', () => {
    const onPlaceSelect = vi.fn()
    const onWashroomSelect = vi.fn()

    render(
      <>
        <PlaceCard
          place={{
            id: 'p1',
            name: 'Central Library',
            category: 'Library',
            lat: 17.385,
            lng: 78.4867,
            accessibility_score: 90,
            score_breakdown: ['Ramp (+30)'],
            has_ramp: true,
            has_elevator: true,
            accessible_parking: true,
            wheelchair_friendly: true,
            quiet: true,
            rating: 4.5,
            address: 'Hyderabad',
            distance_km: 1.2,
          }}
          isSelected={false}
          onSelect={onPlaceSelect}
        />
        <WashroomCard
          washroom={{
            id: 'w1',
            name: 'Metro Concourse Restroom',
            lat: 17.44,
            lng: 78.38,
            cleanliness_rating: 4.8,
            verified: true,
            last_verified: '2026-11-15',
            address: 'HITEC City',
            distance_km: 0.8,
          }}
          isSelected={false}
          onSelect={onWashroomSelect}
        />
      </>
    )

    const placeBtn = screen.getByRole('button', { name: 'Central Library' })
    const washroomBtn = screen.getByRole('button', { name: 'Metro Concourse Restroom' })

    fireEvent.click(placeBtn)
    fireEvent.click(washroomBtn)

    expect(onPlaceSelect).toHaveBeenCalledTimes(1)
    expect(onWashroomSelect).toHaveBeenCalledTimes(1)
  })

  it('allows keyboard activation and Escape cancellation on SOSButton', async () => {
    vi.useFakeTimers()
    const geoSpy = vi.spyOn(navigator.geolocation, 'getCurrentPosition')

    render(<SOSButton />)

    const sosBtn = screen.getByRole('button', { name: /SOS Emergency/i })
    fireEvent.keyDown(sosBtn, { key: 'Enter' })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000)
    })

    const cancelBtn = screen.getByRole('button', { name: en.sos.cancel })
    expect(document.activeElement).toBe(cancelBtn)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('button', { name: en.sos.cancel })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(en.sos.cancelled)
    expect(geoSpy).not.toHaveBeenCalled()
  })
})
