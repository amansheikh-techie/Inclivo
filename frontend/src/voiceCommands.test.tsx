import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './i18n'
import en from './i18n/en.json'
import hi from './i18n/hi.json'
import ta from './i18n/ta.json'
import te from './i18n/te.json'
import { VoiceNavButton } from './components/VoiceNavButton'
import { matchSosConfirmation, matchVoiceCommand } from './lib/voiceCommands'

interface MockRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: unknown) => void) | null
  onerror: ((event?: unknown) => void) | null
  onend: (() => void) | null
  start: ReturnType<typeof vi.fn>
  stop: ReturnType<typeof vi.fn>
  abort: ReturnType<typeof vi.fn>
  emitFinal: (text: string) => void
  emitError: (code: string) => void
}

let lastRecognition: MockRecognitionInstance | null = null

class MockSpeechRecognition {
  constructor() {
    const instance: MockRecognitionInstance = {
      continuous: false,
      interimResults: false,
      lang: 'en-IN',
      onresult: null,
      onerror: null,
      onend: null,
      start: vi.fn(),
      stop: vi.fn(),
      abort: vi.fn(),
      emitFinal: (text: string) => {
        instance.onresult?.({
          resultIndex: 0,
          results: [{ isFinal: true, 0: { transcript: text } }],
        })
      },
      emitError: (code: string) => {
        instance.onerror?.({ error: code })
      },
    }
    lastRecognition = instance
    return instance
  }
}

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="current-path">{location.pathname}</div>
}

describe('Voice command matching (P3-6)', () => {
  it('matches all navigation commands in English', () => {
    expect(matchVoiceCommand('open places', 'en')?.route).toBe('/places')
    expect(matchVoiceCommand('open washrooms', 'en')?.route).toBe('/washrooms')
    expect(matchVoiceCommand('open assistant', 'en')?.route).toBe('/assistant')
    expect(matchVoiceCommand('start captions', 'en')?.route).toBe('/captions')
    expect(matchVoiceCommand('open schemes', 'en')?.route).toBe('/schemes')
    expect(matchVoiceCommand('help', 'en')?.id).toBe('help')
    expect(matchVoiceCommand('random unrelated words', 'en')).toBeNull()
  })

  it('matches all commands in Hindi, Telugu, and Tamil', () => {
    expect(matchVoiceCommand('स्थान खोलें', 'hi')?.route).toBe('/places')
    expect(matchVoiceCommand('शौचालय खोलें', 'hi')?.route).toBe('/washrooms')
    expect(matchVoiceCommand('सहायक खोलें', 'hi')?.route).toBe('/assistant')
    expect(matchVoiceCommand('कैप्शन शुरू करें', 'hi')?.route).toBe('/captions')
    expect(matchVoiceCommand('योजनाएं खोलें', 'hi')?.route).toBe('/schemes')
    expect(matchVoiceCommand('मदद', 'hi')?.id).toBe('help')

    expect(matchVoiceCommand('ప్రదేశాలు తెరువు', 'te')?.route).toBe('/places')
    expect(matchVoiceCommand('వాష్‌రూమ్‌లు తెరువు', 'te')?.route).toBe('/washrooms')
    expect(matchVoiceCommand('సహాయకుడిని తెరువు', 'te')?.route).toBe('/assistant')
    expect(matchVoiceCommand('క్యాప్షన్లు ప్రారంభించు', 'te')?.route).toBe('/captions')
    expect(matchVoiceCommand('పథకాలు తెరువు', 'te')?.route).toBe('/schemes')
    expect(matchVoiceCommand('సహాయం', 'te')?.id).toBe('help')

    expect(matchVoiceCommand('இடங்களைத் திற', 'ta')?.route).toBe('/places')
    expect(matchVoiceCommand('கழிப்பறைகளைத் திற', 'ta')?.route).toBe('/washrooms')
    expect(matchVoiceCommand('உதவியாளரைத் திற', 'ta')?.route).toBe('/assistant')
    expect(matchVoiceCommand('துணைத்தலைப்புகளைத் தொடங்கு', 'ta')?.route).toBe('/captions')
    expect(matchVoiceCommand('திட்டங்களைத் திற', 'ta')?.route).toBe('/schemes')
    expect(matchVoiceCommand('உதவி', 'ta')?.id).toBe('help')
  })

  it('always requires confirmation for SOS across languages', () => {
    for (const [phrase, lang] of [
      ['SOS help', 'en'],
      ['emergency', 'en'],
      ['आपातकाल', 'hi'],
      ['అత్యవసరం', 'te'],
      ['அவசரம்', 'ta'],
    ] as const) {
      const matched = matchVoiceCommand(phrase, lang)
      expect(matched?.id).toBe('sos')
      expect(matched?.requiresConfirmation).toBe(true)
      expect(matched?.route).toBeNull()
    }
    expect(matchSosConfirmation('confirm SOS', 'en')).toBe('confirm')
    expect(matchSosConfirmation('cancel', 'en')).toBe('cancel')
  })

  it('provides voice_nav translations across en, hi, te, and ta', () => {
    const keys = Object.keys(en.voice_nav)
    for (const pack of [hi, te, ta]) {
      const section = pack.voice_nav as Record<string, string>
      for (const key of keys) {
        expect(typeof section[key]).toBe('string')
        expect(section[key].trim().length).toBeGreaterThan(0)
      }
    }
  })
})

describe('VoiceNavButton behavior (P3-6 & P3-7)', () => {
  beforeEach(async () => {
    lastRecognition = null
    ;(window.speechSynthesis.speak as ReturnType<typeof vi.fn>).mockClear()
    ;(window.speechSynthesis.cancel as ReturnType<typeof vi.fn>).mockClear()
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).SpeechRecognition
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    vi.restoreAllMocks()
  })

  it('hides the mic button when Web Speech API is unsupported', () => {
    delete (window as unknown as Record<string, unknown>).SpeechRecognition
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition

    render(
      <MemoryRouter>
        <VoiceNavButton />
      </MemoryRouter>
    )

    expect(screen.queryByRole('button', { name: en.voice_nav.start_label })).not.toBeInTheDocument()
  })

  it('supports Alt+V shortcut, speaks feedback, navigates commands, shows help buttons, and guards SOS', () => {
    ;(window as unknown as Record<string, unknown>).SpeechRecognition = MockSpeechRecognition

    render(
      <MemoryRouter initialEntries={['/']}>
        <VoiceNavButton />
        <LocationProbe />
        <Routes>
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByRole('button', { name: en.voice_nav.start_label })).toBeInTheDocument()
    const speakMock = window.speechSynthesis.speak as ReturnType<typeof vi.fn>

    // Alt+V activates listening
    act(() => {
      fireEvent.keyDown(window, { key: 'v', altKey: true })
    })
    expect(lastRecognition?.start).toHaveBeenCalledTimes(1)

    // English navigation commands open right pages, show recognized text, and speak confirmation
    for (const [spoken, expectedRoute, expectedSpeech] of [
      ['open places', '/places', en.voice_nav.opening_places],
      ['open washrooms', '/washrooms', en.voice_nav.opening_washrooms],
      ['open assistant', '/assistant', en.voice_nav.opening_assistant],
      ['start captions', '/captions', en.voice_nav.opening_captions],
      ['open schemes', '/schemes', en.voice_nav.opening_schemes],
    ] as const) {
      speakMock.mockClear()
      act(() => {
        lastRecognition?.emitFinal(spoken)
      })
      expect(screen.getByTestId('current-path')).toHaveTextContent(expectedRoute)
      expect(screen.getByRole('status')).toHaveTextContent(spoken)
      expect(speakMock).toHaveBeenCalledTimes(1)
      expect(speakMock.mock.calls[0][0].text).toBe(expectedSpeech)
      expect(speakMock.mock.calls[0][0].lang).toBe('en-IN')
    }

    // Help shows clickable fallback buttons without changing route
    speakMock.mockClear()
    act(() => {
      lastRecognition?.emitFinal('help')
    })
    expect(screen.getByTestId('current-path')).toHaveTextContent('/schemes')
    expect(screen.getByRole('button', { name: en.voice_nav.cmd_washrooms })).toBeInTheDocument()
    expect(speakMock.mock.calls[0][0].text).toBe(en.voice_nav.help_title)

    // Unknown command shows polite message, speaks it, and offers fallback buttons
    speakMock.mockClear()
    act(() => {
      lastRecognition?.emitFinal('blorb florb')
    })
    expect(screen.getByRole('status')).toHaveTextContent(en.voice_nav.not_recognized)
    expect(speakMock.mock.calls[0][0].text).toBe(en.voice_nav.not_recognized)
    expect(screen.getByRole('button', { name: en.voice_nav.cmd_places })).toBeInTheDocument()

    // SOS never dispatches automatically; asks for confirmation via alert and speaks prompt
    speakMock.mockClear()
    act(() => {
      lastRecognition?.emitFinal('emergency SOS')
    })
    expect(screen.getByRole('alert')).toHaveTextContent(en.voice_nav.sos_confirm_prompt)
    expect(speakMock.mock.calls[0][0].text).toBe(en.voice_nav.sos_confirm_prompt)
    expect(screen.getByTestId('current-path')).toHaveTextContent('/schemes')
  })

  it('shows polite messages on denied mic or speech errors and keeps button navigation working', () => {
    ;(window as unknown as Record<string, unknown>).SpeechRecognition = MockSpeechRecognition

    render(
      <MemoryRouter initialEntries={['/']}>
        <VoiceNavButton />
        <LocationProbe />
        <Routes>
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>
    )

    const speakMock = window.speechSynthesis.speak as ReturnType<typeof vi.fn>

    // Denied microphone shows alert, speaks polite message, and offers clickable buttons
    act(() => {
      lastRecognition?.emitError('not-allowed')
    })
    expect(screen.getByRole('alert')).toHaveTextContent(en.voice_nav.mic_denied)
    expect(speakMock.mock.calls[0][0].text).toBe(en.voice_nav.mic_denied)
    expect(screen.getByRole('button', { name: en.voice_nav.cmd_places })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: en.voice_nav.cmd_washrooms })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: en.voice_nav.cmd_assistant })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: en.voice_nav.cmd_captions })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: en.voice_nav.cmd_schemes })).toBeInTheDocument()

    // Clicking a fallback button navigates cleanly even with mic denied
    fireEvent.click(screen.getByRole('button', { name: en.voice_nav.cmd_washrooms }))
    expect(screen.getByTestId('current-path')).toHaveTextContent('/washrooms')

    // No speech and missing mic produce polite error messages
    speakMock.mockClear()
    act(() => {
      lastRecognition?.emitError('no-speech')
    })
    expect(screen.getByRole('alert')).toHaveTextContent(en.voice_nav.no_speech)
    expect(speakMock.mock.calls[0][0].text).toBe(en.voice_nav.no_speech)

    speakMock.mockClear()
    act(() => {
      lastRecognition?.emitError('audio-capture')
    })
    expect(screen.getByRole('alert')).toHaveTextContent(en.voice_nav.mic_unavailable)
    expect(speakMock.mock.calls[0][0].text).toBe(en.voice_nav.mic_unavailable)
  })
})
