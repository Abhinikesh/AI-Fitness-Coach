// frontend/src/components/ExercisePanel.jsx
import React from 'react'
import { AnimatePresence } from 'framer-motion'

import ExerciseBox from './ExerciseBox'
import { EXERCISE_DATA, SIDE_ASSIGNMENT } from '../utils/exerciseData'

/**
 * Fixed side panel that renders ExerciseBox cards for the correct side.
 *
 * Props:
 *   side             — 'left' | 'right'
 *   activeExercises  — array of { exerciseId, reps, isActive }
 */
export default function ExercisePanel({ side = 'left', activeExercises = [] }) {
  // Filter to only the exercises assigned to this panel side
  const panelItems = activeExercises.filter(
    (item) => SIDE_ASSIGNMENT(item.exerciseId) === side
  )

  return (
    <aside
      aria-label={`${side === 'left' ? 'Left' : 'Right'} exercise panel`}
      style={{
        position:         'fixed',
        top:              72,    // navbar height (64px) + 8px gap
        bottom:           72,    // status bar height (64px) + 8px gap
        [side]:           12,
        width:            160,
        zIndex:           30,    // below status bar (40) so bar stays on top
        display:          'flex',
        flexDirection:    'column',
        gap:              12,
        padding:          '4px 6px',
        overflowY:        'auto',
        overflowX:        'hidden',
        // Hide scrollbar completely
        scrollbarWidth:   'none',
        msOverflowStyle:  'none',
        pointerEvents:    panelItems.length === 0 ? 'none' : 'auto',
      }}
    >
      {/* Hide WebKit scrollbar via inline style (Chrome/Safari) */}
      <style>{`
        aside[aria-label$="exercise panel"]::-webkit-scrollbar { display: none; }
      `}</style>

      <AnimatePresence mode="popLayout">
        {panelItems.map((item, index) => {
          const exercise = EXERCISE_DATA[item.exerciseId]
          if (!exercise) return null

          return (
            <ExerciseBox
              key={item.exerciseId}
              exercise={exercise}
              reps={item.reps}
              isActive={item.isActive}
              side={side}
              index={index}
            />
          )
        })}
      </AnimatePresence>
    </aside>
  )
}
