// backend/src/models/User.js
'use strict'

const mongoose = require('mongoose')

const personalBestsDefault = {
  pushups:               0,   // reps
  squats:                0,   // reps
  jumping_jacks:         0,   // reps
  mountain_climbers:     0,   // reps
  high_knees:            0,   // reps
  lunges:                0,   // reps
  plank:                 0,   // ⏱ SECONDS (timer exercise — NOT reps)
  pullups:               0,   // reps
  bicep_curls:           0,   // reps
  russian_twists:        0,   // reps
  leg_raises:            0,   // reps
  crunches:              0,   // reps
  jump_rope:             0,   // ⏱ SECONDS elapsed (timer+count exercise — jump count is NOT stored separately)
  rotating_toe_touches:  0,   // reps
}

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type:     String,
      required: true,
      unique:   true,
      index:    true,
    },
    email: {
      type:      String,
      required:  true,
      unique:    true,
      lowercase: true,
      trim:      true,
    },
    name: {
      type:     String,
      required: true,
      trim:     true,
    },
    avatar: {
      type:    String,
      default: '',
    },
    createdAt: {
      type:    Date,
      default: Date.now,
    },
    lastLogin: {
      type:    Date,
      default: Date.now,
    },
    totalSessions: {
      type:    Number,
      default: 0,
    },
    totalReps: {
      type:    Number,
      default: 0,
    },
    totalMinutes: {
      type:    Number,
      default: 0,
    },
    personalBests: {
      type:    Object,
      default: () => ({ ...personalBestsDefault }),
    },
  },
  {
    // Disable default _id aliasing so we can expose it as 'id'
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  }
)

// ── Instance method: update lifetime stats after a session ────
userSchema.methods.updateStatsAfterSession = async function (sessionData) {
  this.totalSessions += 1
  this.totalReps     += sessionData.totalReps
  this.totalMinutes  += Math.round(sessionData.duration / 60)

  // Update personal bests for each exercise
  if (Array.isArray(sessionData.exercises)) {
    for (const exercise of sessionData.exercises) {
      const current = this.personalBests[exercise.exerciseId] || 0
      if (exercise.reps > current) {
        this.personalBests[exercise.exerciseId] = exercise.reps
      }
    }
    // Required: Mongoose won't detect changes in Mixed/Object fields without this
    this.markModified('personalBests')
  }

  this.lastLogin = new Date()
  return this.save()
}

module.exports = mongoose.model('User', userSchema)

