// frontend/src/components/EmptyState.jsx
import React from 'react'

/**
 * Reusable empty state component.
 *
 * Props:
 *   icon - LucideReact icon component
 *   title - string
 *   description - string
 */
export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {Icon && (
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: '#FFF3ED',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#E8825A',
          }}
        >
          <Icon size={28} />
        </div>
      )}

      <h3
        style={{
          fontSize: 16,
          fontWeight: 700,
          color: '#1A1A1A',
          marginTop: 16,
          marginDouble: 0,
          margin: 0,
        }}
      >
        {title}
      </h3>

      {description && (
        <p
          style={{
            fontSize: 13,
            color: '#888888',
            marginTop: 6,
            maxWidth: 280,
            lineHeight: 1.5,
            margin: '6px 0 0 0',
          }}
        >
          {description}
        </p>
      )}
    </div>
  )
}
