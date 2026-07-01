// frontend/src/components/ErrorBoundary.jsx
import React from 'react'
import { AlertTriangle } from 'lucide-react'

/**
 * React Error Boundary class component.
 * Catches rendering crashes and displays a professional fallback page.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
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
            padding: 24,
            boxSizing: 'border-box',
          }}
        >
          {/* Warn Icon */}
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'rgba(232, 90, 90, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E85A5A',
              marginBottom: 20,
            }}
          >
            <AlertTriangle size={48} />
          </div>

          {/* Heading */}
          <h2
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: '#1A1A1A',
              margin: 0,
            }}
          >
            Something went wrong
          </h2>

          {/* Subtext */}
          <p
            style={{
              color: '#888888',
              fontSize: 14,
              marginTop: 8,
              margin: '8px 0 0 0',
              maxWidth: 320,
              lineHeight: 1.5,
            }}
          >
            We hit an unexpected error. Try refreshing the page.
          </p>

          {/* Action Button */}
          <button
            onClick={() => window.location.reload()}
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
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#d46e47')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#E8825A')}
          >
            Refresh Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
