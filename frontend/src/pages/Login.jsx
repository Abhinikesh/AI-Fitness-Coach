// frontend/src/pages/Login.jsx
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

// ── Feature pills ─────────────────────────────────────────────
const FEATURES = [
  { icon: '🎯', label: 'Real-time counting' },
  { icon: '🎤', label: 'Voice coaching'     },
  { icon: '📊', label: 'Progress tracking'  },
  { icon: '🤸', label: '30+ exercises'      },
]

// ── Trust badges ──────────────────────────────────────────────
const BADGES = [
  { icon: '🔒', label: 'Secure'    },
  { icon: '⚡', label: 'Real-time' },
  { icon: '🆓', label: 'Free'      },
]

// ── Exercise SVG illustration ─────────────────────────────────
function ExerciseIllustration() {
  return (
    <svg
      viewBox="0 0 420 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-md mx-auto"
      aria-label="Person performing exercise"
    >
      {/* ── Background blob ── */}
      <ellipse cx="210" cy="300" rx="160" ry="28" fill="#F5ECD7" opacity="0.7" />

      {/* ── Dumbbell (left) ── */}
      <rect x="30" y="155" width="80" height="10" rx="5" fill="#E8825A" opacity="0.35" />
      <rect x="22"  y="148" width="16" height="24" rx="6" fill="#E8825A" opacity="0.5" />
      <rect x="102" y="148" width="16" height="24" rx="6" fill="#E8825A" opacity="0.5" />

      {/* ── Dumbbell (right) ── */}
      <rect x="310" y="155" width="80" height="10" rx="5" fill="#E8825A" opacity="0.35" />
      <rect x="302" y="148" width="16" height="24" rx="6" fill="#E8825A" opacity="0.5" />
      <rect x="382" y="148" width="16" height="24" rx="6" fill="#E8825A" opacity="0.5" />

      {/* ── Body — torso ── */}
      <rect x="183" y="130" width="54" height="70" rx="18" fill="#E8825A" />

      {/* ── Head ── */}
      <circle cx="210" cy="105" r="30" fill="#F5C5A3" />
      {/* Hair */}
      <path d="M182 98 Q210 72 238 98" stroke="#C96644" strokeWidth="10" strokeLinecap="round" fill="none" />
      {/* Eyes */}
      <circle cx="199" cy="103" r="4" fill="#1A1A1A" />
      <circle cx="221" cy="103" r="4" fill="#1A1A1A" />
      {/* Smile */}
      <path d="M200 116 Q210 124 220 116" stroke="#C96644" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* ── Left arm (raised with dumbbell) ── */}
      <line x1="183" y1="148" x2="120" y2="162" stroke="#F5C5A3" strokeWidth="20" strokeLinecap="round" />
      <line x1="120" y1="162" x2="110" y2="160" stroke="#F5C5A3" strokeWidth="16" strokeLinecap="round" />

      {/* ── Right arm (raised with dumbbell) ── */}
      <line x1="237" y1="148" x2="300" y2="162" stroke="#F5C5A3" strokeWidth="20" strokeLinecap="round" />
      <line x1="300" y1="162" x2="310" y2="160" stroke="#F5C5A3" strokeWidth="16" strokeLinecap="round" />

      {/* ── Left leg ── */}
      <line x1="196" y1="200" x2="180" y2="265" stroke="#F5C5A3" strokeWidth="22" strokeLinecap="round" />
      <line x1="180" y1="265" x2="165" y2="288" stroke="#F5C5A3" strokeWidth="18" strokeLinecap="round" />
      {/* Shoe */}
      <ellipse cx="158" cy="292" rx="20" ry="10" fill="#C96644" />

      {/* ── Right leg ── */}
      <line x1="224" y1="200" x2="240" y2="265" stroke="#F5C5A3" strokeWidth="22" strokeLinecap="round" />
      <line x1="240" y1="265" x2="255" y2="288" stroke="#F5C5A3" strokeWidth="18" strokeLinecap="round" />
      {/* Shoe */}
      <ellipse cx="262" cy="292" rx="20" ry="10" fill="#C96644" />

      {/* ── Rep counter badge ── */}
      <rect x="290" y="62" width="100" height="44" rx="12" fill="white" filter="url(#shadow)" />
      <text x="340" y="82" textAnchor="middle" fill="#E8825A" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">REPS</text>
      <text x="340" y="98" textAnchor="middle" fill="#1A1A1A" fontSize="18" fontWeight="800" fontFamily="Inter, sans-serif">24</text>

      {/* ── Form badge ── */}
      <rect x="30" y="62" width="110" height="44" rx="12" fill="white" filter="url(#shadow)" />
      <text x="85" y="82" textAnchor="middle" fill="#4CAF7D" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">FORM</text>
      <text x="85" y="98" textAnchor="middle" fill="#1A1A1A" fontSize="14" fontWeight="700" fontFamily="Inter, sans-serif">Perfect! ✓</text>

      {/* ── Decorative dots ── */}
      <circle cx="60"  cy="30"  r="5" fill="#E8825A" opacity="0.3" />
      <circle cx="80"  cy="48"  r="3" fill="#E8825A" opacity="0.2" />
      <circle cx="350" cy="30"  r="5" fill="#E8825A" opacity="0.3" />
      <circle cx="370" cy="48"  r="3" fill="#E8825A" opacity="0.2" />

      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.08" />
        </filter>
      </defs>
    </svg>
  )
}

// ── Google button (custom render) ────────────────────────────
function GoogleButton({ onSuccess, onError }) {
  return (
    <GoogleLogin
      onSuccess={onSuccess}
      onError={onError}
      useOneTap={false}
      render={(renderProps) => (
        <button
          onClick={renderProps.onClick}
          disabled={renderProps.disabled}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-pill
                     bg-white font-medium text-base transition-all duration-200
                     hover:bg-cream focus:outline-none focus:ring-2 focus:ring-accent/40
                     disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            border:   '1.5px solid #E0D5C8',
            color:    '#1A1A1A',
            fontSize: '16px',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#E8825A')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E0D5C8')}
        >
          {/* Google G logo */}
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            <path fill="none" d="M0 0h48v48H0z"/>
          </svg>
          Continue with Google
        </button>
      )}
    />
  )
}

// ── Divider ───────────────────────────────────────────────────
function Divider() {
  return (
    <div className="flex items-center gap-3 my-1">
      <div className="flex-1 h-px bg-creamDark" />
      <span className="text-xs font-medium" style={{ color: '#BBB' }}>or</span>
      <div className="flex-1 h-px bg-creamDark" />
    </div>
  )
}

// ── Main Login page ───────────────────────────────────────────
export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/exercise', { replace: true })
    }
  }, [isAuthenticated, navigate])

  // ── Google sign-in success handler ────────────────────────
  const handleGoogleSuccess = async (credentialResponse) => {
    const loadingToast = toast.loading('Signing you in…')
    try {
      const { data } = await api.post('/api/auth/google', {
        credential: credentialResponse.credential,
      })

      login(data.token, data.user)
      toast.dismiss(loadingToast)
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`)
      navigate('/exercise', { replace: true })
    } catch (err) {
      toast.dismiss(loadingToast)
      console.error('Google login failed:', err)
      const errMsg = err.response?.data?.message || err.message || 'Unknown backend error'
      toast.error(`Sign in failed (Backend): ${errMsg}`)
    }
  }

  const handleGoogleError = (err) => {
    console.error('Google OAuth client-side error:', err)
    toast.error('Sign in failed (Google OAuth client error). Check console/network.')
  }

  // ── Animation variants ────────────────────────────────────
  const fadeUp = {
    hidden:  { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0  },
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-5 sm:p-8"
      style={{ background: '#FFF8F0' }}
    >
      <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center gap-8 lg:gap-16">

        {/* ══ LEFT SIDE ════════════════════════════════════════ */}
        <motion.div
          className="flex-1 w-full flex flex-col gap-8"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
        >
          {/* Argus wordmark above heading */}
          <motion.div variants={fadeUp}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'linear-gradient(135deg, #E8825A 0%, #D4652A 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(232,130,90,0.35)',
              }}>
                <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
                  <ellipse cx="10" cy="10" rx="8" ry="5.5" stroke="white" strokeWidth="1.6" fill="none"/>
                  <circle cx="10" cy="10" r="2.8" fill="white"/>
                  <circle cx="10" cy="10" r="1.2" fill="rgba(232,130,90,0.9)"/>
                </svg>
              </div>
              <span style={{
                fontFamily: '"Outfit", "Inter", sans-serif',
                fontWeight: 800, fontSize: 28,
                letterSpacing: '-0.03em', color: '#1A1A1A',
              }}>
                <span style={{
                  background: 'linear-gradient(135deg, #E8825A, #D4652A)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>A</span>rgus
              </span>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.div variants={fadeUp} className="space-y-3">
            <h1
              className="leading-tight font-extrabold"
              style={{
                fontSize:   'clamp(34px, 5vw, 54px)',
                color:      '#1A1A1A',
                fontFamily: '"Outfit", "Inter", sans-serif',
              }}
            >
              Train Smarter.<br />
              <span style={{ color: '#E8825A' }}>Not Harder.</span>
            </h1>
            <p
              className="max-w-lg leading-relaxed"
              style={{ color: '#555555', fontSize: '18px' }}
            >
              Argus counts every rep, corrects your form with voice coaching,
              and tracks your progress — all in real time using your webcam.
            </p>
          </motion.div>

          {/* Feature pills */}
          <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
            {FEATURES.map(({ icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 px-4 py-2 rounded-pill text-sm font-medium"
                style={{
                  background: 'white',
                  boxShadow:  '0 2px 12px rgba(0,0,0,0.06)',
                  color:      '#333',
                }}
              >
                <span>{icon}</span>
                <span>{label}</span>
              </div>
            ))}
          </motion.div>

          {/* Illustration */}
          <motion.div variants={fadeUp} className="w-full hidden sm:block">
            <ExerciseIllustration />
          </motion.div>
        </motion.div>

        {/* ══ RIGHT SIDE — Auth card ═══════════════════════════ */}
        <motion.div
          className="w-full lg:w-auto lg:min-w-[400px] lg:max-w-[460px]"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0  }}
          transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
        >
          <div
            className="w-full flex flex-col gap-6 p-10 sm:p-12"
            style={{
              background:   'white',
              borderRadius: '24px',
              boxShadow:    '0 8px 40px rgba(0,0,0,0.10)',
            }}
          >
            {/* Card header */}
            <div className="space-y-1">
              <p
                className="text-xs font-semibold tracking-widest uppercase"
                style={{ color: '#E8825A' }}
              >
                Get started free
              </p>
              <h2
                className="font-bold"
                style={{
                  fontSize: '28px', color: '#1A1A1A',
                  fontFamily: '"Outfit", "Inter", sans-serif',
                  letterSpacing: '-0.02em',
                }}
              >
                Welcome to Argus
              </h2>
              <p style={{ color: '#888', fontSize: '15px' }}>
                Sign in to start your fitness journey
              </p>
            </div>

            {/* Spacer */}
            <div className="h-2" />

            {/* Google Sign-In */}
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              useOneTap={false}
              render={(renderProps) => (
                <button
                  onClick={renderProps.onClick}
                  disabled={renderProps.disabled}
                  className="w-full flex items-center justify-center gap-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{
                    padding:      '14px 24px',
                    borderRadius: '9999px',
                    border:       '1.5px solid #E0D5C8',
                    background:   'white',
                    color:        '#1A1A1A',
                    fontSize:     '16px',
                    fontWeight:   '500',
                    fontFamily:   'Inter, sans-serif',
                    cursor:       'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background    = '#FFF8F0'
                    e.currentTarget.style.borderColor   = '#E8825A'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background    = 'white'
                    e.currentTarget.style.borderColor   = '#E0D5C8'
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                    <path fill="none" d="M0 0h48v48H0z"/>
                  </svg>
                  Continue with Google
                </button>
              )}
            />

            {import.meta.env.DEV && (
              <button
                id="dev-bypass-login-btn"
                onClick={() => {
                  login('dev-token', {
                    id: '66708e2f2e5a8c2f1c8b4567',
                    name: 'Dev User',
                    email: 'dev@example.com',
                    avatar: '',
                    totalSessions: 5,
                    totalReps: 120,
                    totalMinutes: 45,
                    personalBests: {}
                  })
                  toast.success('Developer Bypass Sign-In successful!')
                  navigate('/exercise', { replace: true })
                }}
                style={{
                  width:        '100%',
                  padding:      '14px 24px',
                  borderRadius: '9999px',
                  border:       '1.5px dashed #E8825A',
                  background:   '#FFF8F0',
                  color:        '#E8825A',
                  fontSize:     '16px',
                  fontWeight:   '600',
                  fontFamily:   'Inter, sans-serif',
                  cursor:       'pointer',
                  transition:   'background 0.2s, border-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#F5ECD7'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#FFF8F0'
                }}
              >
                🛠️ Dev Bypass Sign-In
              </button>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px" style={{ background: '#F0E8DC' }} />
              <span className="text-xs font-medium" style={{ color: '#BBB' }}>or</span>
              <div className="flex-1 h-px" style={{ background: '#F0E8DC' }} />
            </div>

            {/* Legal text */}
            <p className="text-center text-xs" style={{ color: '#AAA' }}>
              By signing in, you agree to our{' '}
              <span className="underline cursor-pointer hover:text-accent transition-colors" style={{ color: '#C0A898' }}>
                Terms of Service
              </span>{' '}
              and{' '}
              <span className="underline cursor-pointer hover:text-accent transition-colors" style={{ color: '#C0A898' }}>
                Privacy Policy
              </span>
            </p>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-6 pt-2 border-t" style={{ borderColor: '#F5ECD7' }}>
              {BADGES.map(({ icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1 text-xs font-medium"
                  style={{ color: '#888' }}
                >
                  <span className="text-base">{icon}</span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  )
}
