import { createClient } from '@supabase/supabase-js'
import { env, isSupabaseConfigured } from './env.js'

/**
 * Service-role client strictly confined to the Express backend.
 * Used for verified atomic RPC calls and authoritative RBAC lookups.
 */
export const supabaseAdmin = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null

/**
 * Public anon client used strictly for JWT validation via getUser(token).
 */
export const supabaseAuth = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null

export function assertSupabaseConfigured(res) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    res.status(503).json({
      error: 'Database service not configured',
      code: 'SUPABASE_NOT_CONFIGURED',
      message:
        'Please configure SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in server/.env and run supabase/schema.sql + supabase/seed.sql.',
    })
    return false
  }
  return true
}
