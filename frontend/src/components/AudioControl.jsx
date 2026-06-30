// frontend/src/components/AudioControl.jsx
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'

/**
 * Mute / unmute toggle button with a speaking pulse ring.
 *
 * Props:
 *   isMuted    — boolean
 *   isSpeaking — boolean
 *   onToggle   — function called on click
 */
export default function AudioControl({ isMuted = false, isSpeaking = false, onToggle }) {
  const iconColor = isMuted
    ? '#999999'
    : isSpeaking
      ? '#E8825A'
      : '#555555'

  return (
    <motion.div
      style={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}
      aria-label={isMuted ? 'Unmute audio coach' : 'Mute audio coach'}
    >
      {/* ── Pulse ring while speaking ───────────────────────── */}
      <AnimatePresence>
        {isSpeaking && !isMuted && (
          <motion.div
            key="pulse-ring"
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position:     'absolute',
              inset:        -3,
              borderRadius: '50%',
              border:       '2px solid #E8825A',
              pointerEvents: 'none',
            }}
          />
        )}
      </AnimatePresence>

      {/* ── Button ─────────────────────────────────────────── */}
      <motion.button
        id="audio-coach-toggle"
        onClick={onToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-pressed={isMuted}
        title={isMuted ? 'Unmute audio coach' : 'Mute audio coach'}
        style={{
          position:       'relative',
          width:          40,
          height:         40,
          borderRadius:   '50%',
          border:         '1.5px solid #F0E8DC',
          background:     isSpeaking && !isMuted ? '#FFF3ED' : 'white',
          boxShadow:      '0 2px 8px rgba(0,0,0,0.06)',
          cursor:         'pointer',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          transition:     'background 0.2s ease',
          zIndex:         1,
        }}
      >
        {isMuted
          ? <VolumeX size={18} color={iconColor} strokeWidth={2} />
          : <Volume2 size={18} color={iconColor} strokeWidth={2} />
        }
      </motion.button>
    </motion.div>
  )
}
