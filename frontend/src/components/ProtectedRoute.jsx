import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Ye component check karta hai ki user login hai ya nahi. Agar login nahi hai, toh use access nahi dega
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  // Jab tak auth checking ho rahi hai, tab tak loading state show hogi
  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-4">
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

  // User logged in nahi hai toh use sidhe login (home) page par bhej do
  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return children
}
