import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { apiRequest } from '../lib/api'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(Boolean(isSupabaseConfigured && supabase))
  const [authError, setAuthError] = useState(null)

  const loadProfile = useCallback(async (activeSession) => {
    if (!activeSession?.access_token) {
      setProfile(null)
      return null
    }
    try {
      const data = await apiRequest('/user/profile')
      setProfile(data.profile || null)
      setAuthError(null)
      return data.profile || null
    } catch (err) {
      setProfile(null)
      setAuthError(err.message)
      return null
    }
  }, [])

  useEffect(() => {
    let mounted = true
    if (!isSupabaseConfigured || !supabase) {
      return undefined
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      const currentSession = data?.session || null
      setSession(currentSession)
      if (currentSession) {
        await loadProfile(currentSession)
      }
      if (mounted) setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return
      setSession(newSession)
      if (newSession) {
        await loadProfile(newSession)
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(async (email, password) => {
    if (!supabase) {
      throw new Error(
        'Supabase authentication is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
      )
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    setSession(data.session)
    const loadedProfile = await loadProfile(data.session)
    return { session: data.session, profile: loadedProfile }
  }, [loadProfile])

  const signUp = useCallback(async ({ email, password, fullName, phone }) => {
    if (!supabase) {
      throw new Error(
        'Supabase authentication is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
      )
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
        },
      },
    })
    if (error) throw error
    if (data.session) {
      setSession(data.session)
      await loadProfile(data.session)
    }
    return data
  }, [loadProfile])

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setSession(null)
    setProfile(null)
    setAuthError(null)
  }, [])

  const updatePassword = useCallback(async (newPassword) => {
    if (!supabase) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw error
  }, [])

  const value = {
    session,
    user: session?.user || null,
    profile,
    isAuthenticated: Boolean(session?.user),
    isAdmin: profile?.role === 'admin',
    loading,
    authError,
    isSupabaseConfigured,
    signIn,
    signUp,
    signOut,
    updatePassword,
    refreshProfile: () => loadProfile(session),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
