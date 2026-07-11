// ============================================================
//  Argus — Express API Server
// ============================================================
'use strict'

const express        = require('express')
const mongoose       = require('mongoose')
const cors           = require('cors')
const dotenv         = require('dotenv')
const helmet         = require('helmet')
const morgan         = require('morgan')
const rateLimit      = require('express-rate-limit')

// ── Load env variables ───────────────────────────────────────
dotenv.config()

const app  = express()
const PORT = process.env.PORT || 5001

// ── Security middleware ──────────────────────────────────────
app.use(helmet())

// ── CORS ─────────────────────────────────────────────────────
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl)
      if (!origin) return callback(null, true)
      
      // Allow localhost or 127.0.0.1 on any port
      if (
        origin.startsWith('http://localhost:') || 
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true)
      }
      
      // Fallback to configured FRONTEND_URL
      const allowed = process.env.FRONTEND_URL || 'http://localhost:5173'
      if (origin === allowed) {
        return callback(null, true)
      }
      
      callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
    methods:     ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// ── HTTP request logger ──────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
}

// ── Body parser ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ── Global rate limiter ──────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      100,             // max 100 requests per window
  standardHeaders: true,
  legacyHeaders:  false,
  message: {
    status:  429,
    message: 'Too many requests — please try again later.',
  },
})
app.use(limiter)

// ── Health check route ───────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status:  'ok',
    message: 'Argus API running',
    env:     process.env.NODE_ENV,
    uptime:  process.uptime(),
  })
})

// ── Root route for uptime monitoring ──────────────────────────
app.get('/', (req, res) => {
  res.status(200).send('Argus server is running')
})

// ── API routes ───────────────────────────────────────────────
const authRoutes    = require('./routes/authRoutes')
const sessionRoutes = require('./routes/sessionRoutes')
const coachRoutes   = require('./routes/coachRoutes')

app.use('/api/auth',     authRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/coach',    coachRoutes)

// ── 404 handler for unmatched API routes ──────────────────────
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' })
})

// ── Fallback 404 handler for other routes ──────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
})

// ── Global error handler middleware ──────────────────────────
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(err.statusCode || err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  })
})

// ── MongoDB connection + server start ────────────────────────
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    })
    console.log('✅  MongoDB connected successfully')

    app.listen(PORT, () => {
      console.log(`🚀  Argus API running on http://localhost:${PORT}`)
      console.log(`🌍  Environment : ${process.env.NODE_ENV}`)
      console.log(`🔗  Frontend URL: ${process.env.FRONTEND_URL}`)
    })
  } catch (error) {
    console.error('❌  MongoDB connection failed:', error.message)
    console.error('    Make sure MONGO_URI in backend/.env is correct.')
    process.exit(1)
  }
}

startServer()

module.exports = app
