// frontend/src/components/ExerciseGridOverlay.jsx
import React from 'react'
import { motion } from 'framer-motion'
import AnimatedExerciseBox from './AnimatedExerciseBox'
import { EXERCISE_DATA } from '../utils/exerciseData'

/**
 * ExerciseGridOverlay renders 14 exercise cards as an overlay inside the webcam card.
 *
 * Left zone  (7): pushups, squats, jumping_jacks, mountain_climbers | high_knees, lunges, plank
 * Right zone (7): pullups, bicep_curls, russian_twists, leg_raises   | crunches, jump_rope, rotating_toe_touches
 *
 * Props:
 *   activeExercises — array of { exerciseId, reps, isActive, timerSeconds?, jumpCount? }
 *   containerRef    — React ref to the webcam card container
 */
export default function ExerciseGridOverlay({ activeExercises = [], containerRef }) {
  // Left side — inner column 1 (4 items) and column 2 (3 items)
  const leftCol1 = ['pushups', 'squats', 'jumping_jacks', 'mountain_climbers']
  const leftCol2 = ['high_knees', 'lunges', 'plank']

  // Right side — inner column 1 (4 items) and column 2 (3 items)
  const rightCol1 = ['pullups', 'bicep_curls', 'russian_twists', 'leg_raises']
  const rightCol2 = ['crunches', 'jump_rope', 'rotating_toe_touches']

  const getExerciseStatus = (exerciseId) => {
    const found = activeExercises.find((ae) => ae.exerciseId === exerciseId)
    return {
      reps:         found ? found.reps         : 0,
      isActive:     found ? found.isActive     : false,
      timerSeconds: found ? (found.timerSeconds ?? null) : null,
      jumpCount:    found ? (found.jumpCount    ?? null) : null,
    }
  }

  const renderColumn = (ids, colIndex) =>
    ids.map((id, rowIndex) => {
      const { reps, isActive, timerSeconds, jumpCount } = getExerciseStatus(id)
      return (
        <AnimatedExerciseBox
          key={id}
          exerciseId={id}
          reps={reps}
          isActive={isActive}
          timerSeconds={timerSeconds}
          jumpCount={jumpCount}
          position={{ row: rowIndex, col: colIndex }}
          animatedMediaUrl={EXERCISE_DATA[id]?.animatedMediaUrl || null}
        />
      )
    })

  return (
    <div
      style={{
        position:      'absolute',
        top:           0,
        left:          0,
        right:         0,
        bottom:        0,
        pointerEvents: 'none',
        zIndex:        10,
      }}
    >
      <motion.div layout style={{ position: 'relative', width: '100%', height: '100%' }}>

        {/* ── LEFT ZONE: 2 sub-columns ── */}
        <div
          style={{
            position: 'absolute',
            left:     8,
            top:      70,
            bottom:   70,
            width:    280,
            display:  'flex',
            flexDirection: 'row',
            gap:      8,
          }}
        >
          {/* Left col 1 — 4 items */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              height: 'calc(100% - 0px)',
              flex: 1,
            }}
          >
            {renderColumn(leftCol1, 0)}
          </div>
          {/* Left col 2 — 3 items */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              height: 'calc(100% - 0px)',
              flex: 1,
            }}
          >
            {renderColumn(leftCol2, 1)}
          </div>
        </div>

        {/* ── RIGHT ZONE: 2 sub-columns ── */}
        <div
          style={{
            position: 'absolute',
            right:    8,
            top:      70,
            bottom:   70,
            width:    280,
            display:  'flex',
            flexDirection: 'row',
            gap:      8,
          }}
        >
          {/* Right col 2 — 3 items (inner) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              height: 'calc(100% - 0px)',
              flex: 1,
            }}
          >
            {renderColumn(rightCol2, 1)}
          </div>
          {/* Right col 1 — 4 items (outer) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              height: 'calc(100% - 0px)',
              flex: 1,
            }}
          >
            {renderColumn(rightCol1, 0)}
          </div>
        </div>

      </motion.div>
    </div>
  )
}
