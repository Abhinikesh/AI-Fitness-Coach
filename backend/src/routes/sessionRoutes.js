// backend/src/routes/sessionRoutes.js
'use strict'

const express = require('express')
const auth    = require('../middleware/authMiddleware')
const {
  createSession,
  getSessionHistory,
  getSessionStats,
  getSessionById,
  deleteSession,
} = require('../controllers/sessionController')

const router = express.Router()

// ── All routes require a valid JWT ────────────────────────────

// POST   /api/sessions          — save a completed session
router.post('/', auth, createSession)

// GET    /api/sessions          — paginated history
router.get('/', auth, getSessionHistory)

// GET    /api/sessions/stats    — aggregated stats (MUST be before /:id)
router.get('/stats', auth, getSessionStats)

// GET    /api/sessions/:id      — single session detail
router.get('/:id', auth, getSessionById)

// DELETE /api/sessions/:id      — remove a session
router.delete('/:id', auth, deleteSession)

module.exports = router
