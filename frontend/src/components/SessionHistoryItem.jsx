// frontend/src/components/SessionHistoryItem.jsx
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Trash2, Clock, Repeat } from 'lucide-react'
import ExerciseIcon from './ExerciseIcon'
import { EXERCISE_DATA } from '../utils/exerciseData'

// ── Timer exercises: stored value is seconds, not reps ─────────
const TIMER_EXERCISES       = new Set(['plank', 'side_plank', 'wall_sit'])
const TIMER_COUNT_EXERCISES = new Set(['jump_rope'])

/** Format integer seconds → m:ss */
function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

/**
 * Returns a human-readable label + formatted value for an exercise rep entry.
 * plank/wall_sit/side_plank → "m:ss held"
 * jump_rope                 → "m:ss"
 * others                    → "N reps"
 */
function formatExerciseValue(exerciseId, reps) {
  if (TIMER_EXERCISES.has(exerciseId))       return { text: `${formatTime(reps)} held`, isTimer: true }
  if (TIMER_COUNT_EXERCISES.has(exerciseId)) return { text: `${formatTime(reps)}`,      isTimer: true }
  return { text: `${reps} reps`, isTimer: false }
}

const formatSessionDate = (dateStr) => {
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr

    const now = new Date()
    const isToday = d.toDateString() === now.toDateString()

    const yesterday = new Date()
    yesterday.setDate(now.getDate() - 1)
    const isYesterday = d.toDateString() === yesterday.toDateString()

    const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

    if (isToday) return `Today, ${timeStr}`
    if (isYesterday) return `Yesterday, ${timeStr}`

    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + `, ${timeStr}`
  } catch (e) {
    return dateStr
  }
}

export default function SessionHistoryItem({ session, onDelete, onExpand, isExpanded }) {
  const exerciseCount = session.exercises ? session.exercises.length : 0
  const durationMin   = Math.max(1, Math.round(session.duration / 60))
  const formattedDate = formatSessionDate(session.startTime || session.createdAt)

  return (
    <div
      style={{
        background:    'white',
        borderRadius:  14,
        border:        '1px solid #F0E8DC',
        fontFamily:    'Inter, sans-serif',
        display:       'flex',
        flexDirection: 'column',
        boxShadow:     '0 2px 8px rgba(0,0,0,0.04)',
        overflow:      'hidden',
      }}
    >
      {/* Collapsed View / Header */}
      <div
        onClick={onExpand}
        style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          cursor:         'pointer',
          userSelect:     'none',
          padding:        '14px 16px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span
            style={{
              fontSize:   14,
              fontWeight: 700,
              color:      '#1A1A1A',
            }}
          >
            {formattedDate}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                fontSize:           12,
                color:              '#888888',
                fontVariantNumeric: 'tabular-nums',
                display:            'flex',
                alignItems:         'center',
                gap:                4,
              }}
            >
              <Repeat size={11} />
              {exerciseCount} exercise{exerciseCount !== 1 ? 's' : ''}
            </span>
            <span style={{ color: '#DDD' }}>·</span>
            <span
              style={{
                fontSize:           12,
                color:              '#E8825A',
                fontVariantNumeric: 'tabular-nums',
                fontWeight:         600,
                display:            'flex',
                alignItems:         'center',
                gap:                4,
              }}
            >
              {session.totalReps} reps
            </span>
            <span style={{ color: '#DDD' }}>·</span>
            <span
              style={{
                fontSize:   12,
                color:      '#888888',
                display:    'flex',
                alignItems: 'center',
                gap:        4,
              }}
            >
              <Clock size={11} />
              {durationMin} min
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isExpanded ? (
            <ChevronUp size={18} color="#888" />
          ) : (
            <ChevronDown size={18} color="#888" />
          )}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            aria-label="Delete workout session"
            style={{
              background: 'none',
              border:     'none',
              padding:    4,
              cursor:     'pointer',
              color:      '#CCCCCC',
              display:    'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#E85A5A')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#CCCCCC')}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Expanded View */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div
              style={{
                borderTop: '1px solid #F5EEE6',
                padding:   '12px 16px 14px',
                display:   'flex',
                flexWrap:  'wrap',
                gap:       '8px 10px',
              }}
            >
              {session.exercises && session.exercises.map((ex, i) => {
                const item = EXERCISE_DATA[ex.exerciseId]
                const name = item ? item.name : ex.exerciseId.replace(/_/g, ' ')
                const { text: valueText, isTimer } = formatExerciseValue(ex.exerciseId, ex.reps)
                const accent = isTimer ? '#7C6AF5' : '#E8825A'
                const accentBg = `${accent}12`

                return (
                  <div
                    key={`${ex.exerciseId}-${i}`}
                    style={{
                      display:    'flex',
                      alignItems: 'center',
                      gap:        8,
                      fontSize:   13,
                      color:      '#555555',
                      background: accentBg,
                      padding:    '6px 12px',
                      borderRadius: 10,
                      border:     `1px solid ${accent}20`,
                    }}
                  >
                    <ExerciseIcon exerciseId={ex.exerciseId} size={18} color={accent} />
                    <span>
                      <strong style={{ color: '#1A1A1A' }}>{name}</strong>
                      {': '}
                      <span style={{ color: accent, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                        {valueText}
                      </span>
                    </span>
                    {ex.formAccuracy !== undefined && (
                      <span
                        style={{
                          fontSize:   10,
                          color:      '#888',
                          background: 'white',
                          padding:    '1px 5px',
                          borderRadius: 4,
                          border:     '1px solid #F0E8DC',
                        }}
                      >
                        {ex.formAccuracy}% accuracy
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
