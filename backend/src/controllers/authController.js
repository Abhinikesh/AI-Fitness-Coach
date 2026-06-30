// backend/src/controllers/authController.js
'use strict'

const { OAuth2Client } = require('google-auth-library')
const jwt  = require('jsonwebtoken')
const User = require('../models/User')

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

// ── Helper: shape user for API responses ─────────────────────
const formatUser = (user, full = false) => {
  const base = {
    id:            user._id.toString(),
    name:          user.name,
    email:         user.email,
    avatar:        user.avatar,
    totalSessions: user.totalSessions,
    totalReps:     user.totalReps,
    totalMinutes:  user.totalMinutes,
  }
  if (full) {
    base.personalBests = user.personalBests
    base.createdAt     = user.createdAt
  }
  return base
}

// ── Helper: sign JWT ─────────────────────────────────────────
const signToken = (user) =>
  jwt.sign(
    { userId: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

// ─────────────────────────────────────────────────────────────
//  POST /api/auth/google
//  Body: { credential: "<Google ID token>" }
// ─────────────────────────────────────────────────────────────
const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential is required.',
      })
    }

    // Verify Google ID token
    const ticket = await client.verifyIdToken({
      idToken:  credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()
    const { sub: googleId, email, name, picture: avatar } = payload

    // Find existing user or create new one
    let user = await User.findOne({
      $or: [{ googleId }, { email }],
    })

    if (user) {
      // Update fields that may have changed
      user.googleId  = googleId
      user.name      = name
      user.avatar    = avatar || user.avatar
      user.lastLogin = new Date()
    } else {
      user = new User({ googleId, email, name, avatar: avatar || '' })
    }

    await user.save()

    const token = signToken(user)

    return res.status(200).json({
      success: true,
      token,
      user: formatUser(user),
    })
  } catch (error) {
    console.error('googleLogin error:', error)
    return res.status(500).json({
      success: false,
      message: 'Authentication failed. Please try again.',
    })
  }
}

// ─────────────────────────────────────────────────────────────
//  GET /api/auth/me  (requires auth middleware)
// ─────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    // req.user is set by auth middleware
    return res.status(200).json({
      success: true,
      user: formatUser(req.user, true),
    })
  } catch (error) {
    console.error('getMe error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile.',
    })
  }
}

module.exports = { googleLogin, getMe }
