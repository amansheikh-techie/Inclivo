import { useSyncExternalStore } from 'react'
import type { TFunction } from 'i18next'
import placesMock from '../mocks/places.json'
import washroomsMock from '../mocks/washrooms.json'
import schemesMock from '../mocks/schemes.json'
import { supabase } from './supabase'
import i18n from '../i18n'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const SLOW_REQUEST_THRESHOLD_MS = 3000
const RETRY_DELAYS_MS = [1000, 2000, 4000, 8000, 10000] as const

export interface BackendStatus {
  isWakingUp: boolean
  coldStartError: boolean
}

let demoMode = false
const demoListeners = new Set<() => void>()

let nextRequestId = 1
const wakingRequestIds = new Set<number>()
let backendStatus: BackendStatus = { isWakingUp: false, coldStartError: false }
const statusListeners = new Set<() => void>()
let lastRetryAction: (() => Promise<unknown>) | null = null
let hasPrewarmed = false

function setDemoMode(next: boolean) {
  if (demoMode === next) return
  demoMode = next
  demoListeners.forEach((listener) => listener())
}

function updateBackendStatus(next: Partial<BackendStatus>) {
  const isWakingUp = next.isWakingUp ?? backendStatus.isWakingUp
  const coldStartError = next.coldStartError ?? backendStatus.coldStartError
  if (
    backendStatus.isWakingUp === isWakingUp &&
    backendStatus.coldStartError === coldStartError
  ) {
    return
  }
  backendStatus = { isWakingUp, coldStartError }
  statusListeners.forEach((listener) => listener())
}

export function useDemoData(): boolean {
  return useSyncExternalStore(
    (listener) => {
      demoListeners.add(listener)
      return () => demoListeners.delete(listener)
    },
    () => demoMode,
    () => false
  )
}

export function useBackendStatus(): BackendStatus {
  return useSyncExternalStore(
    (listener) => {
      statusListeners.add(listener)
      return () => statusListeners.delete(listener)
    },
    () => backendStatus,
    () => backendStatus
  )
}

export async function retryLastRequest(): Promise<void> {
  updateBackendStatus({ coldStartError: false })
  if (lastRetryAction) {
    try {
      await lastRetryAction()
    } catch {
      // Status is already updated inside fetchApi on failure
    }
  }
}

export function prewarmBackend(): void {
  if (hasPrewarmed || typeof fetch === 'undefined') return
  hasPrewarmed = true
  void fetch(`${API_BASE}/health`, { method: 'GET' }).catch(() => {
    // Ignore errors so background pre-warm never surfaces an error banner
  })
}

export function resetApiState(): void {
  wakingRequestIds.clear()
  lastRetryAction = null
  hasPrewarmed = false
  setDemoMode(false)
  updateBackendStatus({ isWakingUp: false, coldStartError: false })
}

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR'
  | 'UNKNOWN_ERROR'

const STATUS_ERROR_CODES: Record<number, ApiErrorCode> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMITED',
  503: 'SERVICE_UNAVAILABLE',
}

export class ApiError extends Error {
  status: number
  code: ApiErrorCode

  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function isRetryableError(err: unknown): boolean {
  if (err instanceof ApiError) {
    return err.status >= 500 || err.status === 408
  }
  return true
}

function toKnownErrorCode(rawCode: unknown, status: number): ApiErrorCode {
  if (typeof rawCode === 'string' && rawCode in STATUS_ERROR_CODES_SET) {
    return rawCode as ApiErrorCode
  }
  if (rawCode === 'INTERNAL_ERROR' || status >= 500) {
    return 'INTERNAL_ERROR'
  }
  return STATUS_ERROR_CODES[status] ?? 'UNKNOWN_ERROR'
}

const STATUS_ERROR_CODES_SET: Record<string, true> = {
  BAD_REQUEST: true,
  VALIDATION_ERROR: true,
  UNAUTHORIZED: true,
  FORBIDDEN: true,
  NOT_FOUND: true,
  CONFLICT: true,
  PAYLOAD_TOO_LARGE: true,
  RATE_LIMITED: true,
  SERVICE_UNAVAILABLE: true,
  INTERNAL_ERROR: true,
}

async function parseApiError(res: Response): Promise<ApiError> {
  let code = STATUS_ERROR_CODES[res.status] ?? (res.status >= 500 ? 'INTERNAL_ERROR' : 'UNKNOWN_ERROR')
  let message = `API error ${res.status}: ${res.statusText}`
  try {
    const body = (await res.json()) as {
      error?: { code?: unknown; message?: unknown } | string
    }
    if (body?.error && typeof body.error === 'object') {
      code = toKnownErrorCode(body.error.code, res.status)
      if (typeof body.error.message === 'string' && body.error.message.trim()) {
        message = body.error.message
      }
    }
  } catch {
    // Non-JSON error body; keep status-mapped code
  }
  return new ApiError(res.status, code, message)
}

export function getApiErrorMessage(err: unknown, t: TFunction): string {
  if (err instanceof ApiError) {
    return t(`errors.${err.code}`, t('errors.UNKNOWN_ERROR'))
  }
  return t('errors.UNKNOWN_ERROR')
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function getAuthHeader(): Promise<Record<string, string>> {
  if (!supabase) return {}
  try {
    const { data } = await supabase.auth.getSession()
    if (data.session?.access_token) {
      return { Authorization: `Bearer ${data.session.access_token}` }
    }
  } catch {
    // Ignore when auth not configured
  }
  return {}
}

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
  fallbackData?: T
): Promise<T> {
  const authHeaders = await getAuthHeader()
  const headers = {
    ...authHeaders,
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  const requestId = nextRequestId++
  updateBackendStatus({ coldStartError: false })

  const slowTimer = setTimeout(() => {
    wakingRequestIds.add(requestId)
    updateBackendStatus({ isWakingUp: wakingRequestIds.size > 0 })
  }, SLOW_REQUEST_THRESHOLD_MS)

  try {
    let lastError: unknown
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
      try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
          ...options,
          headers,
        })
        if (!res.ok) {
          throw await parseApiError(res)
        }
        setDemoMode(false)
        lastRetryAction = null
        updateBackendStatus({ coldStartError: false })
        return await res.json()
      } catch (err) {
        lastError = err
        if (!isRetryableError(err) || attempt === RETRY_DELAYS_MS.length) {
          break
        }
        await wait(RETRY_DELAYS_MS[attempt])
      }
    }

    if (isRetryableError(lastError)) {
      lastRetryAction = () => fetchApi(endpoint, options, fallbackData)
      updateBackendStatus({ coldStartError: true })
      if (fallbackData !== undefined) {
        setDemoMode(true)
        return fallbackData
      }
    }

    throw lastError
  } finally {
    clearTimeout(slowTimer)
    wakingRequestIds.delete(requestId)
    updateBackendStatus({ isWakingUp: wakingRequestIds.size > 0 })
  }
}

export interface Place {
  id: string
  name: string
  category: string | null
  lat: number
  lng: number
  accessibility_score: number
  score_breakdown: string[]
  has_ramp: boolean
  has_elevator: boolean
  accessible_parking: boolean
  wheelchair_friendly: boolean
  quiet: boolean
  rating: number | null
  address: string | null
  distance_km: number | null
  verified_count?: number
  last_verified_at?: string | null
  source?: string | null
}

export interface PlaceVerifyResult {
  place_id: string
  verified_count: number
  last_verified_at: string
}

export type WrongDataReason =
  | 'missing_ramp'
  | 'no_elevator'
  | 'no_accessible_parking'
  | 'inaccurate_score'
  | 'closed_or_moved'
  | 'other'

export interface WrongDataReportResult {
  id: string
  place_id?: string
  washroom_id?: string
  reason: WrongDataReason
  note: string | null
  created_at: string | null
}

export interface Washroom {
  id: string
  name: string
  lat: number
  lng: number
  cleanliness_rating: number | null
  verified: boolean
  last_verified: string | null
  address: string | null
  distance_km: number | null
  verified_count?: number
  last_verified_at?: string | null
  source?: string | null
}

export interface WashroomVerifyResult {
  washroom_id: string
  verified_count: number
  last_verified_at: string
  verified?: boolean
}

export interface Scheme {
  id: string
  name: string
  display_name: string
  disability_type: string | null
  state: string | null
  eligibility: string | null
  benefits: string | null
  apply_url: string | null
  name_hi: string | null
  name_te: string | null
  name_ta: string | null
}

export interface MatchedScheme {
  scheme: Scheme
  reason: string
}

export interface ReportItem {
  id: string
  issue_type: string
  description: string | null
  lat: number | null
  lng: number | null
  photo_url: string | null
  status: 'open' | 'resolved'
  upvotes: number
  created_at: string | null
}

export type PassportNeed = 'vision' | 'hearing' | 'mobility' | 'cognitive'
export type PassportTextSize = 'normal' | 'large' | 'xlarge'
export type PassportLanguage = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'mr' | 'bn'

export interface PassportData {
  user_id?: string
  text_size: PassportTextSize
  high_contrast: boolean
  dyslexia_font: boolean
  language: PassportLanguage
  needs: PassportNeed[]
  captions_default: boolean
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  updated_at?: string | null
}

export interface EmergencyContact {
  id: string
  user_id: string
  name: string
  phone: string
}

export interface EmergencyCardData {
  user_id?: string
  display_name: string
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  notes: string | null
  updated_at?: string | null
}

const normalizedPlacesFallback: Place[] = placesMock.map((p) => {
  const breakdown: string[] = []
  if (p.ramp) breakdown.push('Ramp (+30)')
  if (p.elevator) breakdown.push('Elevator (+25)')
  if (p.accessible_parking) breakdown.push('Accessible parking (+20)')
  if (p.wheelchair_friendly) breakdown.push('Wheelchair friendly (+25)')
  return {
    id: p.id,
    name: p.name,
    category: p.category ?? null,
    lat: p.lat,
    lng: p.lng,
    accessibility_score: p.score,
    score_breakdown: breakdown,
    has_ramp: p.ramp,
    has_elevator: p.elevator,
    accessible_parking: p.accessible_parking,
    wheelchair_friendly: p.wheelchair_friendly,
    quiet: p.quiet,
    rating: null,
    address: p.address ?? null,
    distance_km: null,
    verified_count: 0,
    last_verified_at: null,
    source: null,
  }
})

const normalizedWashroomsFallback: Washroom[] = washroomsMock.map((w) => ({
  id: w.id,
  name: w.name,
  lat: w.lat,
  lng: w.lng,
  cleanliness_rating: w.rating ?? null,
  verified: w.verified,
  last_verified: w.last_verified ?? null,
  address: w.address ?? null,
  distance_km: null,
  verified_count: 0,
  last_verified_at: null,
  source: null,
}))

const normalizedSchemesFallback: Scheme[] = schemesMock.map((s) => ({
  id: s.id,
  name: s.name,
  display_name: s.name,
  disability_type: s.disability_type ?? null,
  state: s.state ?? null,
  eligibility: s.eligibility ?? null,
  benefits: s.benefits ?? null,
  apply_url: s.apply_url ?? null,
  name_hi: null,
  name_te: null,
  name_ta: null,
}))

export const api = {
  getPlaces: (params?: { lat?: number; lng?: number; radius_km?: number }) => {
    const qs = params
      ? '?' + new URLSearchParams(
          Object.fromEntries(
            Object.entries(params)
              .filter(([, v]) => v != null)
              .map(([k, v]) => [k, String(v)])
          )
        ).toString()
      : ''
    return fetchApi<Place[]>(`/api/places${qs}`, {}, normalizedPlacesFallback)
  },

  verifyPlace: (id: string) =>
    fetchApi<PlaceVerifyResult>(`/api/places/${id}/verify`, { method: 'POST' }),

  reportWrongPlaceData: (id: string, payload: { reason: WrongDataReason; note?: string }) =>
    fetchApi<WrongDataReportResult>(`/api/places/${id}/report-wrong-data`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getWashrooms: (params?: { lat?: number; lng?: number; radius_km?: number }) => {
    const qs = params
      ? '?' + new URLSearchParams(
          Object.fromEntries(
            Object.entries(params)
              .filter(([, v]) => v != null)
              .map(([k, v]) => [k, String(v)])
          )
        ).toString()
      : ''
    return fetchApi<Washroom[]>(`/api/washrooms${qs}`, {}, normalizedWashroomsFallback)
  },

  verifyWashroom: (id: string) =>
    fetchApi<WashroomVerifyResult>(`/api/washrooms/${id}/verify`, { method: 'POST' }),

  reportWrongWashroomData: (id: string, payload: { reason: WrongDataReason; note?: string }) =>
    fetchApi<WrongDataReportResult>(`/api/washrooms/${id}/report-wrong-data`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSchemes: (params?: { q?: string; type?: string; state?: string; lang?: string }) => {
    const qs = params
      ? '?' + new URLSearchParams(
          Object.fromEntries(
            Object.entries(params)
              .filter(([, v]) => v != null)
              .map(([k, v]) => [k, String(v)])
          )
        ).toString()
      : ''
    return fetchApi<Scheme[]>(`/api/schemes${qs}`, {}, normalizedSchemesFallback)
  },

  matchSchemes: (profile: {
    disability_type: string
    age?: number
    state?: string
    income_range?: string
    lang?: string
  }) =>
    fetchApi<MatchedScheme[]>(
      '/api/schemes/match',
      { method: 'POST', body: JSON.stringify(profile) },
      normalizedSchemesFallback
        .filter((s) => {
          const typeFilter = profile.disability_type?.trim().toLowerCase()
          if (typeFilter) {
            const rowType = (s.disability_type ?? '').trim().toLowerCase()
            if (rowType !== typeFilter && rowType !== 'all') return false
          }
          const stateFilter = profile.state?.trim().toLowerCase()
          if (stateFilter) {
            const rowState = (s.state ?? '').trim().toLowerCase()
            if (rowState !== stateFilter && rowState !== 'india' && rowState !== 'all india') {
              return false
            }
          }
          return true
        })
        .map((s) => ({ scheme: s, reason: 'Matches your profile' }))
    ),

  chatAssistant: (message: string, lang = 'en') =>
    fetchApi<{ reply: string }>(
      '/api/assistant/chat',
      { method: 'POST', body: JSON.stringify({ message, lang }) },
      { reply: `Assistant received: "${message}". All Inclivo accessibility features are ready to assist you.` }
    ),

  describeImage: (file: File, lang = i18n.language || 'en') => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('lang', lang)
    return fetchApi<{ description: string }>(
      '/api/assistant/describe-image',
      { method: 'POST', body: formData },
      { description: 'An accessible indoor path with dual-level handrails, bright even lighting, and clear tactile paving on the floor.' }
    )
  },

  ocrImage: (file: File, lang = i18n.language || 'en') => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('lang', lang)
    return fetchApi<{ text: string; summary: string }>(
      '/api/assistant/ocr',
      { method: 'POST', body: formData },
      { text: 'Accessible Entrance: Gate 2. Elevator accessible 50m ahead on the left.', summary: '' }
    )
  },

  simplifyText: (text: string, lang = 'en') =>
    fetchApi<{ simplified: string }>('/api/simplify', {
      method: 'POST',
      body: JSON.stringify({ text: text.slice(0, 2000), lang }),
    }),

  getReports: () =>
    fetchApi<ReportItem[]>('/api/reports', {}, [
      { id: 'r1', issue_type: 'Broken Ramp', description: 'Steep curb with damaged asphalt near the bus shelter.', lat: 17.385, lng: 78.486, photo_url: null, status: 'open', upvotes: 14, created_at: '2026-11-10' },
      { id: 'r2', issue_type: 'Auditory Signal Malfunction', description: 'Pedestrian beeper silent at road crossing.', lat: 17.433, lng: 78.388, photo_url: null, status: 'resolved', upvotes: 27, created_at: '2026-11-05' },
    ]),

  createReport: (data: FormData) =>
    fetchApi<ReportItem>('/api/reports', { method: 'POST', body: data }),

  upvoteReport: (id: string) =>
    fetchApi<ReportItem>(`/api/reports/${id}/upvote`, { method: 'POST' }),

  getPassport: () =>
    fetchApi<PassportData>('/api/passport', {}, {
      text_size: 'normal',
      high_contrast: false,
      dyslexia_font: false,
      language: 'en',
      needs: [],
      captions_default: false,
      emergency_contact_name: null,
      emergency_contact_phone: null,
    }),

  savePassport: (data: PassportData) =>
    fetchApi<PassportData>('/api/passport', {
      method: 'PUT',
      body: JSON.stringify({
        text_size: data.text_size,
        high_contrast: data.high_contrast,
        dyslexia_font: data.dyslexia_font,
        language: data.language,
        needs: data.needs,
        captions_default: data.captions_default,
        emergency_contact_name: data.emergency_contact_name?.trim() || null,
        emergency_contact_phone: data.emergency_contact_phone?.trim() || null,
      }),
    }),

  deletePassport: () =>
    fetchApi<{ deleted: boolean; user_id: string }>('/api/passport', { method: 'DELETE' }),

  getEmergencyCard: () =>
    fetchApi<EmergencyCardData>('/api/emergency-card', {}, {
      display_name: '',
      emergency_contact_name: null,
      emergency_contact_phone: null,
      notes: null,
    }),

  saveEmergencyCard: (data: EmergencyCardData) =>
    fetchApi<EmergencyCardData>('/api/emergency-card', {
      method: 'PUT',
      body: JSON.stringify({
        display_name: data.display_name.trim(),
        emergency_contact_name: data.emergency_contact_name?.trim() || null,
        emergency_contact_phone: data.emergency_contact_phone?.trim() || null,
        notes: data.notes?.trim() || null,
      }),
    }),

  deleteEmergencyCard: () =>
    fetchApi<{ deleted: boolean; user_id: string }>('/api/emergency-card', { method: 'DELETE' }),

  getContacts: () =>
    fetchApi<EmergencyContact[]>('/api/contacts', {}),

  addContact: (contact: { name: string; phone: string }) =>
    fetchApi<EmergencyContact>('/api/contacts', { method: 'POST', body: JSON.stringify(contact) }),

  deleteContact: (id: string) =>
    fetchApi<{ deleted: boolean; id: string }>(`/api/contacts/${id}`, { method: 'DELETE' }),

  triggerSOS: (location: { lat: number; lng: number }) =>
    fetchApi<{ event_id: string; maps_url: string; contacts: EmergencyContact[] }>(
      '/api/sos',
      { method: 'POST', body: JSON.stringify(location) },
      { event_id: '', maps_url: `https://maps.google.com/?q=${location.lat},${location.lng}`, contacts: [] }
    ),
}
