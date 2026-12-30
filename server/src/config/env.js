import 'dotenv/config'

export const env = {
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  supabaseUrl: (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim(),
  supabaseAnonKey: (
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim(),
  supabaseServiceRoleKey: (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim(),
  enableDailyProfitCron: process.env.ENABLE_DAILY_PROFIT_CRON === 'true',
  dailyProfitCronHourUtc: Number(process.env.DAILY_PROFIT_CRON_HOUR_UTC || 19),
}

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl &&
    env.supabaseAnonKey &&
    env.supabaseServiceRoleKey &&
    !env.supabaseUrl.includes('YOUR_PROJECT_REF'),
)
