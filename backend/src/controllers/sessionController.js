// backend/src/controllers/sessionController.js
'use strict'

const Session = require('../models/Session')

// ── Exercise id → display name map (mirrors frontend exerciseData.js) ─
const EXERCISE_NAMES = {
  pushups:           'Push Ups',
  squats:            'Squats',
  jumping_jacks:     'Jumping Jacks',
  lunges:            'Lunges',
  burpees:           'Burpees',
  mountain_climbers: 'Mountain Climbers',
  plank:             'Plank',
  sit_ups:           'Sit Ups',
  crunches:          'Crunches',
  leg_raises:        'Leg Raises',
  tricep_dips:       'Tricep Dips',
  bicep_curls:       'Bicep Curls',
  shoulder_press:    'Shoulder Press',
  lateral_raises:    'Lateral Raises',
  front_raises:      'Front Raises',
  high_knees:        'High Knees',
  butt_kicks:        'Butt Kicks',
  jump_rope:         'Jump Rope',
  box_jumps:         'Box Jumps',
  step_ups:          'Step Ups',
  wall_sit:          'Wall Sit',
  glute_bridges:     'Glute Bridges',
  donkey_kicks:      'Donkey Kicks',
  fire_hydrants:     'Fire Hydrants',
  superman:          'Superman',
  bird_dog:          'Bird Dog',
  side_plank:        'Side Plank',
  russian_twists:    'Russian Twists',
  bicycle_crunches:  'Bicycle Crunches',
  flutter_kicks:     'Flutter Kicks',
  twisters:          'Twisters',
  dumbbell_rows:     'Dumbbell Rows',
}

// ─────────────────────────────────────────────────────────────
//  POST /api/sessions
//  Body: { startTime, endTime, exercises: [{ exerciseId, reps }] }
// ─────────────────────────────────────────────────────────────
const createSession = async (req, res) => {
  try {
    const { startTime, endTime, exercises } = req.body

    // ── Basic validation ──────────────────────────────────────
    if (!startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'startTime and endTime are required.',
      })
    }

    if (!Array.isArray(exercises) || exercises.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'exercises must be a non-empty array.',
      })
    }

    const hasInvalidReps = exercises.some(
      (e) => typeof e.reps !== 'number' || e.reps < 0
    )
    if (hasInvalidReps) {
      return res.status(400).json({
        success: false,
        message: 'All exercise reps must be non-negative numbers.',
      })
    }

    // ── Calculations ──────────────────────────────────────────
    const start    = new Date(startTime)
    const end      = new Date(endTime)
    const duration = Math.max(0, Math.round((end - start) / 1000))
    const totalReps = exercises.reduce((sum, e) => sum + (e.reps || 0), 0)

    // Calorie estimate: ~0.3 kcal per rep (simple approximation)
    const caloriesEstimate = Math.round(totalReps * 0.3)

    // ── Build exercise documents ──────────────────────────────
    const exerciseDocs = exercises.map((e) => ({
      exerciseId:   e.exerciseId,
      exerciseName: EXERCISE_NAMES[e.exerciseId] || e.exerciseId,
      reps:         e.reps,
      correctReps:  e.reps,   // placeholder until real form accuracy is wired in
      formAccuracy: 92,        // placeholder — will come from AI server in a future part
    }))

    // ── Create and save session ───────────────────────────────
    const session = new Session({
      user:             req.user._id,
      startTime:        start,
      endTime:          end,
      duration,
      totalReps,
      exercises:        exerciseDocs,
      caloriesEstimate,
    })

    await session.save()

    // ── Update user lifetime stats and personal bests ─────────
    await req.user.updateStatsAfterSession(session)

    return res.status(201).json({
      success: true,
      session,
    })
  } catch (error) {
    console.error('createSession error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to save session. Please try again.',
    })
  }
}

// ─────────────────────────────────────────────────────────────
//  GET /api/sessions?page=1&limit=10
// ─────────────────────────────────────────────────────────────
const getSessionHistory = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1)
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10))
    const skip  = (page - 1) * limit

    const [sessions, total] = await Promise.all([
      Session.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Session.countDocuments({ user: req.user._id }),
    ])

    return res.status(200).json({
      success:    true,
      sessions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('getSessionHistory error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve session history.',
    })
  }
}

// ─────────────────────────────────────────────────────────────
//  GET /api/sessions/stats?period=week|month|all
// ─────────────────────────────────────────────────────────────
const getSessionStats = async (req, res) => {
  try {
    const period = req.query.period || 'week'
    const now    = new Date()
    let   dateFilter = {}

    if (period === 'week') {
      const weekAgo = new Date(now)
      weekAgo.setDate(weekAgo.getDate() - 7)
      dateFilter = { createdAt: { $gte: weekAgo } }
    } else if (period === 'month') {
      const monthAgo = new Date(now)
      monthAgo.setDate(monthAgo.getDate() - 30)
      dateFilter = { createdAt: { $gte: monthAgo } }
    }
    // 'all' → no date filter

    const sessions = await Session.find({
      user: req.user._id,
      ...dateFilter,
    }).lean()

    // ── Aggregations ──────────────────────────────────────────
    const totalSessions = sessions.length
    const totalReps     = sessions.reduce((s, sess) => s + sess.totalReps, 0)
    const totalMinutes  = Math.round(
      sessions.reduce((s, sess) => s + sess.duration, 0) / 60
    )

    // Exercise breakdown: exerciseId → total reps
    const exerciseBreakdown = {}
    for (const sess of sessions) {
      for (const ex of sess.exercises) {
        exerciseBreakdown[ex.exerciseId] =
          (exerciseBreakdown[ex.exerciseId] || 0) + ex.reps
      }
    }

    // Most performed exercise
    const mostPerformedExercise =
      Object.keys(exerciseBreakdown).reduce(
        (best, id) =>
          exerciseBreakdown[id] > (exerciseBreakdown[best] || 0) ? id : best,
        null
      ) || null

    // ── Daily activity (always last 7 days for 'week', 30 for 'month') ──
    const dayCount = period === 'month' ? 30 : 7
    const dailyMap = {}

    // Pre-fill every day with zero so charts never get gaps
    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)   // YYYY-MM-DD
      dailyMap[key] = { date: key, reps: 0, sessions: 0 }
    }

    // Fill in actual activity
    for (const sess of sessions) {
      const key = new Date(sess.createdAt).toISOString().slice(0, 10)
      if (dailyMap[key]) {
        dailyMap[key].reps     += sess.totalReps
        dailyMap[key].sessions += 1
      }
    }

    const dailyActivity = Object.values(dailyMap)

    return res.status(200).json({
      success: true,
      stats: {
        totalSessions,
        totalReps,
        totalMinutes,
        exerciseBreakdown,
        mostPerformedExercise,
        dailyActivity,
        period,
      },
    })
  } catch (error) {
    console.error('getSessionStats error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve session stats.',
    })
  }
}

// ─────────────────────────────────────────────────────────────
//  GET /api/sessions/:id
// ─────────────────────────────────────────────────────────────
const getSessionById = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.',
      })
    }

    // Security: users can only view their own sessions
    if (session.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this session.',
      })
    }

    return res.status(200).json({ success: true, session })
  } catch (error) {
    console.error('getSessionById error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve session.',
    })
  }
}

// ─────────────────────────────────────────────────────────────
//  DELETE /api/sessions/:id
// ─────────────────────────────────────────────────────────────
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.',
      })
    }

    if (session.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this session.',
      })
    }

    await session.deleteOne()

    // Subtract stats from user totals (floor at 0)
    req.user.totalSessions = Math.max(0, req.user.totalSessions - 1)
    req.user.totalReps     = Math.max(0, req.user.totalReps     - session.totalReps)
    req.user.totalMinutes  = Math.max(
      0,
      req.user.totalMinutes - Math.round(session.duration / 60)
    )
    await req.user.save()

    return res.status(200).json({
      success: true,
      message: 'Session deleted successfully.',
    })
  } catch (error) {
    console.error('deleteSession error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to delete session.',
    })
  }
}

module.exports = {
  createSession,
  getSessionHistory,
  getSessionStats,
  getSessionById,
  deleteSession,
}
