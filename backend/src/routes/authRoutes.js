// backend/src/routes/authRoutes.js
'use strict'

const express          = require('express')
const { googleLogin, getMe } = require('../controllers/authController')
const authMiddleware   = require('../middleware/auth')

const router = express.Router()

// POST /api/auth/google  — verify Google credential, return JWT
router.post('/google', googleLogin)

// GET  /api/auth/me      — return the authenticated user's profile
router.get('/me', authMiddleware, getMe)

module.exports = router
