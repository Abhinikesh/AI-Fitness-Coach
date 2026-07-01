// frontend/src/components/StatCard.jsx
import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

/**
 * Reusable stat display card for the top of the dashboard.
 *
 * Props:
 *   label - string
 *   value - string | number
 *   suffix - string (optional)
 *   icon - LucideReact icon component
 *   trend - object (optional) { value: number, isPositive: boolean }
 *   delay - number (optional) animation delay
 */
export default function StatCard({ label, value, suffix, icon: Icon, trend, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      style={{
        background: 'white',
        borderRadius: 16,
        padding: 20,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Top Row: Icon + Label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {Icon && (
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: '#FFF3ED',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E8825A',
              flexShrink: 0,
            }}
          >
            <Icon size={20} />
          </div>
        )}
        <span
          style={{
            fontSize: 13,
            color: '#888888',
            fontWeight: 500,
          }}
        >
          {label}
        </span>
      </div>

      {/* Main Value + Suffix */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <span
          style={{
            fontSize: 32,
            fontWeight: 800,
            color: '#1A1A1A',
            fontVariantNumeric: 'tabular-nums',
            lineHeight: 1.1,
          }}
        >
          {value}
        </span>
        {suffix && (
          <span
            style={{
              fontSize: 14,
              color: '#999999',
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
              background: trend.isPositive ? 'rgba(76,175,125,0.12)' : 'rgba(232,90,90,0.12)',
              color: trend.isPositive ? '#4CAF7D' : '#E85A5A',
              fontSize: 11,
              fontWeight: 600,
              padding: '3px 8px',
              borderRadius: 9999,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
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
