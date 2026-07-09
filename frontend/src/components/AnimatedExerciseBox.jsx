// frontend/src/components/AnimatedExerciseBox.jsx
import React, { useEffect, useRef } from 'react'
import { motion, useAnimation } from 'framer-motion'
import AnimatedExerciseIcon from './AnimatedExerciseIcon'
import { EXERCISE_DATA, TIMER_EXERCISES, TIMER_AND_COUNT_EXERCISES } from '../utils/exerciseData'

/** Format integer seconds → mm:ss string */
function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

/**
 * A single exercise box rendered inside the webcam overlay.
 */
export default function AnimatedExerciseBox({
  exerciseId,
  reps = 0,
  isActive = false,
  timerSeconds = null,
  jumpCount = null,
  position,
  animatedMediaUrl = null,
}) {
  const repAnimControls = useAnimation()
  const prevReps = useRef(reps)
  const prevTimer = useRef(timerSeconds)
  const exercise = EXERCISE_DATA[exerciseId]

  const isTimer = TIMER_EXERCISES.has(exerciseId)
  const isTimerAndCount = TIMER_AND_COUNT_EXERCISES.has(exerciseId)
  const isAnyTimer = isTimer || isTimerAndCount

  // Decide what main value to show
  const displaySeconds = isAnyTimer ? (timerSeconds ?? reps) : null
  const displayJumps = isTimerAndCount ? (jumpCount ?? 0) : null
  const hasValue = isAnyTimer ? (displaySeconds > 0) : (reps > 0)
  const displayValue = isAnyTimer ? formatTime(displaySeconds) : reps

  // ── Pop animation ─────────────────────────────────────────────
  useEffect(() => {
    if (isAnyTimer) {
      if (timerSeconds !== null && timerSeconds > 0 &&
        Math.floor(timerSeconds) % 5 === 0 &&
        Math.floor(timerSeconds) !== Math.floor(prevTimer.current ?? -1)) {
        repAnimControls.start({
          scale: [1, 1.2, 1],
          transition: { duration: 0.3, ease: 'easeOut' },
        })
      }
      prevTimer.current = timerSeconds
    } else {
      if (reps > prevReps.current) {
        repAnimControls.start({
          scale: [1, 1.3, 1],
          transition: { duration: 0.3, ease: 'easeOut' },
        })
      }
      prevReps.current = reps
    }
  }, [reps, timerSeconds, repAnimControls, isAnyTimer])

  if (!exercise) return null

  // ── Visual tokens ─────────────────────────────────────────────
  let borderRadius = '12px'
  let background = 'rgba(255, 255, 255, 0.85)'
  let border = '1px solid rgba(240, 232, 220, 0.9)'
  let boxShadow = 'none'
  let padding = '8px 6px'
  let zIndex = 1

  if (isActive) {
    borderRadius = '14px'
    background = 'rgba(255, 255, 255, 0.96)'
    border = '2px solid #4CAF7D'
    boxShadow = '0 4px 20px rgba(76, 175, 125, 0.25)'
    padding = '10px 8px'
    zIndex = 10
  } else if (hasValue) {
    borderRadius = '12px'
    background = 'rgba(255, 255, 255, 0.88)'
    border = '1px solid rgba(76, 175, 125, 0.3)'
    boxShadow = 'none'
    padding = '8px 6px'
    zIndex = 2
  }

  const timerRunning = isAnyTimer && isActive && displaySeconds > 0

  return (
    <motion.div
      layout
      layoutId={`exercise-box-${exerciseId}`}
      transition={{
        layout: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
      }}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 80,
        maxHeight: 200,
        flex: 1,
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
        gap: 4,
        fontFamily: 'Inter, sans-serif',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        pointerEvents: 'auto',
        boxSizing: 'border-box',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* 1. AnimatedExerciseIcon */}
      <div
        style={{
          display: 'flex',
          flexShrink: 0,
          width: 'clamp(20px, 35%, 44px)',
          height: 'clamp(20px, 35%, 44px)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AnimatedExerciseIcon
          exerciseId={exerciseId}
          size="100%"
          isActive={isActive}
          color={isActive ? '#4CAF7D' : '#BBBBBB'}
        />
      </div>

      {/* 2. Exercise name */}
      <div
        style={{
          fontSize: 'clamp(8px, 1.2vw, 11px)',
          fontWeight: 700,
          color: isActive ? '#1A1A1A' : '#444444',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          textAlign: 'center',
          lineHeight: 1.2,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          width: '100%',
          flexShrink: 0,
        }}
      >
        {exercise.name}
      </div>

      {/* 3. Rep count (only show if reps > 0) */}
      {hasValue && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: 2,
            flexShrink: 0,
          }}
        >
          <motion.span
            animate={repAnimControls}
            style={{
              fontSize: 'clamp(14px, 3vw, 24px)',
              fontWeight: 900,
              color: isActive ? '#4CAF7D' : '#1A1A1A',
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {displayValue}
          </motion.span>
          
          {/* 4. "reps" label (only when reps > 0) */}
          <span
            style={{
              fontSize: 'clamp(7px, 0.9vw, 10px)',
              color: '#AAAAAA',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.02em',
              marginTop: 1,
            }}
          >
            {isTimer ? (timerRunning ? 'active' : 'held') : 'reps'}
          </span>

          {/* Special jumps pill for jump rope */}
          {isTimerAndCount && displayJumps !== null && (
            <span
              style={{
                fontSize: 'clamp(7px, 0.9vw, 10px)',
                fontWeight: 700,
                color: isActive ? '#4CAF7D' : '#1A1A1A',
                background: isActive ? 'rgba(76, 175, 125, 0.12)' : 'rgba(0, 0, 0, 0.05)',
                borderRadius: 999,
                padding: '1px 6px',
                marginTop: 2,
                letterSpacing: '0.02em',
                textTransform: 'uppercase',
              }}
            >
              {displayJumps} jumps
            </span>
          )}
        </div>
      )}

      {/* 5. Active indicator (only when isActive) */}
      {isActive && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: 4,
            alignItems: 'center',
            marginTop: 4,
            flexShrink: 0,
          }}
        >
          <motion.div
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#4CAF7D',
            }}
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <span
            style={{
              fontSize: 9,
              color: '#4CAF7D',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Active
          </span>
        </div>
      )}

      {/* 4. Pulsing timer bar (only for timer exercises while active) */}
      {isAnyTimer && isActive && (
        <motion.div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 3,
            background: '#F0F0F0',
            overflow: 'hidden',
          }}
        >
          <motion.div
            style={{ height: '100%', background: '#4CAF7D' }}
            initial={{ width: '0%' }}
            animate={{ width: timerRunning ? '100%' : '0%' }}
            transition={{ duration: 3, ease: 'linear', repeat: Infinity, repeatType: 'loop' }}
          />
        </motion.div>
      )}
    </motion.div>
  )
}
