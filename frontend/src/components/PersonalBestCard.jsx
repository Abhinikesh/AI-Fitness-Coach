// frontend/src/components/PersonalBestCard.jsx
import React from 'react'
import { motion } from 'framer-motion'
import ExerciseIcon from './ExerciseIcon'
import { EXERCISE_DATA } from '../utils/exerciseData'

/**
 * A small card showing one personal best record.
 *
 * Props:
 *   exerciseId - string
 *   repCount - number
 */
export default function PersonalBestCard({ exerciseId, repCount }) {
  const ex = EXERCISE_DATA[exerciseId]
  const name = ex ? ex.name : exerciseId.replace('_', ' ')

  return (
    <motion.div
      whileHover={{ y: -2, borderColor: '#E8825A' }}
      transition={{ duration: 0.2 }}
      style={{
        background: 'white',
        border: '1px solid #F0E8DC',
        borderRadius: 14,
        padding: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        fontFamily: 'Inter, sans-serif',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
      }}
    >
      {/* Icon Container */}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: '#FFF3ED',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <ExerciseIcon exerciseId={exerciseId} size={24} color="#E8825A" />
      </div>

      {/* Stats details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#1A1A1A',
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: '#E8825A',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {repCount} <span style={{ fontSize: 12, fontWeight: 500, color: '#999999' }}>reps best</span>
        </span>
      </div>
    </motion.div>
  )
}
