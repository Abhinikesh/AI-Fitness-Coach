// frontend/src/components/ExerciseGridOverlay.jsx
import React from 'react'
import { motion } from 'framer-motion'
import AnimatedExerciseBox from './AnimatedExerciseBox'

/**
 * ExerciseGridOverlay renders 20 exercise cards as an overlay inside the webcam card.
 *
 * Left zone: Column 1 and Column 2 interleaved in row order.
 * Right zone: Column 3 and Column 4 interleaved in row order.
 *
 * Props:
 *   activeExercises — array of { exerciseId, reps, isActive }
 *   containerRef    — React ref to the webcam card container
 */
export default function ExerciseGridOverlay({ activeExercises = [], containerRef }) {
  // Left zone interleaved exercises
  const leftZoneIds = [
    'pushups',          'squats',
    'jumping_jacks',    'burpees',
    'mountain_climbers', 'high_knees',
    'plank',            'lunges',
    'sit_ups',          'crunches'
  ]

  // Right zone interleaved exercises
  const rightZoneIds = [
    'jump_rope',      'pullups',
    'bicep_curls',    'shoulder_press',
    'dumbbell_rows',  'lateral_raises',
    'leg_raises',     'bicycle_crunches',
    'russian_twists', 'glute_bridges'
  ]

  const getExerciseStatus = (exerciseId) => {
    const found = activeExercises.find((ae) => ae.exerciseId === exerciseId)
    return {
      reps: found ? found.reps : 0,
      isActive: found ? found.isActive : false,
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none', // Allow clicks to pass through to webcam
        zIndex: 10,            // Below overlays (status/badges = 20)
      }}
    >
      <motion.div layout style={{ position: 'relative', width: '100%', height: '100%' }}>
        {/* LEFT ZONE: Left 2 columns x 5 rows */}
        <div
          style={{
            position: 'absolute',
            left: 8,
            top: 72,
            bottom: 72,
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 150px)',
            gap: 6,
            alignContent: 'start',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {leftZoneIds.map((id, index) => {
            const { reps, isActive } = getExerciseStatus(id)
            const row = Math.floor(index / 2)
            const col = index % 2
            return (
              <AnimatedExerciseBox
                key={id}
                exerciseId={id}
                reps={reps}
                isActive={isActive}
                position={{ row, col }}
              />
            )
          })}
        </div>

        {/* RIGHT ZONE: Right 2 columns x 5 rows */}
        <div
          style={{
            position: 'absolute',
            right: 8,
            top: 72,
            bottom: 72,
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 150px)',
            gap: 6,
            alignContent: 'start',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          {rightZoneIds.map((id, index) => {
            const { reps, isActive } = getExerciseStatus(id)
            const row = Math.floor(index / 2)
            const col = index % 2
            return (
              <AnimatedExerciseBox
                key={id}
                exerciseId={id}
                reps={reps}
                isActive={isActive}
                position={{ row, col }}
              />
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
