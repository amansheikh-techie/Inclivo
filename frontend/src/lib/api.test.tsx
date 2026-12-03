import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '../i18n'
import en from '../i18n/en.json'
import hi from '../i18n/hi.json'
import ta from '../i18n/ta.json'
import te from '../i18n/te.json'
import { ColdStartBanner } from '../components/ui'
import { fetchApi, resetApiState } from './api'

describe('Cold-start handling and retries', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetApiState()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetApiState()
  })

  it('shows waking-up status at 3s for slow responses and hides it when data arrives', async () => {
    let resolveResponse!: (value: Response) => void
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveResponse = resolve
        })
    )

    render(<ColdStartBanner />)

    const requestPromise = fetchApi<{ ok: boolean }>('/api/places')

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2900)
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200)
    })
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(en.states.waking_up)

    await act(async () => {
      resolveResponse(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      await expect(requestPromise).resolves.toEqual({ ok: true })
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  it('retries up to 5 times with increasing delay, then shows friendly error with Try again', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new TypeError('Failed to fetch'))

    render(<ColdStartBanner />)

    let caughtError: unknown
    const requestPromise = fetchApi('/api/places').catch((err) => {
      caughtError = err
    })

    // Initial attempt fires immediately after getAuthHeader microtask
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    // Retry 1 after 1000ms
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })
    expect(fetchSpy).toHaveBeenCalledTimes(2)

    // Retry 2 after 2000ms (total 3000ms -> waking-up banner visible)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000)
    })
    expect(fetchSpy).toHaveBeenCalledTimes(3)
    expect(screen.getByRole('status')).toHaveTextContent(en.states.waking_up)

    // Retry 3 (4000ms), Retry 4 (8000ms), Retry 5 (10000ms)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(4000 + 8000 + 10000)
    })
    await requestPromise

    expect(caughtError).toBeInstanceOf(Error)
    expect(fetchSpy).toHaveBeenCalledTimes(6)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(en.states.cold_start_error)
    const retryBtn = screen.getByRole('button', { name: en.states.retry })
    expect(retryBtn).toBeInTheDocument()

    // Clicking Try again triggers a fresh request and clears the error on success
    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify([{ id: '1' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )
    await act(async () => {
      fireEvent.click(retryBtn)
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(fetchSpy).toHaveBeenCalledTimes(7)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('provides waking_up and cold_start_error translations in all four languages', () => {
    for (const bundle of [en, hi, te, ta]) {
      expect(bundle.states.waking_up.trim().length).toBeGreaterThan(0)
      expect(bundle.states.cold_start_error.trim().length).toBeGreaterThan(0)
      expect(bundle.states.retry.trim().length).toBeGreaterThan(0)
    }
  })
})
