// frontend/src/components/Avatar.jsx
import React, { useState } from 'react'

const SIZES = { sm: 32, md: 40, lg: 56, xl: 80 }

/**
 * Returns up to two initials from a full name string.
 * "John Doe" → "JD"   "Alice" → "A"   "" → "?"
 */
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * Reusable avatar component.
 *
 * Props:
 *   src       — image URL (optional)
 *   name      — user's full name (used for initials fallback + alt text)
 *   size      — 'sm' (32) | 'md' (40) | 'lg' (56) | 'xl' (80)
 *   className — extra Tailwind / CSS classes
 */
export default function Avatar({ src, name = '', size = 'md', className = '' }) {
  const [loaded, setLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)

  const px = SIZES[size] ?? SIZES.md

  const baseStyle = {
    width:          px,
    height:         px,
    minWidth:       px,
    borderRadius:   '50%',
    border:         '2px solid white',
    overflow:       'hidden',
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    flexShrink:     0,
    position:       'relative',
  }

  const initialsStyle = {
    ...baseStyle,
    background:  '#E8825A',
    fontSize:    Math.round(px * 0.35),
    color:       'white',
    fontWeight:  700,
    fontFamily:  'Inter, sans-serif',
    userSelect:  'none',
  }

  // ── Image avatar ──────────────────────────────────────────────
  if (src && !imgError) {
    return (
      <div style={baseStyle} className={className}>
        {/* Initials shown while image loads */}
        {!loaded && (
          <div style={{ ...initialsStyle, border: 'none', position: 'absolute', inset: 0 }}>
            {getInitials(name)}
          </div>
        )}
        <img
          src={src}
          alt={name || 'User avatar'}
          style={{
            width:      '100%',
            height:     '100%',
            objectFit:  'cover',
            display:    loaded ? 'block' : 'none',
            opacity:    loaded ? 1 : 0,
            transition: 'opacity 0.25s ease',
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setImgError(true)}
        />
      </div>
    )
  }

  // ── Initials fallback ─────────────────────────────────────────
  return (
    <div
      style={initialsStyle}
      className={className}
      aria-label={name || 'User avatar'}
      role="img"
    >
      {getInitials(name)}
    </div>
  )
}
