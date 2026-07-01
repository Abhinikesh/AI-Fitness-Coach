// frontend/src/components/ModelStatusBadge.jsx
import React from 'react'

/**
 * Small badge showing whether a trained ML model is active or falling back to rules.
 *
 * Props:
 *   isUsingTrainedModel — boolean
 */
export default function ModelStatusBadge({ isUsingTrainedModel }) {
  const dotColor = isUsingTrainedModel ? '#4CAF7D' : '#F5A623'
  const label = isUsingTrainedModel ? 'Trained Model Active' : 'Rule-based Mode'

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        background: 'white',
        borderRadius: 9999,
        padding: '5px 10px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        border: '1px solid rgba(0,0,0,0.04)',
        userSelect: 'none',
        pointerEvents: 'none',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Status dot */}
      <div
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: dotColor,
          flexShrink: 0,
        }}
      />

      {/* Label text */}
      <span
        style={{
          fontSize: 10,
          fontWeight: 600,
          color: '#555555',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </div>
  )
}
