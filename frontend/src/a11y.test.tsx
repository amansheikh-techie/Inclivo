import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import './i18n'
import en from './i18n/en.json'
import { CaptionBox } from './components/CaptionBox'
import { TopBar } from './components/TopBar'
import { VoiceButton } from './components/VoiceButton'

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
})
