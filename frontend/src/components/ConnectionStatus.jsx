// frontend/src/components/ConnectionStatus.jsx
import React from 'react'
import { motion } from 'framer-motion'

const STATUS_CONFIG = {
  connecting:   { color: '#F5A623', label: 'Connecting...',    pulse: true  },
  connected:    { color: '#4CAF7D', label: 'AI Connected',     pulse: true  },
  disconnected: { color: '#CCCCCC', label: 'Disconnected',     pulse: false },
  error:        { color: '#E85A5A', label: 'Connection Error', pulse: false },
}

/**
 * Small pill indicator showing WebSocket connection state.
 *
 * Props:
 *   status — 'connecting' | 'connected' | 'disconnected' | 'error'
 */
export default function ConnectionStatus({ status = 'disconnected' }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.disconnected

  return (
    <div
      aria-live="polite"
      aria-label={`AI connection status: ${config.label}`}
      style={{
        display:      'flex',
        alignItems:   'center',
        gap:          6,
        background:   'white',
        borderRadius: 9999,
        padding:      '6px 12px',
        boxShadow:    '0 2px 8px rgba(0,0,0,0.10)',
        border:       '1px solid rgba(0,0,0,0.04)',
        userSelect:   'none',
        pointerEvents:'none',
        fontFamily:   'Inter, sans-serif',
      }}
    >
      {/* Status dot */}
      {config.pulse ? (
        <motion.div
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width:        8,
            height:       8,
            borderRadius: '50%',
            background:   config.color,
            flexShrink:   0,
          }}
        />
      ) : (
        <div
          style={{
            width:        8,
            height:       8,
            borderRadius: '50%',
            background:   config.color,
            flexShrink:   0,
          }}
        />
      )}

      {/* Status text */}
      <span
        style={{
          fontSize:   11,
          fontWeight: 600,
          color:      '#555555',
          whiteSpace: 'nowrap',
        }}
      >
        {config.label}
      </span>
    </div>
  )
}
