// frontend/src/components/StatCard.jsx
import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

/**
 * Reusable stat display card for the top of the dashboard.
 *
 * Props:
 *   label    - string
 *   value    - string | number
 *   suffix   - string (optional)
 *   icon     - LucideReact icon component
 *   accent   - hex color string (optional, default '#E8825A') — tints the icon bg and value
 *   trend    - object (optional) { value: number, isPositive: boolean }
 *   delay    - number (optional) animation delay
 */
export default function StatCard({ label, value, suffix, icon: Icon, accent = '#E8825A', trend, delay = 0 }) {
  // Derive a light tinted background from the accent at 12% opacity
  const iconBg = `${accent}1F`  // hex alpha ~12%

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      style={{
        background:    'white',
        borderRadius:  16,
        padding:       '20px 22px',
        boxShadow:     '0 2px 16px rgba(0,0,0,0.07)',
        display:       'flex',
        flexDirection: 'column',
        gap:           12,
        fontFamily:    'Inter, sans-serif',
        borderTop:     `3px solid ${accent}`,
      }}
    >
      {/* Top Row: Icon + Label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {Icon && (
          <div
            style={{
              width:           38,
              height:          38,
              borderRadius:    10,
              background:      iconBg,
              display:         'flex',
              alignItems:      'center',
              justifyContent:  'center',
              color:           accent,
              flexShrink:      0,
            }}
          >
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
        <span
          style={{
            fontSize:      12,
            color:         '#888888',
            fontWeight:    600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          {label}
        </span>
      </div>

      {/* Main Value + Suffix */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
        <span
          style={{
            fontSize:           34,
            fontWeight:         800,
            color:              accent,
            fontVariantNumeric: 'tabular-nums',
            lineHeight:         1,
          }}
        >
          {value}
        </span>
        {suffix && (
          <span
            style={{
              fontSize:   13,
              color:      '#AAAAAA',
              fontWeight: 500,
            }}
          >
            {suffix}
          </span>
        )}
      </div>

      {/* Trend Indicator */}
      {trend && (
        <div style={{ display: 'flex' }}>
          <div
            style={{
              background:  trend.isPositive ? 'rgba(76,175,125,0.12)' : 'rgba(232,90,90,0.12)',
              color:       trend.isPositive ? '#4CAF7D' : '#E85A5A',
              fontSize:    11,
              fontWeight:  600,
              padding:     '3px 8px',
              borderRadius: 9999,
              display:     'inline-flex',
              alignItems:  'center',
              gap:         4,
            }}
          >
            {trend.isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span>{trend.value}% vs last period</span>
          </div>
        </div>
      )}
    </motion.div>
  )
}
