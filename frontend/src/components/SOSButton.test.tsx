import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '../i18n'
import en from '../i18n/en.json'
import { SOSButton } from './SOSButton'

describe('SOSButton', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    Reflect.deleteProperty(navigator, 'share')
  })

  it('sends nothing when cancelled during the 5-second countdown window', async () => {
    const shareSpy = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      writable: true,
      value: shareSpy,
    })
    const geoSpy = vi.spyOn(navigator.geolocation, 'getCurrentPosition')

    render(<SOSButton />)

    const sosBtn = screen.getByRole('button', { name: /SOS Emergency/i })
    fireEvent.pointerDown(sosBtn)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000)
    })

    const cancelBtn = screen.getByRole('button', { name: en.sos.cancel })
    expect(cancelBtn).toBeInTheDocument()

    // Wait 3 seconds inside the 5-second window, then cancel
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000)
    })
    fireEvent.click(cancelBtn)

    // Advance well past the remaining window
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })

    expect(geoSpy).not.toHaveBeenCalled()
    expect(shareSpy).not.toHaveBeenCalled()
    expect(screen.queryByRole('link', { name: en.sos.sms_action })).not.toBeInTheDocument()
  })

  it('shares a Google Maps link via Web Share API and sms fallback when not cancelled', async () => {
    const shareSpy = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      writable: true,
      value: shareSpy,
    })
    vi.spyOn(navigator.geolocation, 'getCurrentPosition').mockImplementation((success) => {
      success({
        coords: { latitude: 17.4435, longitude: 78.3772 },
      } as GeolocationPosition)
    })

    render(<SOSButton />)

    fireEvent.pointerDown(screen.getByRole('button', { name: /SOS Emergency/i }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000)
    })
    expect(screen.getByRole('button', { name: en.sos.cancel })).toBeInTheDocument()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })

    const expectedUrl = 'https://maps.google.com/?q=17.4435,78.3772'
    const expectedText = `Inclivo SOS: Please check on me at this location: ${expectedUrl}`

    expect(shareSpy).toHaveBeenCalledTimes(1)
    expect(shareSpy).toHaveBeenCalledWith({
      title: en.sos.share_title,
      text: expectedText,
      url: expectedUrl,
    })

    const smsLink = screen.getByRole('link', { name: en.sos.sms_action })
    expect(smsLink).toHaveAttribute(
      'href',
      `sms:?body=${encodeURIComponent(expectedText)}`
    )
  })

  it('shows location-denied message and offers Send without location when geolocation is denied', async () => {
    const shareSpy = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      writable: true,
      value: shareSpy,
    })
    vi.spyOn(navigator.geolocation, 'getCurrentPosition').mockImplementation((_success, error) => {
      error?.({
        code: 1,
        message: 'Permission denied',
      } as GeolocationPositionError)
    })

    render(<SOSButton />)

    fireEvent.pointerDown(screen.getByRole('button', { name: /SOS Emergency/i }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000 + 5000)
    })

    expect(screen.getByRole('status')).toHaveTextContent(en.sos.location_denied)
    expect(shareSpy).not.toHaveBeenCalled()

    const sendNoLocBtn = screen.getByRole('button', { name: en.sos.send_without_location })
    await act(async () => {
      fireEvent.click(sendNoLocBtn)
      await Promise.resolve()
    })

    expect(shareSpy).toHaveBeenCalledWith({
      title: en.sos.share_title,
      text: en.sos.message_no_location,
    })
    expect(screen.getByRole('link', { name: en.sos.sms_action })).toHaveAttribute(
      'href',
      `sms:?body=${encodeURIComponent(en.sos.message_no_location)}`
    )
  })
})
