import fs from 'node:fs'
import path from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './i18n'
import en from './i18n/en.json'
import { OfflineBanner } from './components/OfflineBanner'
import { SimpleWordsToggle } from './components/SimpleWordsToggle'
import { SwUpdateBanner } from './components/SwUpdateBanner'
import { Assistant } from './pages/Assistant'
import { applyServiceWorkerUpdate } from './lib/registerSW'

function setOnlineStatus(online: boolean) {
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    get: () => online,
  })
}

describe('Offline caching, banner, update prompt, and AI guards (P4-5)', () => {
  beforeEach(async () => {
    setOnlineStatus(true)
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    setOnlineStatus(true)
    vi.restoreAllMocks()
  })

  it('shows OfflineBanner when offline and hides it when connection returns', () => {
    setOnlineStatus(false)
    render(<OfflineBanner />)

    expect(screen.getByRole('status')).toHaveTextContent(en.offline.banner)

    act(() => {
      setOnlineStatus(true)
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    act(() => {
      setOnlineStatus(false)
      window.dispatchEvent(new Event('offline'))
    })
    expect(screen.getByRole('status')).toHaveTextContent(en.offline.banner)
  })

  it('tells the user AI assistant needs internet when offline without calling fetch', () => {
    setOnlineStatus(false)
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    render(
      <MemoryRouter>
        <Assistant />
      </MemoryRouter>
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Tell me about UDID' } })
    fireEvent.submit(input.closest('form')!)

    expect(screen.getByRole('alert')).toHaveTextContent(en.offline.ai_needs_internet)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('tells the user SimpleWordsToggle needs internet when offline without calling /api/simplify', () => {
    setOnlineStatus(false)
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    render(
      <SimpleWordsToggle originalText="Unique offline scheme text" entityName="Offline scheme">
        <p>Unique offline scheme text</p>
      </SimpleWordsToggle>
    )

    fireEvent.click(screen.getByRole('button', { name: /Simple words/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(en.offline.ai_needs_internet)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('renders SwUpdateBanner when a waiting worker exists and posts SKIP_WAITING on refresh', () => {
    const postMessage = vi.fn()
    const fakeReg = {
      waiting: { postMessage },
    } as unknown as ServiceWorkerRegistration

    render(
      <SwUpdateBanner
        waitingRegistration={fakeReg}
        onRefresh={(reg) => applyServiceWorkerUpdate(reg)}
      />
    )

    expect(screen.getByRole('status')).toHaveTextContent(en.offline.update_available)
    fireEvent.click(screen.getByRole('button', { name: en.offline.update_refresh }))
    expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
  })

  it('ships sw.js with app-shell precaching, network-first catalog routes, and SKIP_WAITING', () => {
    const swPath = path.resolve(__dirname, '../public/sw.js')
    const sw = fs.readFileSync(swPath, 'utf8')
    expect(sw).toContain("'/api/places'")
    expect(sw).toContain("'/api/washrooms'")
    expect(sw).toContain("'/api/schemes'")
    expect(sw).toContain('SKIP_WAITING')
    expect(sw).toContain('/index.html')
    expect(sw).toContain('caches.delete')
  })
})
