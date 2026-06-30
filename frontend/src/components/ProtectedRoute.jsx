// frontend/src/components/ProtectedRoute.jsx
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-4">
        {/* Spinner */}
        <div
          className="w-12 h-12 rounded-full border-4 border-creamDark animate-spin"
          style={{ borderTopColor: '#E8825A' }}
        />
        <p className="text-sm font-medium" style={{ color: '#888' }}>
          Loading…
        </p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return children
}
