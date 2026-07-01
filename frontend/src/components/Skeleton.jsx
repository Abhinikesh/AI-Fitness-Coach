// frontend/src/components/Skeleton.jsx
import React from 'react'

/**
 * Reusable base shimmer box.
 */
export function SkeletonBox({ width = '100%', height = '20px', className = '', style = {} }) {
  return (
    <div
      className={className}
      style={{
        width,
        height,
        background: 'linear-gradient(90deg, #F0E8DC 25%, #F5EEE2 50%, #F0E8DC 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite linear',
        borderRadius: 8,
        ...style,
      }}
    />
  )
}

/**
 * Reusable StatCard skeleton.
 */
export function SkeletonCard() {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 16,
        padding: 20,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        boxSizing: 'border-box',
      }}
    >
      <SkeletonBox height="14px" width="60%" />
      <SkeletonBox height="32px" width="80%" style={{ marginTop: 4 }} />
    </div>
  )
}

/**
 * Reusable Stats grid skeleton.
 */
export function SkeletonStatsGrid() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 20,
        marginBottom: 32,
      }}
    >
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  )
}

/**
 * Reusable chart loading card wrapper.
 */
export function SkeletonChart() {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 16,
        padding: 24,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        boxSizing: 'border-box',
      }}
    >
      <SkeletonBox height="16px" width="30%" style={{ marginBottom: 16 }} />
      <SkeletonBox height="280px" width="100%" />
    </div>
  )
}

/**
 * Reusable SessionHistoryItem skeleton.
 */
export function SkeletonHistoryItem() {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 14,
        padding: 16,
        border: '1px solid #F0E8DC',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        boxSizing: 'border-box',
      }}
    >
      <SkeletonBox height="14px" width="40%" />
      <SkeletonBox height="12px" width="70%" />
    </div>
  )
}
