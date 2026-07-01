// frontend/src/App.jsx
import React from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { Toaster } from 'react-hot-toast'
import { AnimatePresence } from 'framer-motion'

import AuthProvider   from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login          from './pages/Login'
import Exercise       from './pages/Exercise'
import Dashboard      from './pages/Dashboard'
import NotFound       from './pages/NotFound'
import PageTransition from './components/PageTransition'

/**
 * Split route component to call useLocation safely inside BrowserRouter context.
 */
function AppRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public */}
        <Route
          path="/"
          element={
            <PageTransition>
              <Login />
            </PageTransition>
          }
        />

        {/* Protected */}
        <Route
          path="/exercise"
          element={
            <ProtectedRoute>
              <PageTransition>
                <Exercise />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <PageTransition>
                <Dashboard />
              </PageTransition>
            </ProtectedRoute>
          }
        />

        {/* 404 Catch-all */}
        <Route
          path="*"
          element={
            <PageTransition>
              <NotFound />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  )
}

// ── App root ──────────────────────────────────────────────────
export default function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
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
