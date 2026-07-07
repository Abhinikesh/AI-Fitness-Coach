// frontend/src/components/PersonalBestCard.jsx
import React from 'react'
import { motion } from 'framer-motion'
import ExerciseIcon from './ExerciseIcon'
import { EXERCISE_DATA } from '../utils/exerciseData'

// ── Timer exercises: stored value is seconds, not reps ────────
const TIMER_EXERCISES     = new Set(['plank', 'side_plank', 'wall_sit'])
const TIMER_COUNT_EXERCISES = new Set(['jump_rope'])

/** Format integer seconds → m:ss */
function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

/**
 * Returns { displayValue, unit, accent } for a given exerciseId + raw stored value.
 * plank        → "m:ss" / "Best Hold" / purple
 * jump_rope    → "m:ss" / "Best Time"  / purple   (jump count is NOT stored separately)
 * everything else → raw count / "Best" / orange
 */
function getDisplay(exerciseId, rawValue) {
  if (TIMER_EXERCISES.has(exerciseId)) {
    return { displayValue: formatTime(rawValue), unit: 'best hold', accent: '#7C6AF5' }
  }
  if (TIMER_COUNT_EXERCISES.has(exerciseId)) {
    return { displayValue: formatTime(rawValue), unit: 'best time', accent: '#7C6AF5' }
  }
  return { displayValue: rawValue, unit: 'reps best', accent: '#E8825A' }
}

/**
 * A small card showing one personal best record.
 *
 * Props:
 *   exerciseId - string
 *   repCount   - number  (seconds for plank/jump_rope, reps for all others)
 */
export default function PersonalBestCard({ exerciseId, repCount }) {
  const ex = EXERCISE_DATA[exerciseId]
  const name = ex ? ex.name : exerciseId.replace(/_/g, ' ')
  const { displayValue, unit, accent } = getDisplay(exerciseId, repCount)
  const iconBg = `${accent}1F`

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: `0 6px 20px ${accent}28` }}
      transition={{ duration: 0.2 }}
      style={{
        background:    'white',
        border:        `1px solid ${accent}28`,
        borderRadius:  14,
        padding:       '14px 16px',
        display:       'flex',
        alignItems:    'center',
        gap:           14,
        fontFamily:    'Inter, sans-serif',
        boxShadow:     '0 2px 8px rgba(0,0,0,0.04)',
        borderLeft:    `3px solid ${accent}`,
      }}
    >
      {/* Icon Container */}
      <div
        style={{
          width:          42,
          height:         42,
          borderRadius:   11,
          background:     iconBg,
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          flexShrink:     0,
        }}
      >
        <ExerciseIcon exerciseId={exerciseId} size={22} color={accent} />
      </div>

      {/* Stats details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span
          style={{
            fontSize:     12,
            fontWeight:   600,
            color:        '#888888',
            textTransform:'uppercase',
            letterSpacing:'0.05em',
            whiteSpace:   'nowrap',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontSize:           20,
            fontWeight:         800,
            color:              accent,
            fontVariantNumeric: 'tabular-nums',
            lineHeight:         1.1,
          }}
        >
          {displayValue}{' '}
          <span style={{ fontSize: 11, fontWeight: 500, color: '#AAAAAA' }}>{unit}</span>
        </span>
      </div>
    </motion.div>
  )
}
