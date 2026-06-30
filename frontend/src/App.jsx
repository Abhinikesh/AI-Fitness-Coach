// frontend/src/App.jsx
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { Toaster } from 'react-hot-toast'

import AuthProvider   from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login          from './pages/Login'
import Exercise       from './pages/Exercise'

// Placeholder page — will be replaced in Part 10
function PlaceholderDashboard() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-4">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
        style={{ background: '#E8825A' }}
      >
        📊
      </div>
      <h1 className="text-2xl font-bold" style={{ color: '#1A1A1A' }}>
        Dashboard
      </h1>
      <p style={{ color: '#888' }}>Coming in Part 10 — you're authenticated! ✅</p>
    </div>
  )
}

// ── App root ──────────────────────────────────────────────────
export default function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      {/*
        BrowserRouter must wrap AuthProvider because AuthProvider
        uses useNavigate() internally.
      */}
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Login />} />

            {/* Protected */}
            <Route
              path="/exercise"
              element={
                <ProtectedRoute>
                  <Exercise />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <PlaceholderDashboard />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>

      {/* Global toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background:  '#FFF8F0',
            color:       '#374151',
            border:      '1px solid #F5ECD7',
            borderRadius: '12px',
            fontFamily:  'Inter, sans-serif',
            fontSize:    '14px',
            boxShadow:   '0 4px 20px rgba(0,0,0,0.08)',
          },
          success: {
            iconTheme: { primary: '#4CAF7D', secondary: '#FFF8F0' },
          },
          error: {
            iconTheme: { primary: '#E85A5A', secondary: '#FFF8F0' },
          },
        }}
      />
    </GoogleOAuthProvider>
  )
}
