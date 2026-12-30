import cron from 'node-cron'
import app from './app.js'
import { env, isSupabaseConfigured } from './config/env.js'
import { supabaseAdmin } from './config/supabase.js'
import { todayUtcIso } from './lib/finance.js'

// Only start HTTP listener & cron when running as a traditional Node server (NOT on Vercel serverless)
if (!process.env.VERCEL) {
  if (env.enableDailyProfitCron && isSupabaseConfigured && supabaseAdmin) {
    const hour = Math.max(
      0,
      Math.min(23, Number.isFinite(env.dailyProfitCronHourUtc) ? env.dailyProfitCronHourUtc : 19),
    )
    cron.schedule(`0 ${hour} * * *`, async () => {
      try {
        const date = todayUtcIso()
        const { data, error } = await supabaseAdmin.rpc('run_daily_profit_distribution', {
          p_profit_date: date,
          p_admin_id: null,
        })
        if (error) {
          console.error('[Daily Profit Cron] Failed:', error.message)
        } else {
          console.log('[Daily Profit Cron] Completed:', JSON.stringify(data))
        }
      } catch (err) {
        console.error('[Daily Profit Cron] Error:', err)
      }
    })
    console.log(`[Cron] Automated idempotent daily profit distribution enabled at ${hour}:00 UTC`)
  }

  app.listen(env.port, () => {
    console.log(`[Many Cow Farm API] Listening on http://localhost:${env.port}`)
    if (!isSupabaseConfigured) {
      console.warn(
        '[Many Cow Farm API] Supabase env vars not configured yet. Copy server/.env.example to server/.env.',
      )
    }
  })
}

export default app
