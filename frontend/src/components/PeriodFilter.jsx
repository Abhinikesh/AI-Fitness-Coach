// frontend/src/components/PeriodFilter.jsx
import React from 'react'

/**
 * Tab-style period selector for stats filtering.
 *
 * Props:
 *   selected - 'week' | 'month' | 'all'
 *   onChange - callback function
 */
export default function PeriodFilter({ selected = 'week', onChange }) {
  const options = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'all', label: 'All Time' },
  ]

  return (
    <div
      style={{
        display: 'inline-flex',
        background: '#F5F0E8',
        borderRadius: 9999,
        padding: 4,
        alignItems: 'center',
        userSelect: 'none',
      }}
    >
      {options.map((opt) => {
        const isSelected = selected === opt.value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              padding: '8px 18px',
              borderRadius: 9999,
              fontSize: 13,
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              outline: 'none',
              background: isSelected ? 'white' : 'transparent',
              color: isSelected ? '#1A1A1A' : '#888888',
              boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              transition: 'background 0.2s, color 0.2s, box-shadow 0.2s',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
