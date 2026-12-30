export function registerServiceWorker(
  onUpdateAvailable: (registration: ServiceWorkerRegistration) => void
): () => void {
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !import.meta.env.PROD
  ) {
    return () => {}
  }

  let active = true

  const notifyWaiting = (reg: ServiceWorkerRegistration) => {
    if (active && reg.waiting) {
      onUpdateAvailable(reg)
    }
  }

  const handleLoad = () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        if (!active) return
        notifyWaiting(reg)

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing
          if (!newWorker) return
          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              notifyWaiting(reg)
            }
          })
        })
      })
      .catch(() => {
        // Silently ignore registration errors so app remains usable
      })
  }

  if (document.readyState === 'complete') {
    handleLoad()
  } else {
    window.addEventListener('load', handleLoad, { once: true })
  }

  return () => {
    active = false
    window.removeEventListener('load', handleLoad)
  }
}

export function applyServiceWorkerUpdate(registration: ServiceWorkerRegistration): void {
  let reloaded = false
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return
      reloaded = true
      window.location.reload()
    })
  }
  registration.waiting?.postMessage({ type: 'SKIP_WAITING' })
}
