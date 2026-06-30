// backend/src/middleware/auth.js
'use strict'

const jwt  = require('jsonwebtoken')
const User = require('../models/User')

/**
 * JWT authentication middleware.
 * Reads `Authorization: Bearer <token>`, verifies, attaches user to req.user.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      })
    }

    const token = authHeader.split(' ')[1]

    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: err.name === 'TokenExpiredError'
          ? 'Token expired. Please sign in again.'
          : 'Invalid token. Please sign in again.',
      })
    }

    const user = await User.findById(decoded.userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      })
    }

    req.user = user
    next()
  } catch (error) {
    console.error('Auth middleware error:', error)
    return res.status(500).json({
      success: false,
      message: 'Internal server error during authentication.',
    })
  }
}

module.exports = authMiddleware
