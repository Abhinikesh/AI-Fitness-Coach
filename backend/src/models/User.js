// backend/src/models/User.js
'use strict'

const mongoose = require('mongoose')

const personalBestsDefault = {
  pushups:          0,
  squats:           0,
  jumping_jacks:    0,
  lunges:           0,
  burpees:          0,
  mountain_climbers: 0,
  plank:            0,
  sit_ups:          0,
  crunches:         0,
  leg_raises:       0,
  tricep_dips:      0,
  bicep_curls:      0,
  shoulder_press:   0,
  lateral_raises:   0,
  front_raises:     0,
  high_knees:       0,
  butt_kicks:       0,
  jump_rope:        0,
  box_jumps:        0,
  step_ups:         0,
  wall_sit:         0,
  glute_bridges:    0,
  donkey_kicks:     0,
  fire_hydrants:    0,
  superman:         0,
  bird_dog:         0,
  side_plank:       0,
  russian_twists:   0,
  bicycle_crunches: 0,
  flutter_kicks:    0,
  twisters:         0,
  dumbbell_rows:    0,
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

