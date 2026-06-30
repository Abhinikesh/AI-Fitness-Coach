// frontend/src/components/RecommendationPanel.jsx
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import RecommendationCard from './RecommendationCard'

/**
 * Floating recommendation panel — appears center-screen when user is idle.
 *
 * KEY FIX: We separate the centering (plain div with CSS transform) from the
 * entrance animation (inner motion.div with scale/y). Putting framer-motion
 * scale/y and CSS translate(-50%,-50%) on the SAME element causes framer-motion
 * to overwrite the centering transform, pushing the panel off-center.
 *
 * Props:
 *   isVisible         — boolean
 *   recommendations   — array of { exercise, reason }
 *   onSelectExercise  — callback(exerciseId)
 *   onDismiss         — callback()
 */
export default function RecommendationPanel({
  isVisible,
  recommendations = [],
  onSelectExercise,
  onDismiss,
}) {
  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* ── Backdrop (only between navbar and status bar) ──── */}
          <motion.div
            key="rec-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onDismiss}
            style={{
              position:             'fixed',
              top:                  64,   // below navbar
              left:                 0,
              right:                0,
              bottom:               64,   // above status bar
              zIndex:               55,
              background:           'rgba(255, 248, 240, 0.50)',
              backdropFilter:       'blur(5px)',
              WebkitBackdropFilter: 'blur(5px)',
            }}
          />

          {/*
           * ── Centering shell (plain div — no framer-motion on this element) ──
           *
           * top: 50vh = midpoint of full viewport.
           * Both the navbar (64px) and status bar (64px) are equal, so the
           * visual centre of the usable area is exactly at 50vh.
           * translate(-50%,-50%) then pulls the panel up/left by half its own size.
           */}
          <div
            style={{
              position:      'fixed',
              top:           '50vh',
              left:          '50%',
              transform:     'translate(-50%, -50%)',
              zIndex:        60,
              width:         420,
              maxWidth:      'calc(100vw - 32px)',
              // Never taller than the usable area (viewport - navbar - status bar - 32px gap)
              maxHeight:     'calc(100vh - 160px)',
              display:       'flex',
              flexDirection: 'column',
            }}
          >
            {/* ── Animated panel (scale + fade — no translate here) ── */}
            <motion.div
              key="rec-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Exercise recommendations"
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1,    y: 0  }}
              exit={{   opacity: 0, scale: 0.92, y: 10 }}
              transition={{
                duration: 0.30,
                ease:     [0.25, 0.46, 0.45, 0.94],
              }}
              style={{
                background:    'white',
                borderRadius:  24,
                boxShadow:     '0 12px 48px rgba(0, 0, 0, 0.16)',
                fontFamily:    'Inter, sans-serif',
                display:       'flex',
                flexDirection: 'column',
                overflow:      'hidden',  // clips rounded corners on inner scroll
                minHeight:     0,
              }}
            >
              {/* ── Inner padding wrapper ──────────────────────── */}
              <div style={{ padding: '22px 22px 0 22px', flexShrink: 0 }}>
                {/* Header row */}
                <div style={{
                  display:        'flex',
                  alignItems:     'flex-start',
                  justifyContent: 'space-between',
                  gap:            12,
                }}>
                  <div>
                    <h2 style={{
                      margin:     0,
                      fontSize:   19,
                      fontWeight: 700,
                      color:      '#1A1A1A',
                      lineHeight: 1.2,
                    }}>
                      Time to move?
                    </h2>
                    <p style={{
                      margin:     '4px 0 0',
                      fontSize:   13,
                      color:      '#888',
                      lineHeight: 1.4,
                    }}>
                      Here are a few exercises to get you going
                    </p>
                  </div>

                  {/* Close button */}
                  <motion.button
                    onClick={onDismiss}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label="Dismiss recommendations"
                    style={{
                      flexShrink:     0,
                      width:          32,
                      height:         32,
                      borderRadius:   9999,
                      border:         'none',
                      background:     'transparent',
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      cursor:         'pointer',
                      color:          '#999',
                      transition:     'background 0.15s',
                      marginTop:      2,
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#F5F0E8')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <X size={18} strokeWidth={2.2} />
                  </motion.button>
                </div>

                {/* Divider */}
                <div style={{ height: 1, background: '#F5ECD7', margin: '14px 0' }} />
              </div>

              {/* ── Scrollable cards (flex-grow, scrolls within panel) ── */}
              <div style={{
                display:         'flex',
                flexDirection:   'column',
                gap:             10,
                overflowY:       'auto',
                overflowX:       'hidden',
                flex:            1,
                minHeight:       0,
                padding:         '0 22px',
                // Hide scrollbar
                scrollbarWidth:  'none',
                msOverflowStyle: 'none',
              }}>
                {recommendations.map(({ exercise, reason }, i) => (
                  <RecommendationCard
                    key={exercise.id}
                    exercise={exercise}
                    reason={reason}
                    onSelect={onSelectExercise}
                    index={i}
                  />
                ))}

                {recommendations.length === 0 && (
                  <p style={{ textAlign: 'center', color: '#AAA', fontSize: 13, padding: '12px 0' }}>
                    No recommendations available right now
                  </p>
                )}
              </div>

              {/* ── Dismiss link (pinned bottom, never scrolls away) ── */}
              <div style={{ padding: '12px 22px 18px', textAlign: 'center', flexShrink: 0 }}>
                <button
                  onClick={onDismiss}
                  style={{
                    background:     'none',
                    border:         'none',
                    cursor:         'pointer',
                    fontSize:       13,
                    color:          '#BBBBBB',
                    fontFamily:     'Inter, sans-serif',
                    padding:        '4px 8px',
                    borderRadius:   6,
                    textDecoration: 'none',
                    transition:     'color 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color          = '#888'
                    e.currentTarget.style.textDecoration = 'underline'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color          = '#BBBBBB'
                    e.currentTarget.style.textDecoration = 'none'
                  }}
                >
                  Maybe later
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
