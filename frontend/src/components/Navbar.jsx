// frontend/src/components/Navbar.jsx
import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dumbbell, ChevronDown, LayoutDashboard, LogOut, BarChart2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

import { useAuth }     from '../context/AuthContext'
import Avatar          from './Avatar'
import AudioControl    from './AudioControl'

/**
 * Top navigation bar.
 *
 * Props:
 *   isSessionActive — boolean; switches the status pill between Live / Ready states
 *   isMuted         — boolean; current mute state of the audio coach
 *   isSpeaking      — boolean; true while coach is reading aloud
 *   onToggleMute    — function; called when AudioControl is clicked
 */
export default function Navbar({
  isSessionActive = false,
  isMuted         = false,
  isSpeaking      = false,
  onToggleMute,
}) {
  const { user, logout } = useAuth()
  const navigate          = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  // ── Close dropdown on outside click or Escape key ───────────
  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [dropdownOpen])

  const handleLogout = () => {
    setDropdownOpen(false)
    logout()
    toast.success('See you next time!')
  }

  const handleDashboard = () => {
    setDropdownOpen(false)
    navigate('/dashboard')
  }

  return (
    <header
      style={{
        position:       'sticky',
        top:            0,
        zIndex:         50,
        width:          '100%',
        height:         64,
        background:     'white',
        borderBottom:   '1px solid #F0E8DC',
        boxShadow:      '0 2px 12px rgba(0,0,0,0.06)',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        padding:        '0 24px',
        fontFamily:     'Inter, sans-serif',
      }}
    >
      {/* ── LEFT: Argus brand wordmark ─────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Argus icon mark — minimal eye / target motif */}
        <div style={{
          width:          36,
          height:         36,
          borderRadius:   10,
          background:     'linear-gradient(135deg, #E8825A 0%, #D4652A 100%)',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          flexShrink:     0,
          boxShadow:      '0 2px 8px rgba(232,130,90,0.35)',
        }}>
          {/* Eye / lens SVG */}
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <ellipse cx="10" cy="10" rx="8" ry="5.5" stroke="white" strokeWidth="1.6" fill="none"/>
            <circle  cx="10" cy="10" r="2.8"          fill="white" />
            <circle  cx="10" cy="10" r="1.2"          fill="rgba(232,130,90,0.9)" />
          </svg>
        </div>

        {/* Wordmark */}
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span style={{
            fontFamily:    '"Outfit", "Inter", sans-serif',
            fontWeight:    800,
            fontSize:      22,
            letterSpacing: '-0.03em',
            color:         '#1A1A1A',
            whiteSpace:    'nowrap',
          }}>
            {/* Accent "A" */}
            <span style={{
              background:          'linear-gradient(135deg, #E8825A, #D4652A)',
              WebkitBackgroundClip:'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip:      'text',
            }}>A</span>rgus
          </span>
          <span
            className="hidden sm:inline"
            style={{
              fontSize:      9,
              fontWeight:    600,
              letterSpacing: '0.14em',
              color:         '#BBBBBB',
              textTransform: 'uppercase',
              marginTop:     1,
              fontFamily:    'Inter, sans-serif',
            }}
          >
            AI Fitness Coach
          </span>
        </div>
      </div>


      {/* ── CENTER: Session status pill ───────────────────────── */}
      <div
        className="hidden sm:flex"
        style={{
          display:      'flex',
          alignItems:   'center',
          gap:          8,
          background:   'white',
          borderRadius: 9999,
          padding:      '6px 16px',
          boxShadow:    '0 2px 10px rgba(0,0,0,0.07)',
          border:       '1px solid #F0E8DC',
        }}
        aria-live="polite"
      >
        {/* Animated dot */}
        <span
          className={isSessionActive ? 'pulse-dot' : ''}
          style={{
            display:      'inline-block',
            width:        8,
            height:       8,
            borderRadius: '50%',
            background:   isSessionActive ? '#4CAF7D' : '#CCCCCC',
            flexShrink:   0,
            transition:   'background 0.3s ease',
          }}
        />
        <span
          style={{
            fontSize:   13,
            fontWeight: 600,
            color:      isSessionActive ? '#2D7A57' : '#888',
            transition: 'color 0.3s ease',
            whiteSpace: 'nowrap',
          }}
        >
          {isSessionActive ? 'Live Session' : 'Ready to Start'}
        </span>
      </div>

      {/* ── RIGHT: Progress button + Audio control + user avatar + dropdown ───── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>

        {/* Progress / Dashboard button — always visible */}
        <button
          id="navbar-progress-btn"
          onClick={() => navigate('/dashboard')}
          aria-label="View Progress"
          style={{
            display:      'flex',
            alignItems:   'center',
            gap:          6,
            background:   'none',
            border:       '1.5px solid #E8E0D8',
            borderRadius: 10,
            padding:      '6px 12px',
            cursor:       'pointer',
            fontSize:     13,
            fontWeight:   600,
            color:        '#555555',
            fontFamily:   'Inter, sans-serif',
            transition:   'background 0.15s, border-color 0.15s, color 0.15s',
            whiteSpace:   'nowrap',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background    = '#F5F0EA'
            e.currentTarget.style.borderColor   = '#C8B89A'
            e.currentTarget.style.color         = '#1A1A1A'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background    = 'none'
            e.currentTarget.style.borderColor   = '#E8E0D8'
            e.currentTarget.style.color         = '#555555'
          }}
        >
          <BarChart2 size={15} strokeWidth={2} />
          Progress
        </button>

        {/* Audio coach toggle — always visible */}
        <AudioControl
          isMuted={isMuted}
          isSpeaking={isSpeaking}
          onToggle={onToggleMute}
        />

        {/* Avatar + dropdown */}
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            id="navbar-user-menu"
            onClick={() => setDropdownOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
            aria-label="User menu"
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          10,
              background:   'none',
              border:       'none',
              cursor:       'pointer',
              padding:      '4px 8px',
              borderRadius: 12,
              transition:   'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF8F0')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            {/* Avatar with accent border */}
            <div style={{ border: '2px solid #E8825A', borderRadius: '50%' }}>
              <Avatar
                src={user?.avatar || user?.picture}
                name={user?.name || ''}
                size="sm"
              />
            </div>

            {/* User first name */}
            {user?.name && (
              <span
                className="hidden sm:inline"
                style={{
                  fontSize:   14,
                  color:      '#555555',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                }}
              >
                {user.name.split(' ')[0]}
              </span>
            )}

            <ChevronDown
              size={16}
              color="#888"
              style={{
                transition: 'transform 0.2s ease',
                transform:  dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            />
          </button>

          {/* ── Dropdown card ─────────────────────────────────── */}
          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                id="navbar-dropdown"
                role="menu"
                aria-labelledby="navbar-user-menu"
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0,  scale: 1    }}
                exit={{    opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                style={{
                  position:     'absolute',
                  top:          'calc(100% + 8px)',
                  right:        0,
                  minWidth:     200,
                  background:   'white',
                  borderRadius: 12,
                  boxShadow:    '0 8px 32px rgba(0,0,0,0.12)',
                  border:       '1px solid #F0E8DC',
                  overflow:     'hidden',
                  zIndex:       100,
                }}
              >
                {/* User info (non-interactive) */}
                <div style={{ padding: '14px 16px', borderBottom: '1px solid #F5ECD7' }}>
                  <p
                    style={{
                      margin:       0,
                      fontSize:     14,
                      fontWeight:   600,
                      color:        '#1A1A1A',
                      whiteSpace:   'nowrap',
                      overflow:     'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {user?.name || 'User'}
                  </p>
                  <p
                    style={{
                      margin:       '2px 0 0',
                      fontSize:     12,
                      color:        '#888',
                      whiteSpace:   'nowrap',
                      overflow:     'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {user?.email || ''}
                  </p>
                </div>

                {/* Menu items */}
                <div style={{ padding: '6px 0' }}>
                  {/* Dashboard */}
                  <button
                    role="menuitem"
                    onClick={handleDashboard}
                    style={{
                      display:    'flex',
                      alignItems: 'center',
                      gap:        10,
                      width:      '100%',
                      padding:    '10px 16px',
                      background: 'none',
                      border:     'none',
                      cursor:     'pointer',
                      fontSize:   14,
                      color:      '#333333',
                      textAlign:  'left',
                      transition: 'background 0.12s',
                      fontFamily: 'Inter, sans-serif',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF8F0')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                  >
                    <LayoutDashboard size={16} color="#888" strokeWidth={1.8} />
                    Progress
                  </button>

                  {/* Sign Out */}
                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    style={{
                      display:    'flex',
                      alignItems: 'center',
                      gap:        10,
                      width:      '100%',
                      padding:    '10px 16px',
                      background: 'none',
                      border:     'none',
                      cursor:     'pointer',
                      fontSize:   14,
                      color:      '#E85A5A',
                      textAlign:  'left',
                      transition: 'background 0.12s',
                      fontFamily: 'Inter, sans-serif',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF8F0')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                  >
                    <LogOut size={16} color="#E85A5A" strokeWidth={1.8} />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
