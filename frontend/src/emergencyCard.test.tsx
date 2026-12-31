import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './i18n'
import en from './i18n/en.json'
import { EmergencyCard } from './pages/EmergencyCard'
import {
  EMERGENCY_CARD_STORAGE_KEY,
  loadLocalEmergencyCard,
  saveLocalEmergencyCard,
} from './lib/emergencyCardStorage'

function setOnline(online: boolean) {
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    get: () => online,
  })
}

describe('Emergency Info Card (P5-1)', () => {
  beforeEach(async () => {
    localStorage.clear()
    setOnline(true)
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    localStorage.clear()
    setOnline(true)
    vi.restoreAllMocks()
  })

  it('requires consent before saving, stores card locally, and renders big-text offline view without fetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    render(
      <MemoryRouter>
        <EmergencyCard />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(en.emergency_card.name_label), {
      target: { value: 'Kiran' },
    })
    fireEvent.change(screen.getByLabelText(en.emergency_card.contact_name_label), {
      target: { value: 'Asha' },
    })
    fireEvent.change(screen.getByLabelText(en.emergency_card.contact_phone_label), {
      target: { value: '+91 98765 43210' },
    })
    fireEvent.change(screen.getByLabelText(en.emergency_card.notes_label), {
      target: { value: 'Please speak slowly and show written text.' },
    })

    // Cannot save before checking consent box
    fireEvent.click(screen.getByRole('button', { name: en.emergency_card.save_btn }))
    expect(screen.getByRole('alert')).toHaveTextContent(en.emergency_card.validation_consent)
    expect(loadLocalEmergencyCard()).toBeNull()

    // Check consent and save
    fireEvent.click(screen.getByLabelText(en.emergency_card.consent_checkbox))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.emergency_card.save_btn }))
    })

    expect(localStorage.getItem(EMERGENCY_CARD_STORAGE_KEY)).toContain('Kiran')
    expect(screen.getByText('Kiran')).toBeInTheDocument()
    const telLink = screen.getByRole('link', { name: '+91 98765 43210' })
    expect(telLink).toHaveAttribute('href', 'tel:+919876543210')
    expect(screen.getByText('Please speak slowly and show written text.')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('opens cached card offline and deletes it from the device', async () => {
    saveLocalEmergencyCard({
      display_name: 'Meera',
      emergency_contact_name: 'Raju',
      emergency_contact_phone: '+919000012345',
      notes: 'Uses captions.',
    })
    setOnline(false)
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    render(
      <MemoryRouter>
        <EmergencyCard />
      </MemoryRouter>
    )

    expect(screen.getByText(en.emergency_card.offline_ready)).toBeInTheDocument()
    expect(screen.getByText('Meera')).toBeInTheDocument()
    expect(screen.getByText('Raju')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '+919000012345' })).toHaveAttribute(
      'href',
      'tel:+919000012345'
    )
    expect(screen.getByText('Uses captions.')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.emergency_card.delete_btn }))
    })

    expect(loadLocalEmergencyCard()).toBeNull()
    expect(screen.getByLabelText(en.emergency_card.name_label)).toBeInTheDocument()
  })
})
