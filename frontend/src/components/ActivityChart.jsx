// frontend/src/components/ActivityChart.jsx
import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'
import { Activity } from 'lucide-react'
import EmptyState from './EmptyState'

const formatDate = (dateStr) => {
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch (e) {
    return dateStr
  }
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div
        style={{
          background: 'white',
          borderRadius: 12,
          padding: 10,
          border: '1px solid #F0E8DC',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <p style={{ margin: 0, fontSize: 11, color: '#888', fontWeight: 600 }}>
          {formatDate(data.date)}
        </p>
        <p style={{ margin: '4px 0 0 0', fontSize: 13, color: '#1A1A1A', fontWeight: 700 }}>
          {payload[0].value} reps
        </p>
        {data.sessions !== undefined && (
          <p style={{ margin: '2px 0 0 0', fontSize: 11, color: '#E8825A', fontWeight: 600 }}>
            {data.sessions} session{data.sessions !== 1 ? 's' : ''}
          </p>
        )}
      </div>
    )
  }
  return null
}

export default function ActivityChart({ data = [] }) {
  const hasData = data && data.length > 0 && data.some(d => d.reps > 0)

  // Format data for chart display ticks
  const chartData = data.map(item => ({
    ...item,
    formattedDate: formatDate(item.date)
  }))

  return (
    <div
      style={{
        background: 'white',
        borderRadius: 16,
        padding: 24,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        fontFamily: 'Inter, sans-serif',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A', margin: 0 }}>
          Activity
        </h3>
        <p style={{ fontSize: 12, color: '#888888', margin: '4px 0 0 0' }}>
          Reps performed over time
        </p>
      </div>

      <div style={{ height: 280, width: '100%', position: 'relative' }}>
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0E8DC" vertical={false} />
              <XAxis
                dataKey="formattedDate"
                tick={{ fontSize: 11, fill: '#999999' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#999999' }}
                axisLine={false}
                tickLine={false}
                width={30}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(240, 232, 220, 0.4)' }} />
              <Bar
                dataKey="reps"
                fill="#E8825A"
                radius={[8, 8, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
            <EmptyState
              icon={Activity}
              title="No activity recorded"
              description="No reps performed in this selected period."
            />
          </div>
        )}
      </div>
    </div>
  )
}
