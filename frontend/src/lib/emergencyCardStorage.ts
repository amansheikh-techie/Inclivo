import type { EmergencyCardData } from './api'

export const EMERGENCY_CARD_STORAGE_KEY = 'inclivo_emergency_card'

export const DEFAULT_EMERGENCY_CARD: EmergencyCardData = {
  display_name: '',
  emergency_contact_name: null,
  emergency_contact_phone: null,
  notes: null,
  updated_at: null,
}

export function loadLocalEmergencyCard(): EmergencyCardData | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(EMERGENCY_CARD_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<EmergencyCardData>
    if (!parsed || typeof parsed !== 'object') return null
    return {
      user_id: typeof parsed.user_id === 'string' ? parsed.user_id : undefined,
      display_name: typeof parsed.display_name === 'string' ? parsed.display_name : '',
      emergency_contact_name:
        typeof parsed.emergency_contact_name === 'string' && parsed.emergency_contact_name.trim()
          ? parsed.emergency_contact_name.trim()
          : null,
      emergency_contact_phone:
        typeof parsed.emergency_contact_phone === 'string' && parsed.emergency_contact_phone.trim()
          ? parsed.emergency_contact_phone.trim()
          : null,
      notes:
        typeof parsed.notes === 'string' && parsed.notes.trim()
          ? parsed.notes.trim()
          : null,
      updated_at:
        typeof parsed.updated_at === 'string' ? parsed.updated_at : new Date().toISOString(),
    }
  } catch {
    return null
  }
}

export function saveLocalEmergencyCard(data: EmergencyCardData): EmergencyCardData {
  const saved: EmergencyCardData = {
    user_id: data.user_id,
    display_name: data.display_name.trim(),
    emergency_contact_name: data.emergency_contact_name?.trim() || null,
    emergency_contact_phone: data.emergency_contact_phone?.trim() || null,
    notes: data.notes?.trim() || null,
    updated_at: data.updated_at ?? new Date().toISOString(),
  }
  try {
    localStorage.setItem(EMERGENCY_CARD_STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Ignore storage quota errors
  }
  return saved
}

export function clearLocalEmergencyCard(): void {
  try {
    localStorage.removeItem(EMERGENCY_CARD_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}
