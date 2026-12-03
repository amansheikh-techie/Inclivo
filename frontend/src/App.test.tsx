import { StrictMode } from 'react'
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import './i18n'
import App from './App'
import { resetApiState } from './lib/api'

describe('App', () => {
  beforeEach(() => {
    resetApiState()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    resetApiState()
  })

  it('renders without crashing', () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
    )

    render(<App />)

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('pre-warms backend with GET /health once per page load and ignores errors', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new TypeError('Network unreachable'))

    render(
      <StrictMode>
        <App />
      </StrictMode>
    )

    // Flush the rejected fetch microtask
    await Promise.resolve()

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringMatching(/\/health$/),
      expect.objectContaining({ method: 'GET' })
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
