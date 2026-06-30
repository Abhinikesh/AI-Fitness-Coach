// frontend/src/components/Spinner.jsx
import React from 'react'

const SIZES = { sm: 24, md: 40, lg: 64 }

/**
 * Reusable loading spinner.
 *
 * Props:
 *   size  — 'sm' | 'md' | 'lg'  (default 'md')
 *   color — CSS color string      (default '#E8825A')
 *   text  — optional label below the spinner
 */
export default function Spinner({ size = 'md', color = '#E8825A', text }) {
  const px     = SIZES[size] ?? SIZES.md
  const stroke = Math.max(2, px * 0.1)   // proportional stroke width

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}
      role="status"
      aria-label={text || 'Loading'}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 50 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ animation: 'spin 0.8s linear infinite' }}
        aria-hidden="true"
      >
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        {/* Track ring */}
        <circle
          cx="25" cy="25" r="20"
          stroke={color}
          strokeWidth={stroke}
          opacity={0.15}
        />
        {/* Spinning arc */}
        <circle
          cx="25" cy="25" r="20"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray="80 45"
          style={{ transformOrigin: 'center' }}
        />
      </svg>

      {text && (
        <p
          style={{
            color:      '#999999',
            fontSize:   '14px',
            fontFamily: 'Inter, sans-serif',
            margin:     0,
          }}
        >
          {text}
        </p>
      )}
    </div>
  )
}
