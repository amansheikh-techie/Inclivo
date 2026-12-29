import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './i18n'
import { TopBar } from './components/TopBar'
import { Assistant } from './pages/Assistant'
import { Captions } from './pages/Captions'
import { matchVoiceCommand } from './lib/voiceCommands'

interface MockRecognition {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: unknown) => void) | null
  onerror: ((event?: unknown) => void) | null
  onend: (() => void) | null
  start: ReturnType<typeof vi.fn>
  stop: ReturnType<typeof vi.fn>
  abort: ReturnType<typeof vi.fn>
  emitError: (code: string) => void
}

let activeRecognition: MockRecognition | null = null

class MockSpeechRecognition {
  constructor() {
    const instance: MockRecognition = {
      continuous: false,
      interimResults: false,
      lang: 'en-IN',
      onresult: null,
      onerror: null,
      onend: null,
      start: vi.fn(),
      stop: vi.fn(),
      abort: vi.fn(),
      emitError: (code: string) => {
        instance.onerror?.({ error: code })
      },
    }
    activeRecognition = instance
    return instance
  }
}

describe('Extended languages in selector, assistant, and captions (P4-3)', () => {
  beforeEach(async () => {
    localStorage.clear()
    activeRecognition = null
    ;(window as unknown as Record<string, unknown>).SpeechRecognition = MockSpeechRecognition
    ;(window.speechSynthesis.speak as ReturnType<typeof vi.fn>).mockClear()
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('lists all 7 languages in TopBar selector and switches cleanly', () => {
    render(
      <MemoryRouter>
        <TopBar onOpenSensory={vi.fn()} isSensoryOpen={false} activeModeCount={0} />
      </MemoryRouter>
    )

    const select = screen.getByLabelText('Preferred language') as HTMLSelectElement
    const values = Array.from(select.options).map((o) => o.value)
    expect(values).toEqual(['en', 'hi', 'te', 'ta', 'kn', 'mr', 'bn'])

    fireEvent.change(select, { target: { value: 'kn' } })
    expect(i18n.language).toBe('kn')
  })

  it('lists all 7 caption languages and shows a clear alert when a language is unsupported', () => {
    render(
      <MemoryRouter>
        <Captions />
      </MemoryRouter>
    )

    const select = screen.getByLabelText(/Speech language/i) as HTMLSelectElement
    const values = Array.from(select.options).map((o) => o.value)
    expect(values).toEqual(['en-IN', 'hi-IN', 'te-IN', 'ta-IN', 'kn-IN', 'mr-IN', 'bn-IN'])

    fireEvent.change(select, { target: { value: 'kn-IN' } })
    expect(activeRecognition?.lang).toBe('kn-IN')

    act(() => {
      activeRecognition?.emitError('language-not-supported')
    })

    expect(screen.getByRole('alert')).toHaveTextContent(/ಕನ್ನಡ \(Kannada\)/)
    expect(screen.getByRole('alert')).toHaveTextContent(/does not support/i)

    // Switching away clears the banner; switching back reminds the user immediately
    fireEvent.change(select, { target: { value: 'en-IN' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    fireEvent.change(select, { target: { value: 'kn-IN' } })
    expect(screen.getByRole('alert')).toHaveTextContent(/ಕನ್ನಡ \(Kannada\)/)
  })

  it('shows a clear alert on microphone denial in live captions', () => {
    render(
      <MemoryRouter>
        <Captions />
      </MemoryRouter>
    )

    act(() => {
      activeRecognition?.emitError('not-allowed')
    })
    expect(screen.getByRole('alert')).toHaveTextContent(/Microphone access was denied/i)
  })

  it('sends chosen new language (mr) to assistant chat API and speaks reply in mr-IN', async () => {
    await i18n.changeLanguage('mr')
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ reply: 'नमस्कार!' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    render(
      <MemoryRouter>
        <Assistant />
      </MemoryRouter>
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Hello' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled()
    })
    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(String(init?.body))).toEqual({ message: 'Hello', lang: 'mr' })

    const speakMock = window.speechSynthesis.speak as ReturnType<typeof vi.fn>
    await waitFor(() => {
      expect(speakMock).toHaveBeenCalled()
    })
    expect(speakMock.mock.calls[0][0].lang).toBe('mr-IN')
  })

  it('matches voice commands in Kannada, Marathi, and Bengali', () => {
    expect(matchVoiceCommand('ಶೌಚಾಲಯಗಳನ್ನು ತೆರೆಯಿರಿ', 'kn')?.route).toBe('/washrooms')
    expect(matchVoiceCommand('योजना उघडा', 'mr')?.route).toBe('/schemes')
    expect(matchVoiceCommand('স্থান খুলুন', 'bn')?.route).toBe('/places')
  })
})
