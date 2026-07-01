// frontend/src/components/ExerciseBreakdownChart.jsx
import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts'
import { Dumbbell } from 'lucide-react'
import { EXERCISE_DATA } from '../utils/exerciseData'
import EmptyState from './EmptyState'

// Professional color mapping for different muscle groups
const MUSCLE_GROUP_COLORS = {
  chest: '#E8825A',     // Accent
  legs: '#4CAF7D',      // Green
  core: '#4A90E2',      // Blue
  full_body: '#7B61FF', // Purple
  shoulders: '#F5A623', // Orange
  arms: '#FF5C8A',      // Pink/Red
  back: '#2EC4B6',      // Teal
}

const getMuscleGroupColor = (exerciseId) => {
  const ex = EXERCISE_DATA[exerciseId]
  if (ex && ex.muscleGroup) {
    return MUSCLE_GROUP_COLORS[ex.muscleGroup] || '#CCCCCC'
  }
  return '#CCCCCC'
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    const ex = EXERCISE_DATA[data.id]
    const muscleGroup = ex ? ex.muscleGroup.replace('_', ' ') : ''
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
        <p style={{ margin: 0, fontSize: 13, color: '#1A1A1A', fontWeight: 700 }}>
          {data.name}
        </p>
        <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#E8825A', fontWeight: 600 }}>
          {payload[0].value} reps total
        </p>
        {muscleGroup && (
          <p style={{ margin: '2px 0 0 0', fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Group: {muscleGroup}
          </p>
        )}
      </div>
    )
  }
  return null
}

export default function ExerciseBreakdownChart({ exerciseBreakdown = {} }) {
  // Convert breakdown object to sorted array of top 6 exercises
  const sortedData = Object.entries(exerciseBreakdown)
    .map(([id, reps]) => {
      const ex = EXERCISE_DATA[id]
      return {
        id,
        name: ex ? ex.name : id.replace('_', ' '),
        reps: reps || 0,
      }
    })
    .filter(item => item.reps > 0)
    .sort((a, b) => b.reps - a.reps)
    .slice(0, 6)

  const hasData = sortedData.length > 0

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
          Top Exercises
        </h3>
        <p style={{ fontSize: 12, color: '#888888', margin: '4px 0 0 0' }}>
          Your most performed movements
        </p>
      </div>

      <div style={{ height: 280, width: '100%', position: 'relative' }}>
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sortedData}
              layout="vertical"
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={100}
                tick={{ fontSize: 12, fill: '#555555', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="reps" radius={[0, 8, 8, 0]} maxBarSize={24}>
                {sortedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getMuscleGroupColor(entry.id)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
            <EmptyState
              icon={Dumbbell}
              title="No exercise breakdown"
              description="No exercises completed in this period to display."
            />
          </div>
        )}
      </div>
    </div>
  )
}
