import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface AuthSessionState {
  isAuthenticated: boolean
  authLoading: boolean
}

export function useAuthSession(): AuthSessionState {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authLoading, setAuthLoading] = useState(() => Boolean(supabase))

  useEffect(() => {
    const client = supabase
    if (!client) {
      return
    }

    let active = true
    client.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setIsAuthenticated(Boolean(data.session?.access_token))
      })
      .catch(() => {
        if (!active) return
        setIsAuthenticated(false)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setIsAuthenticated(Boolean(session?.access_token))
      setAuthLoading(false)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  return { isAuthenticated, authLoading }
}
