import { assertSupabaseConfigured, supabaseAdmin, supabaseAuth } from '../config/supabase.js'

/**
 * Extracts and validates the Supabase Auth JWT from Authorization header,
 * then loads the authoritative user profile directly from PostgreSQL.
 */
export async function requireAuth(req, res, next) {
  try {
    if (!assertSupabaseConfigured(res)) return

    const header = req.headers.authorization || ''
    const match = header.match(/^Bearer\s+(.+)$/i)
    if (!match) {
      return res.status(401).json({ error: 'Authentication token required' })
    }

    const token = match[1].trim()
    const { data: userData, error: userErr } = await supabaseAuth.auth.getUser(token)

    if (userErr || !userData?.user) {
      return res.status(401).json({ error: 'Invalid or expired session token' })
    }

    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userData.user.id)
      .single()

    if (profileErr || !profile) {
      return res.status(403).json({ error: 'Investor profile record not found' })
    }

    if (!profile.is_active) {
      return res.status(403).json({ error: 'Account has been suspended. Please contact farm support.' })
    }

    req.authUser = userData.user
    req.profile = profile
    return next()
  } catch (err) {
    return next(err)
  }
}

/**
 * Strictly requires authoritative database role === 'admin'.
 */
export function requireAdmin(req, res, next) {
  if (!req.profile || req.profile.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator privileges required' })
  }
  return next()
}
