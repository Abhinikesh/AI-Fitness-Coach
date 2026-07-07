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
 *
 * Props:
 *   exerciseId   — string ID
 *   reps         — rep count (default 0)  [also used as timerSeconds for timer exercises]
 *   isActive     — is this exercise currently active (default false)
 *   timerSeconds — elapsed timer seconds (only set when server sends isTimerExercise)
 *   jumpCount    — jump rope count  (only set for jump_rope)
 *   position     — object { row, col } (grid coordinates)
 */
export default function AnimatedExerciseBox({
  exerciseId,
  reps = 0,
  isActive = false,
  timerSeconds = null,
  jumpCount = null,
  position,
}) {
  const repAnimControls  = useAnimation()
  const prevReps         = useRef(reps)
  const prevTimer        = useRef(timerSeconds)
  const exercise         = EXERCISE_DATA[exerciseId]

  const isTimer         = TIMER_EXERCISES.has(exerciseId)
  const isTimerAndCount = TIMER_AND_COUNT_EXERCISES.has(exerciseId)
  const isAnyTimer      = isTimer || isTimerAndCount

  // Decide what main value to show
  // For timer exercises: timerSeconds (from server) or reps (also used as seconds when server sends isTimerExercise)
  const displaySeconds = isAnyTimer ? (timerSeconds ?? reps) : null
  const displayJumps   = isTimerAndCount ? (jumpCount ?? 0) : null
  const hasValue       = isAnyTimer ? (displaySeconds > 0) : (reps > 0)

  // ── Pop animation ─────────────────────────────────────────────
  useEffect(() => {
    if (isAnyTimer) {
      // pulse every 5 seconds of timer
      if (timerSeconds !== null && timerSeconds > 0 &&
          Math.floor(timerSeconds) % 5 === 0 &&
          Math.floor(timerSeconds) !== Math.floor(prevTimer.current ?? -1)) {
        repAnimControls.start({
          scale:      [1, 1.2, 1],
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
  let width = 150, height = 150, borderRadius = '12px'
  let background = 'rgba(255, 255, 255, 0.85)'
  let border     = '1px solid rgba(240, 232, 220, 0.9)'
  let boxShadow  = '0 2px 8px rgba(0, 0, 0, 0.08)'
  let padding    = '8px 6px'
  let nameSize   = 11, nameColor = '#222222'
  let iconSize   = 65, iconColor = '#555555'
  let zIndex     = 1
  let valueSize  = 16, labelSize = 7

  if (isActive) {
    borderRadius = '14px'
    background   = 'rgba(255, 255, 255, 0.96)'
    border       = '2px solid #E8825A'
    boxShadow    = '0 4px 20px rgba(232, 130, 90, 0.25)'
    padding      = '10px 8px'
    nameSize     = 13; nameColor = '#1A1A1A'
    iconSize     = 75; iconColor = '#E8825A'
    zIndex       = 10
    valueSize    = 22; labelSize = 10
  } else if (hasValue) {
    background   = 'rgba(255, 255, 255, 0.88)'
    border       = '1px solid rgba(232, 130, 90, 0.3)'
    iconSize     = 70; iconColor = '#E8825A'
    valueSize    = 18; labelSize = 8
  }

  // ── Accent colour (orange for active, teal for timer running) ─
  const timerRunning = isAnyTimer && isActive && displaySeconds > 0
  const accentColor  = timerRunning ? '#4CAF7D' : '#E8825A'

  return (
    <motion.div
      layout
      layoutId={`exercise-box-${exerciseId}`}
      transition={{
        layout: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
      }}
      style={{
        width, height, borderRadius, background, border, boxShadow, padding, zIndex,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        fontFamily:     'Inter, sans-serif',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        pointerEvents:  'auto',
        boxSizing:      'border-box',
        overflow:       'hidden',
        position:       'relative',
      }}
    >
      {/* 1. Animated icon */}
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <AnimatedExerciseIcon
          exerciseId={exerciseId}
          size={iconSize}
          isActive={isActive}
          color={iconColor}
        />
      </div>

      {/* 2. Exercise name */}
      <div
        style={{
          fontSize:       nameSize,
          fontWeight:     700,
          color:          nameColor,
          textTransform:  'uppercase',
          letterSpacing:  '0.05em',
          textAlign:      'center',
          marginTop:      4,
          maxHeight:      nameSize * 2.4,
          overflow:       'hidden',
          display:        '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight:     1.1,
          width:          '100%',
          flexShrink:     0,
        }}
      >
        {exercise.name}
      </div>

      {/* 3a. TIMER display (plank / side_plank / wall_sit) */}
      {isTimer && hasValue && (
        <motion.div
          animate={repAnimControls}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 2, flexShrink: 0 }}
        >
          <span
            style={{
              fontSize:           valueSize,
              fontWeight:         900,
              color:              isActive ? accentColor : '#1A1A1A',
              lineHeight:         1,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing:      '-0.02em',
            }}
          >
            {formatTime(displaySeconds)}
          </span>
          <span style={{ fontSize: labelSize, color: '#AAAAAA', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.02em', marginTop: 1 }}>
            {timerRunning ? 'active' : 'held'}
          </span>
        </motion.div>
      )}

      {/* 3b. TIMER + COUNT display (jump_rope) */}
      {isTimerAndCount && hasValue && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 2, gap: 2, flexShrink: 0 }}>
          {/* Timer */}
          <motion.span
            animate={repAnimControls}
            style={{
              fontSize:           valueSize,
              fontWeight:         900,
              color:              isActive ? accentColor : '#1A1A1A',
              lineHeight:         1,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing:      '-0.02em',
            }}
          >
            {formatTime(displaySeconds)}
          </motion.span>
          {/* Jump count badge */}
          {displayJumps !== null && (
            <span
              style={{
                fontSize:      labelSize + 1,
                fontWeight:    700,
                color:         '#E8825A',
                background:    'rgba(232,130,90,0.12)',
                borderRadius:  999,
                padding:       '1px 6px',
                letterSpacing: '0.02em',
              }}
            >
              {displayJumps} jumps
            </span>
          )}
        </div>
      )}

      {/* 3c. Regular REP count */}
      {!isAnyTimer && hasValue && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 2, flexShrink: 0 }}>
          <motion.span
            animate={repAnimControls}
            style={{
              fontSize:           valueSize,
              fontWeight:         900,
              color:              isActive ? '#E8825A' : '#1A1A1A',
              lineHeight:         1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {reps}
          </motion.span>
          <span style={{ fontSize: labelSize, color: '#AAAAAA', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.02em', marginTop: 1 }}>
            reps
          </span>
        </div>
      )}

      {/* 4. Pulsing timer bar (only for timer exercises while active) */}
      {isAnyTimer && isActive && (
        <motion.div
          style={{
            position:     'absolute',
            bottom:       0,
            left:         0,
            right:        0,
            height:       3,
            background:   '#F0F0F0',
            overflow:     'hidden',
          }}
        >
          <motion.div
            style={{ height: '100%', background: accentColor }}
            initial={{ width: '0%' }}
            animate={{ width: timerRunning ? '100%' : '0%' }}
            transition={{ duration: 3, ease: 'linear', repeat: Infinity, repeatType: 'loop' }}
          />
        </motion.div>
      )}
    </motion.div>
  )
}
