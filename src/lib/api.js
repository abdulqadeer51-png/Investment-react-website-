import { supabase } from './supabase'

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function getAccessToken() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data?.session?.access_token || null
}

/**
 * Unified API request helper targeting the Express backend.
 * Financial mutations are NEVER executed directly against Supabase from the browser.
 */
export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {
    Accept: 'application/json',
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = await getAccessToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await response.json() : await response.text()

  if (!response.ok) {
    const message = (typeof data === 'object' && (data?.error || data?.message)) || `Request failed (${response.status})`
    const error = new Error(message)
    error.status = response.status
    error.code = typeof data === 'object' ? data?.code : undefined
    throw error
  }

  return data
}

export async function downloadCsv(path, filename) {
  const token = await getAccessToken()
  const headers = token ? { Authorization: `Bearer ${token}` } : {}
  const response = await fetch(`${API_BASE}${path}`, { headers })
  if (!response.ok) throw new Error('Unable to export CSV report.')
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
