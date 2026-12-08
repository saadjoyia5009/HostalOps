import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { env } from './config/env'
import { errorHandler } from './middlewares/errorHandler'
import { notFound } from './middlewares/notFound'
import { authRouter } from './modules/auth/routes'
import { hostelRouter } from './modules/hostel/routes'
import { billingRouter } from './modules/billing/routes'
import { paymentsRouter } from './modules/payments/routes'
import { complaintsRouter } from './modules/complaints/routes'
import { noticesRouter } from './modules/notices/routes'
import { messRouter } from './modules/mess/routes'
import { auditRouter } from './modules/audit/routes'
import { settingsRouter } from './modules/settings/routes'

export const app = express()

app.use(helmet())
app.use(cors({ origin: env.clientUrl, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

// Health check endpoint (exempt from rate limiting)
app.get('/api/health', (_request, response) => {
  response.status(200).json({ success: true, data: { status: 'ok', service: 'hostelops-server' } })
})

// Dedicated strict rate limiter for authentication endpoints (prevents brute-force attacks)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again after 15 minutes.' },
})

// General API rate limiter for regular and admin application traffic
// 1500 requests per 15 minutes (~100 req/min) prevents exhaustion during normal SPA navigation
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1500,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP. Please slow down and try again.' },
})

// Dedicated rate limiter for notices & notifications
const noticesLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many notice requests. Please wait a moment and try again.' },
})

app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)
app.use('/api/notices', noticesLimiter)
app.use('/api', generalLimiter)

app.use('/api/auth', authRouter)
app.use('/api/hostel', hostelRouter)
app.use('/api/billing', billingRouter)
app.use('/api/payments', paymentsRouter)
app.use('/api/complaints', complaintsRouter)
app.use('/api/notices', noticesRouter)
app.use('/api/mess', messRouter)
app.use('/api/audit', auditRouter)
app.use('/api/settings', settingsRouter)

app.use(notFound)
app.use(errorHandler)
