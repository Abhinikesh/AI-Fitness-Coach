// frontend/src/components/SessionHistoryItem.jsx
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import ExerciseIcon from './ExerciseIcon'
import { EXERCISE_DATA } from '../utils/exerciseData'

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
  const durationMin = Math.max(1, Math.round(session.duration / 60))
  const formattedDate = formatSessionDate(session.startTime || session.createdAt)

  return (
    <div
      style={{
        background: 'white',
        borderRadius: 14,
        padding: 16,
        border: '1px solid #F0E8DC',
        fontFamily: 'Inter, sans-serif',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Collapsed View / Header */}
      <div
        onClick={onExpand}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#1A1A1A',
            }}
          >
            {formattedDate}
          </span>
          <span
            style={{
              fontSize: 12,
              color: '#888888',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {exerciseCount} exercise{exerciseCount !== 1 ? 's' : ''} · {session.totalReps} reps · {durationMin} min
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isExpanded ? (
            <ChevronUp size={18} color="#999999" />
          ) : (
            <ChevronDown size={18} color="#999999" />
          )}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
            aria-label="Delete workout session"
            style={{
              background: 'none',
              border: 'none',
              padding: 4,
              cursor: 'pointer',
              color: '#CCCCCC',
              display: 'flex',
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
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{
              overflow: 'hidden',
              borderTop: '1px solid #F0E8DC',
              paddingTop: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px 16px',
              }}
            >
              {session.exercises && session.exercises.map((ex, i) => {
                const item = EXERCISE_DATA[ex.exerciseId]
                const name = item ? item.name : ex.exerciseId.replace('_', ' ')
                return (
                  <div
                    key={`${ex.exerciseId}-${i}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13,
                      color: '#555555',
                      background: '#FFF8F0',
                      padding: '6px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(232, 130, 90, 0.08)',
                    }}
                  >
                    <ExerciseIcon exerciseId={ex.exerciseId} size={20} color="#E8825A" />
                    <span>
                      <strong>{name}</strong>: {ex.reps} reps
                    </span>
                    {ex.formAccuracy !== undefined && (
                      <span
                        style={{
                          fontSize: 10,
                          color: '#888',
                          background: 'white',
                          padding: '1px 5px',
                          borderRadius: 4,
                          border: '1px solid #F0E8DC',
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
