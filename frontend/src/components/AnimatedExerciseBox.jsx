// frontend/src/components/AnimatedExerciseBox.jsx
import React, { useEffect, useRef } from 'react'
import { motion, useAnimation } from 'framer-motion'
import AnimatedExerciseIcon from './AnimatedExerciseIcon'
import { EXERCISE_DATA } from '../utils/exerciseData'

/**
 * A single exercise box rendered inside the webcam overlay.
 * Smoothly transitions width, height, border-radius, border, and shadows via framer-motion layout.
 *
 * Props:
 *   exerciseId — string ID
 *   reps       — rep count (default 0)
 *   isActive   — is this exercise currently active (default false)
 *   position   — object { row, col } (grid coordinates)
 */
export default function AnimatedExerciseBox({ exerciseId, reps = 0, isActive = false, position }) {
  const repAnimControls = useAnimation()
  const prevReps = useRef(reps)
  const exercise = EXERCISE_DATA[exerciseId]
  const hasReps = reps > 0

  // ── Pop animation on rep increment ────────────────────────────
  useEffect(() => {
    if (reps > prevReps.current) {
      repAnimControls.start({
        scale: [1, 1.3, 1],
        transition: { duration: 0.3, ease: 'easeOut' },
      })
    }
    prevReps.current = reps
  }, [reps, repAnimControls])

  if (!exercise) return null

  // ── Determine size & visual tokens based on state ──────────────
  let width = 150
  let height = 150
  let borderRadius = '12px'
  let background = 'rgba(255, 255, 255, 0.85)'
  let border = '1px solid rgba(240, 232, 220, 0.9)'
  let boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)'
  let padding = '8px 6px'
  let nameSize = 9
  let nameColor = '#555555'
  let iconSize = 55
  let iconColor = '#BBBBBB'
  let zIndex = 1
  let repSize = 16
  let repsLabelSize = 7

  if (isActive) {
    width = 150
    height = 150  // Height must stay the same (100px) across all states
    borderRadius = '14px'
    background = 'rgba(255, 255, 255, 0.96)'
    border = '2px solid #E8825A'
    boxShadow = '0 4px 20px rgba(232, 130, 90, 0.25)'
    padding = '10px 8px'
    nameSize = 11
    nameColor = '#1A1A1A'
    iconSize = 64
    iconColor = '#E8825A'
    zIndex = 10  // Floats above neighbors when active
    repSize = 24
    repsLabelSize = 9
  } else if (hasReps) {
    width = 150
    height = 150  // Height must stay the same (100px) across all states
    borderRadius = '12px'
    background = 'rgba(255, 255, 255, 0.88)'
    border = '1px solid rgba(232, 130, 90, 0.3)'
    padding = '8px 6px'
    nameSize = 9
    iconSize = 60
    iconColor = '#E8825A'
    repSize = 18
    repsLabelSize = 7
  }

  return (
    <motion.div
      layout
      layoutId={`exercise-box-${exerciseId}`}
      transition={{
        layout: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
      }}
      style={{
        width,
        height,
        borderRadius,
        background,
        border,
        boxShadow,
        padding,
        zIndex,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, sans-serif',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        pointerEvents: 'auto', // Receive hover/clicks
        boxSizing: 'border-box',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* 1. Animated Stick Figure Icon */}
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <AnimatedExerciseIcon
          exerciseId={exerciseId}
          size={iconSize}
          isActive={isActive}
          color={iconColor}
        />
      </div>

      {/* 2. Exercise Name */}
      <div
        style={{
          fontSize: nameSize,
          fontWeight: 700,
          color: nameColor,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          textAlign: 'center',
          marginTop: 4,
          maxHeight: nameSize * 2.4, // limits to roughly 2 lines
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight: 1.1,
          width: '100%',
          flexShrink: 0,
        }}
      >
        {exercise.name}
      </div>

      {/* 3. Rep count and "reps" label */}
      {hasReps && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 2, flexShrink: 0 }}>
          <motion.span
            animate={repAnimControls}
            style={{
              fontSize: repSize,
              fontWeight: 900,
              color: isActive ? '#E8825A' : '#1A1A1A',
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {reps}
          </motion.span>
          <span
            style={{
              fontSize: repsLabelSize,
              color: '#AAAAAA',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.02em',
              marginTop: 1,
            }}
          >
            reps
          </span>
        </div>
      )}
    </motion.div>
  )
}
