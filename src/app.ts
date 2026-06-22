import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import logger from './utils/logger'
import authRoutes     from './routes/auth.route'
import userRoutes     from './routes/user.route'
import userAuthRoutes from './routes/user-auth.route'
import adminRoutes    from './routes/admin.route'
import clientRoutes    from './routes/client.route'
import settingsRoutes  from './routes/settings.route'
import publicRoutes    from './routes/public.route'

const app = express()

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3001')
  .split(',')
  .map((o) => o.trim()) // trim spaces/newlines from .env values

const isDev = process.env.NODE_ENV !== 'production'

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow cross-origin API calls
  contentSecurityPolicy: false,                          // Next.js handles its own CSP
}))
app.use(compression())
app.use(cookieParser())
app.use(cors({
  origin: (origin, cb) => {
    // allow server-to-server (no origin) or dev mode or whitelisted origins
    if (!origin || isDev || allowedOrigins.includes(origin)) return cb(null, true)
    cb(null, false) // reject silently — no 500, browser gets proper CORS block
  },
  credentials: true,
  optionsSuccessStatus: 200,
}))
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true, limit: '5mb' }))

// Request logging with timing
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const ms     = Date.now() - start
    const level  = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'
    logger[level](`${req.method} ${req.path} ${res.statusCode} — ${ms}ms`)
  })
  next()
})

// Routes
app.use('/api/auth',      authLimiter, authRoutes)
app.use('/api/users',     userRoutes)
app.use('/api/user-auth', authLimiter, userAuthRoutes)
app.use('/api/admin',     adminRoutes)
app.use('/api/client',    clientRoutes)
app.use('/api/settings',  settingsRoutes)
app.use('/api/public',    publicRoutes)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

// 404
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Global error handler — catches all errors forwarded by asyncHandler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status  = err.status || err.statusCode || 500
  const message = err.message || 'Internal server error'
  if (status >= 500) logger.error(`[${status}] ${message}`, err)
  else logger.warn(`[${status}] ${message}`)
  res.status(status).json({ message })
})

export default app
