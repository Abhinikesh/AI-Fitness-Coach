// backend/src/routes/coachRoutes.js
'use strict'

const express = require('express')
const router = express.Router()
const auth = require('../middleware/authMiddleware')
const { generateCoachMessage } = require('../controllers/coachController')

// POST /api/coach/message — generate AI fitness coach voice prompt
router.post('/message', auth, generateCoachMessage)

module.exports = router
