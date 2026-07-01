// backend/src/models/Session.js
'use strict'

const mongoose = require('mongoose')

// ── Exercise entry within a session ──────────────────────────
const exerciseEntrySchema = new mongoose.Schema(
  {
    exerciseId: {
      type:     String,
      required: true,
    },
    exerciseName: {
      type:     String,
      required: true,
    },
    reps: {
      type:    Number,
      required: true,
      min:     0,
    },
    correctReps: {
      type:    Number,
      default: 0,
      min:     0,
    },
    formAccuracy: {
      type:    Number,
      default: 100,
      min:     0,
      max:     100,
    },
  },
  { _id: false }  // no separate _id per exercise entry
)

// ── Session schema ────────────────────────────────────────────
const sessionSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    startTime: {
      type:     Date,
      required: true,
    },
    endTime: {
      type:     Date,
      required: true,
    },
    duration: {
      type:     Number,   // seconds
      required: true,
      min:      0,
    },
    totalReps: {
      type:    Number,
      default: 0,
      min:     0,
    },
    exercises: {
      type:    [exerciseEntrySchema],
      default: [],
    },
    caloriesEstimate: {
      type:    Number,
      default: 0,
      min:     0,
    },
    createdAt: {
      type:    Date,
      default: Date.now,
    },
  },
  {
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

// ── Compound index for fast per-user history queries ─────────
sessionSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model('Session', sessionSchema)
