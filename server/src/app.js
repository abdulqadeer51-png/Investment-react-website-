import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import morgan from 'morgan'
import { env, isSupabaseConfigured } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import adminRoutes from './routes/admin.js'
import publicRoutes from './routes/public.js'
import userRoutes from './routes/user.js'

const app = express()

// Trust Vercel / reverse proxy headers for accurate rate limiting & IP handling
app.set('trust proxy', 1)

// Security headers
app.use(helmet())

// CORS restricted to configured frontend origin(s) + current Vercel deployment origin if set
const allowedOrigins = env.clientOrigin
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

if (process.env.VERCEL_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_URL}`)
}
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true)
      }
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

// Friendly root & /api status endpoints (prevents misleading 404 on backend root URL)
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'many-cow-farm-api',
    message: 'Many Cow Farm API is running.',
    supabaseConfigured: isSupabaseConfigured,
    endpoints: {
      health: '/api/public/health',
      packages: '/api/public/packages',
      settings: '/api/public/settings',
    },
  })
})

app.get('/api', (_req, res) => {
  res.json({
    ok: true,
    service: 'many-cow-farm-api',
    supabaseConfigured: isSupabaseConfigured,
    health: '/api/public/health',
  })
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

export default app
