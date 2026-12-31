import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import './i18n'
import en from './i18n/en.json'
import { CaptionBox } from './components/CaptionBox'
import { TopBar } from './components/TopBar'
import { VoiceButton } from './components/VoiceButton'
import { Schemes } from './pages/Schemes'

describe('Accessibility baseline fixes (P1-6)', () => {
  it('uses visible label as accessible name on VoiceButton when label is present', () => {
    render(
      <VoiceButton
        isListening={false}
        onClick={vi.fn()}
        label={en.assistant.speak_button}
        ariaLabel={en.assistant_ui.speak_aria}
      />
    )

    const btn = screen.getByRole('button', { name: en.assistant.speak_button })
    expect(btn).toBeInTheDocument()
    expect(btn).not.toHaveAttribute('aria-label', en.assistant_ui.speak_aria)
  })

  it('keeps TopBar language selector labeled via i18n without suppressing focus outline', () => {
    render(
      <MemoryRouter>
        <TopBar onOpenSensory={vi.fn()} isSensoryOpen={false} activeModeCount={0} />
      </MemoryRouter>
    )

    const langSelect = screen.getByLabelText(en.passport_ui.language_label)
    expect(langSelect).toBeInTheDocument()
    expect(langSelect.className).not.toContain('outline-none')
    expect(screen.getByRole('link', { name: en.brand })).toBeInTheDocument()
  })

  it('renders a single unique region landmark for live captions', () => {
    render(
      <CaptionBox
        transcript=""
        interimTranscript=""
        isListening={false}
        isSupported={true}
        onToggle={vi.fn()}
        onClear={vi.fn()}
      />
    )

    const regions = screen.getAllByRole('region', { name: en.captions_ui.region_label })
    expect(regions).toHaveLength(1)
  })

  it('gives Schemes search and filter form controls explicit id and name attributes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200 })
    )
    render(
      <MemoryRouter>
        <Schemes />
      </MemoryRouter>
    )

    const search = screen.getByRole('searchbox', { name: en.schemes.search_placeholder })
    const disability = screen.getByRole('combobox', { name: en.schemes.filter_disability })
    const state = screen.getByRole('combobox', { name: en.schemes.state })

    expect(search).toHaveAttribute('id', 'schemes-search')
    expect(search).toHaveAttribute('name', 'q')
    expect(disability).toHaveAttribute('id', 'schemes-disability-filter')
    expect(disability).toHaveAttribute('name', 'disability_type')
    expect(state).toHaveAttribute('id', 'schemes-state-filter')
    expect(state).toHaveAttribute('name', 'state')
  })
})
