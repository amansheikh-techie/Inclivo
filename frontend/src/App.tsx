import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { BrowserRouter as Router, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BottomNav } from './components/BottomNav'
import { InstallAppButton } from './components/InstallAppButton'
import { OfflineBanner } from './components/OfflineBanner'
import { SensoryDrawer } from './components/SensoryDrawer'
import { Sidebar } from './components/Sidebar'
import { SOSButton } from './components/SOSButton'
import { SwUpdateBanner } from './components/SwUpdateBanner'
import { TopBar } from './components/TopBar'
import { ColdStartBanner } from './components/ui'
import { useSensoryMode, type SensoryMode } from './hooks/useSensoryMode'
import { api, prewarmBackend, type PassportData } from './lib/api'
import { loadLocalPassport, saveLocalPassport } from './lib/passportStorage'
import {
  applyPassportSettings,
  PASSPORT_CAPTIONS_AUTO_KEY,
} from './lib/passportSettings'
import { supabase } from './lib/supabase'
import { Home } from './pages/Home'

const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })))
const Assistant = lazy(() => import('./pages/Assistant').then((m) => ({ default: m.Assistant })))
const Captions = lazy(() => import('./pages/Captions').then((m) => ({ default: m.Captions })))
const EmergencyCard = lazy(() => import('./pages/EmergencyCard').then((m) => ({ default: m.EmergencyCard })))
const Passport = lazy(() => import('./pages/Passport').then((m) => ({ default: m.Passport })))
const Places = lazy(() => import('./pages/Places').then((m) => ({ default: m.Places })))
const Report = lazy(() => import('./pages/Report').then((m) => ({ default: m.Report })))
const Schemes = lazy(() => import('./pages/Schemes').then((m) => ({ default: m.Schemes })))
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })))
const Washrooms = lazy(() => import('./pages/Washrooms').then((m) => ({ default: m.Washrooms })))

function PassportStartupSync({
  setMode,
}: {
  setMode: (mode: SensoryMode, enabled: boolean) => void
}) {
  const { i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    const applyAndMaybeOpenCaptions = (data: PassportData) => {
      const resolved = applyPassportSettings(data, {
        setMode,
        changeLanguage: (lng) => i18n.changeLanguage(lng),
      })
      if (
        resolved.openCaptionsByDefault &&
        location.pathname === '/' &&
        !sessionStorage.getItem(PASSPORT_CAPTIONS_AUTO_KEY)
      ) {
        sessionStorage.setItem(PASSPORT_CAPTIONS_AUTO_KEY, '1')
        navigate('/captions', { replace: true })
      }
    }

    const local = loadLocalPassport()
    if (local) {
      applyAndMaybeOpenCaptions(local)
    }

    const client = supabase
    if (!client) {
      return () => {
        active = false
      }
    }

    const syncRemotePassport = () => {
      api
        .getPassport()
        .then((remote) => {
          if (!active || !remote.updated_at) return
          const saved = saveLocalPassport(remote)
          applyAndMaybeOpenCaptions(saved)
        })
        .catch(() => {
          // Keep local/guest preferences active if backend is unreachable
        })
    }

    client.auth
      .getSession()
      .then(({ data }) => {
        if (active && data.session?.access_token) {
          syncRemotePassport()
        }
      })
      .catch(() => {
        // Ignore session read failures on startup
      })

    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      if (active && event === 'SIGNED_IN' && session?.access_token) {
        syncRemotePassport()
      }
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
    // Intentionally run once on app startup and listen to login events.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n, setMode])

  return null
}

export default function App() {
  const { t } = useTranslation()
  const { activeModes, toggleMode, setMode, resetModes, isModeActive } = useSensoryMode()
  const [isSensoryOpen, setIsSensoryOpen] = useState(false)

  const openSensory = useCallback(() => setIsSensoryOpen(true), [])
  const closeSensory = useCallback(() => setIsSensoryOpen(false), [])

  useEffect(() => {
    prewarmBackend()
  }, [])

  return (
    <Router>
      <PassportStartupSync setMode={setMode} />
      <a
        href="#main-content"
        data-action-fill="true"
        onClick={() => document.getElementById('main-content')?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-[var(--action)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[var(--action-ink)] focus:shadow-lg"
      >
        {t('nav.skip_to_content')}
      </a>

      <div className="flex min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        <Sidebar
          onOpenSensory={openSensory}
          activeModeCount={activeModes.length}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            onOpenSensory={openSensory}
            isSensoryOpen={isSensoryOpen}
            activeModeCount={activeModes.length}
          />

          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-36 sm:px-6 lg:pb-24"
          >
            <ColdStartBanner />
            <OfflineBanner />
            <SwUpdateBanner />
            <InstallAppButton />
            <Suspense
              fallback={
                <div
                  role="status"
                  aria-live="polite"
                  className="py-12 text-center text-sm font-medium text-[var(--ink-muted)]"
                >
                  {t('states.loading')}
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/places" element={<Places />} />
                <Route path="/washrooms" element={<Washrooms />} />
                <Route path="/assistant" element={<Assistant />} />
                <Route path="/captions" element={<Captions />} />
                <Route path="/schemes" element={<Schemes />} />
                <Route path="/report" element={<Report />} />
                <Route path="/passport" element={<Passport />} />
                <Route path="/emergency-card" element={<EmergencyCard />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/about" element={<About />} />
              </Routes>
            </Suspense>
          </main>

          <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-6 pb-36 text-center text-sm text-[var(--ink-muted)] lg:pb-24">
            <p>{t('footer.copyright')}</p>
          </footer>
        </div>
      </div>

      <BottomNav onOpenSensory={openSensory} />
      <SOSButton />

      <SensoryDrawer
        open={isSensoryOpen}
        onClose={closeSensory}
        isModeActive={isModeActive}
        toggleMode={toggleMode}
        resetModes={resetModes}
      />
    </Router>
  )
}
