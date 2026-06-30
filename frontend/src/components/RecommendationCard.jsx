// frontend/src/components/RecommendationCard.jsx
import React from 'react'
import { motion } from 'framer-motion'
import { DIFFICULTY_COLOR } from '../utils/exerciseData'
import ExerciseIcon from './ExerciseIcon'

/**
 * A single exercise recommendation card.
 *
 * Props:
 *   exercise  — full exercise object from EXERCISE_DATA
 *   reason    — string explaining the recommendation
 *   onSelect  — callback(exerciseId) when card is clicked
 *   index     — position in list (used for stagger delay)
 */
export default function RecommendationCard({ exercise, reason, onSelect, index = 0 }) {
  const [hovered, setHovered] = React.useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3, ease: 'easeOut' }}
      onClick={() => onSelect(exercise.id)}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      style={{
        display:         'flex',
        alignItems:      'center',
        gap:             14,
        padding:         '14px 16px',
        background:      hovered ? '#FFFAF6' : 'white',
        border:          `1.5px solid ${hovered ? '#E8825A' : '#F0E8DC'}`,
        borderRadius:    16,
        cursor:          'pointer',
        transition:      'background 0.18s, border-color 0.18s',
        userSelect:      'none',
      }}
    >
      {/* ── Left: animated icon container ───────────────────── */}
      <div
        style={{
          flexShrink:    0,
          width:         64,
          height:        64,
          borderRadius:  14,
          background:    '#FFF3ED',
          display:       'flex',
          alignItems:    'center',
          justifyContent:'center',
        }}
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{
            duration:   2,
            repeat:     Infinity,
            ease:       'easeInOut',
          }}
        >
          <ExerciseIcon exerciseId={exercise.id} size={36} color="#E8825A" />
        </motion.div>
      </div>

      {/* ── Right: info column ───────────────────────────────── */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Name */}
        <p style={{
          margin:      0,
          fontSize:    15,
          fontWeight:  700,
          color:       '#1A1A1A',
          fontFamily:  'Inter, sans-serif',
          whiteSpace:  'nowrap',
          overflow:    'hidden',
          textOverflow:'ellipsis',
        }}>
          {exercise.name}
        </p>

        {/* Difficulty badge */}
        <div style={{ marginTop: 4 }}>
          <span style={{
            display:        'inline-block',
            fontSize:        10,
            fontWeight:      700,
            color:           'white',
            background:      DIFFICULTY_COLOR[exercise.difficulty] ?? '#999',
            padding:         '2px 8px',
            borderRadius:    9999,
            textTransform:   'capitalize',
            fontFamily:      'Inter, sans-serif',
            letterSpacing:   '0.03em',
          }}>
            {exercise.difficulty}
          </span>
        </div>

        {/* Reason */}
        <p style={{
          margin:     '6px 0 0',
          fontSize:    12,
          color:       '#888',
          fontFamily:  'Inter, sans-serif',
          lineHeight:  1.4,
        }}>
          {reason}
        </p>

        {/* Reps suggestion */}
        <p style={{
          margin:     '3px 0 0',
          fontSize:    11,
          color:       '#BBBBBB',
          fontFamily:  'Inter, sans-serif',
        }}>
          {exercise.minRepsForSession} rep{exercise.minRepsForSession !== 1 ? 's' : ''} suggested
        </p>
      </div>

      {/* ── Right chevron indicator ──────────────────────────── */}
      <motion.div
        animate={{ x: hovered ? 2 : 0 }}
        transition={{ duration: 0.15 }}
        style={{ flexShrink: 0, color: hovered ? '#E8825A' : '#DDDDDD' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </motion.div>
    </motion.div>
  )
}
