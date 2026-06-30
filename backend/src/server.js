// ============================================================
//  AI Exercise Observer — Express Server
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
    origin:      process.env.FRONTEND_URL || 'http://localhost:5173',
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
    message: 'AI Exercise Observer API running',
    env:     process.env.NODE_ENV,
    uptime:  process.uptime(),
  })
})

// ── API routes ───────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes')
app.use('/api/auth', authRoutes)

// Future routes (to be added in later parts):
// const sessionRoutes = require('./routes/sessions')
// app.use('/api/sessions', sessionRoutes)

// ── 404 handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: `Route ${req.originalUrl} not found` })
})

// ── Global error handler ─────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack)
  res.status(err.status || 500).json({
    status:  'error',
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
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
      console.log(`🚀  AI Exercise Observer API running on http://localhost:${PORT}`)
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
