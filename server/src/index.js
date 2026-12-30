import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import morgan from 'morgan'
import cron from 'node-cron'
import { env, isSupabaseConfigured } from './config/env.js'
import { supabaseAdmin } from './config/supabase.js'
import { todayUtcIso } from './lib/finance.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import adminRoutes from './routes/admin.js'
import publicRoutes from './routes/public.js'
import userRoutes from './routes/user.js'

const app = express()

// Security headers
app.use(helmet())

// CORS restricted to configured frontend origin(s)
const allowedOrigins = env.clientOrigin.split(',').map((s) => s.trim()).filter(Boolean)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
      return callback(new Error('Origin not allowed by CORS'))
    },
    credentials: true,
  }),
)

// Logging & safe JSON body limit
app.use(morgan('tiny'))
app.use(express.json({ limit: '512kb' }))

// Rate limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
})
const writeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
})

app.use('/api', apiLimiter)
app.use('/api/public/contact', writeLimiter)
app.use('/api/user/investments', writeLimiter)
app.use('/api/user/withdrawals', writeLimiter)

// Mount routes
app.use('/api/public', publicRoutes)
app.use('/api/user', userRoutes)
app.use('/api/admin', adminRoutes)

// Fallback & error handlers
app.use(notFoundHandler)
app.use(errorHandler)

// Optional automated daily profit distribution cron (strictly idempotent via DB UNIQUE constraint)
if (env.enableDailyProfitCron && isSupabaseConfigured && supabaseAdmin) {
  const hour = Math.max(0, Math.min(23, Number.isFinite(env.dailyProfitCronHourUtc) ? env.dailyProfitCronHourUtc : 19))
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
    console.warn('[Many Cow Farm API] Supabase env vars not configured yet. Copy server/.env.example to server/.env.')
  }
})
