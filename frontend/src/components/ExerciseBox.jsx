// frontend/src/components/ExerciseBox.jsx
import React, { useEffect, useRef } from 'react'
import { motion, useAnimation } from 'framer-motion'

import ExerciseIcon from './ExerciseIcon'
import { DIFFICULTY_COLOR } from '../utils/exerciseData'

/**
 * Single exercise counter box that slides in from the correct side.
 *
 * Props:
 *   exercise  — exercise data object (from EXERCISE_DATA)
 *   reps      — current rep count (number)
 *   isActive  — boolean, true when this is the currently-detected exercise
 *   side      — 'left' | 'right' (controls entrance direction)
 *   index     — position in panel list (used for staggered delay)
 */
function ExerciseBox({ exercise, reps = 0, isActive = false, side = 'left', index = 0 }) {
  const repAnimControls = useAnimation()
  const prevReps = useRef(reps)

  // ── Pop animation on every rep increment ─────────────────────
  useEffect(() => {
    if (reps > prevReps.current) {
      repAnimControls.start({
        scale:      [1, 1.25, 1],
        transition: { duration: 0.3, ease: 'easeOut' },
      })
    }
    prevReps.current = reps
  }, [reps, repAnimControls])

  // ── Difficulty badge ──────────────────────────────────────────
  const diffColor  = DIFFICULTY_COLOR[exercise?.difficulty] ?? '#4CAF7D'
  const diffBgHex  = diffColor + '1F'   // ~12% opacity hex suffix

  // ── Rep count colour ─────────────────────────────────────────
  const repColor = isActive
    ? '#E8825A'
    : reps > 0
      ? '#1A1A1A'
      : '#DDDDDD'

  return (
    <motion.div
      // ── Slide-in entrance ──────────────────────────────────
      initial={{ x: side === 'left' ? -200 : 200, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{
        x:       side === 'left' ? -200 : 200,
        opacity: 0,
        height:  0,
        marginBottom: 0,
        padding: 0,
        transition: { duration: 0.4, ease: 'easeIn' },
      }}
      transition={{
        duration: 0.5,
        delay:    index * 0.06,
        ease:     [0.25, 0.46, 0.45, 0.94],
      }}
      style={{
        // ── Box container ────────────────────────────────────
        width:        148,
        borderRadius: 16,
        padding:      14,
        overflow:     'hidden',
        display:      'flex',
        flexDirection: 'column',
        gap:          10,
        fontFamily:   'Inter, sans-serif',
        flexShrink:   0,
        cursor:       'default',
        // ── Active / inactive styling ─────────────────────────
        background:   isActive ? '#FFFAF6' : 'white',
        borderLeft:   isActive ? '4px solid #E8825A' : '4px solid transparent',
        boxShadow:    isActive
          ? '0 4px 24px rgba(232,130,90,0.18)'
          : '0 4px 24px rgba(0,0,0,0.08)',
        transition:   'background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      {/* ── ROW 1: Icon + name/difficulty ─────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Icon area */}
        <div
          style={{
            width:          48,
            height:         48,
            minWidth:       48,
            borderRadius:   12,
            background:     '#FFF3ED',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            transition:     'background 0.3s ease',
          }}
        >
          <ExerciseIcon
            exerciseId={exercise?.id}
            size={28}
            color={isActive ? '#E8825A' : '#BBBBBB'}
          />
        </div>

        {/* Name + difficulty */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <p
            style={{
              margin:        0,
              fontSize:      11,
              fontWeight:    700,
              color:         '#444444',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              lineHeight:    1.3,
              // Two-line clamp
              display:          '-webkit-box',
              WebkitLineClamp:  2,
              WebkitBoxOrient:  'vertical',
              overflow:         'hidden',
            }}
          >
            {exercise?.name ?? 'Exercise'}
          </p>

          {/* Difficulty badge */}
          <span
            style={{
              alignSelf:     'flex-start',
              background:    diffBgHex,
              color:         diffColor,
              fontSize:      9,
              fontWeight:    700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              padding:       '2px 7px',
              borderRadius:  9999,
              whiteSpace:    'nowrap',
            }}
          >
            {exercise?.difficulty ?? 'beginner'}
          </span>
        </div>
      </div>

      {/* ── ROW 2: Rep count ──────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <motion.p
          animate={repAnimControls}
          style={{
            margin:             0,
            fontSize:           44,
            fontWeight:         900,
            lineHeight:         1,
            fontVariantNumeric: 'tabular-nums',
            color:              repColor,
            transition:         'color 0.3s ease',
          }}
          aria-label={`${reps} reps`}
        >
          {reps}
        </motion.p>
        <p
          style={{
            margin:        '2px 0 0',
            fontSize:      10,
            color:         '#AAAAAA',
            fontWeight:    600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          reps
        </p>
      </div>

      {/* ── ROW 3: Active indicator (only when isActive) ──── */}
      {isActive && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {/* Progress bar */}
          <div
            style={{
              height:       3,
              width:        '100%',
              background:   '#F0E8DC',
              borderRadius: 9999,
              overflow:     'hidden',
            }}
          >
            <motion.div
              style={{ height: '100%', background: '#E8825A', borderRadius: 9999 }}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 2, ease: 'linear', repeat: Infinity, repeatType: 'loop' }}
            />
          </div>

          {/* Dot + "Active" label */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <motion.div
              animate={{ scale: [1, 1.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width:        6,
                height:       6,
                borderRadius: '50%',
                background:   '#4CAF7D',
                flexShrink:   0,
              }}
            />
            <span
              style={{
                fontSize:   10,
                color:      '#4CAF7D',
                fontWeight: 600,
              }}
            >
              Active
            </span>
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default React.memo(ExerciseBox)
