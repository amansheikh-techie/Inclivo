import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import i18n from './i18n'
import bn from './i18n/bn.json'
import en from './i18n/en.json'
import hi from './i18n/hi.json'
import kn from './i18n/kn.json'
import mr from './i18n/mr.json'
import ta from './i18n/ta.json'
import te from './i18n/te.json'
import { OfflineBanner } from './components/OfflineBanner'
import { Home } from './pages/Home'

function setOnline(online: boolean) {
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    get: () => online,
  })
}

describe('Language switching and offline banner integration (P4-6)', () => {
  const packs = [
    { code: 'en', data: en },
    { code: 'hi', data: hi },
    { code: 'te', data: te },
    { code: 'ta', data: ta },
    { code: 'kn', data: kn },
    { code: 'mr', data: mr },
    { code: 'bn', data: bn },
  ] as const

  afterEach(async () => {
    setOnline(true)
    await i18n.changeLanguage('en')
  })

  it('renders translated UI text across all 7 languages when switching', async () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    )

    for (const { code, data } of packs) {
      await act(async () => {
        await i18n.changeLanguage(code)
      })
      expect(screen.getByText(data.tagline)).toBeInTheDocument()
      expect(screen.getByText(data.home.features_heading)).toBeInTheDocument()
    }
  })

  it('renders translated OfflineBanner across languages when network goes down', async () => {
    setOnline(false)
    render(
      <MemoryRouter>
        <OfflineBanner />
      </MemoryRouter>
    )

    for (const { code, data } of packs) {
      await act(async () => {
        await i18n.changeLanguage(code)
      })
      expect(screen.getByRole('status')).toHaveTextContent(data.offline.banner)
    }

    act(() => {
      setOnline(true)
      window.dispatchEvent(new Event('online'))
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
