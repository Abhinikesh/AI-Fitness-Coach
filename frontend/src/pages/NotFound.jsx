// frontend/src/pages/NotFound.jsx
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

export default function NotFound() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const handleGoHome = () => {
    if (isAuthenticated) {
      navigate('/exercise')
    } else {
      navigate('/')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        height: '100vh',
        width: '100vw',
        background: '#FFF8F0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, sans-serif',
        textAlign: 'center',
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      {/* 404 Decorative Background Label */}
      <h1
        style={{
          fontSize: 96,
          fontWeight: 900,
          color: '#F0E8DC',
          margin: 0,
          lineHeight: 1,
          letterSpacing: '-0.04em',
          userSelect: 'none',
        }}
      >
        404
      </h1>

      {/* Heading Overlapping */}
      <h2
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: '#1A1A1A',
          marginTop: -20,
          marginDouble: 0,
          margin: 0,
          position: 'relative',
          zIndex: 1,
        }}
      >
        Page not found
      </h2>

      {/* Subtext */}
      <p
        style={{
          color: '#888888',
          fontSize: 14,
          marginTop: 8,
          marginDouble: 0,
          margin: '8px 0 0 0',
        }}
      >
        The page you're looking for doesn't exist.
      </p>

      {/* Action Button */}
      <button
        onClick={handleGoHome}
        style={{
          marginTop: 24,
          padding: '12px 32px',
          borderRadius: 9999,
          background: '#E8825A',
          color: 'white',
          border: 'none',
          fontSize: 15,
          fontWeight: 600,
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(232, 130, 90, 0.25)',
          transition: 'transform 0.2s, background 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = '#d46e47')}
        onMouseLeave={(e) => (e.currentTarget.style.background = '#E8825A')}
      >
        Back to Home
      </button>
    </motion.div>
  )
}
