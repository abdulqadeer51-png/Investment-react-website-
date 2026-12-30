import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { apiRequest } from '../lib/api'
import { DEFAULT_PLATFORM_SETTINGS, DEFAULT_PUBLIC_PACKAGES } from '../lib/format'

const PlatformContext = createContext(null)

export function PlatformProvider({ children }) {
  const [packages, setPackages] = useState(DEFAULT_PUBLIC_PACKAGES)
  const [settings, setSettings] = useState(DEFAULT_PLATFORM_SETTINGS)
  const [liveConnected, setLiveConnected] = useState(false)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [pkgRes, setRes] = await Promise.all([
        apiRequest('/public/packages', { auth: false }),
        apiRequest('/public/settings', { auth: false }),
      ])
      if (Array.isArray(pkgRes?.packages) && pkgRes.packages.length > 0) {
        setPackages(pkgRes.packages)
      }
      if (setRes?.settings && Object.keys(setRes.settings).length > 0) {
        setSettings((prev) => ({ ...prev, ...setRes.settings }))
      }
      setLiveConnected(true)
    } catch {
      // Keep default package catalog metadata when API/Supabase isn't yet configured (zero fake transactions)
      setLiveConnected(false)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/public/packages', { auth: false }),
      apiRequest('/public/settings', { auth: false }),
    ])
      .then(([pkgRes, setRes]) => {
        if (!active) return
        if (Array.isArray(pkgRes?.packages) && pkgRes.packages.length > 0) {
          setPackages(pkgRes.packages)
        }
        if (setRes?.settings && Object.keys(setRes.settings).length > 0) {
          setSettings((prev) => ({ ...prev, ...setRes.settings }))
        }
        setLiveConnected(true)
      })
      .catch(() => {
        if (active) setLiveConnected(false)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <PlatformContext.Provider value={{ packages, settings, liveConnected, loading, refresh }}>
      {children}
    </PlatformContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlatform() {
  const ctx = useContext(PlatformContext)
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider')
  return ctx
}
