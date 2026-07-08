// frontend/src/pages/Exercise.jsx
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react'
import Webcam from 'react-webcam'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, CameraOff, Dumbbell, Play, Square, Monitor } from 'lucide-react'

import Navbar               from '../components/Navbar'
import ConnectionStatus     from '../components/ConnectionStatus'
import ModelStatusBadge     from '../components/ModelStatusBadge'
import ExerciseGridOverlay  from '../components/ExerciseGridOverlay'
import useExerciseState     from '../hooks/useExerciseState'
import useWebSocket         from '../hooks/useWebSocket'
import useFrameCapture      from '../hooks/useFrameCapture'
import usePoseDrawing       from '../hooks/usePoseDrawing'
import useAudioCoach        from '../hooks/useAudioCoach'
import useIdleDetection     from '../hooks/useIdleDetection'
import { EXERCISE_DATA }    from '../utils/exerciseData'
import { saveSession }      from '../utils/sessionApi'
import toast                from 'react-hot-toast'

// ── Webcam video constraints ──────────────────────────────────
const VIDEO_CONSTRAINTS = {
  width:      { ideal: 1280 },
  height:     { ideal: 720  },
  facingMode: 'user',
}

// ── Utility: format seconds → MM:SS ──────────────────────────
function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0')
  const s = (totalSeconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

// ─────────────────────────────────────────────────────────────
//  Tip-card inline SVG icons (no emojis)
// ─────────────────────────────────────────────────────────────
function Ruler() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12h20M2 12l4-4M2 12l4 4M22 12l-4-4M22 12l-4 4" />
      <line x1="8" y1="10" x2="8" y2="14" />
      <line x1="12" y1="9"  x2="12" y2="15" />
      <line x1="16" y1="10" x2="16" y2="14" />
    </svg>
  )
}
function LightBulb() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6M10 21h4M12 2a7 7 0 0 1 7 7c0 2.5-1.3 4.7-3.2 6H8.2A7 7 0 0 1 5 9a7 7 0 0 1 7-7z" />
    </svg>
  )
}
function Shirt() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z" />
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────
//  PlaceholderOverlay — shown before session starts
// ─────────────────────────────────────────────────────────────
function PlaceholderOverlay({ onStart }) {
  const tipCards = [
    { icon: <Ruler />,     title: '2–3 meters',      sub: 'from camera'      },
    { icon: <LightBulb />, title: 'Good lighting',   sub: 'face the light'   },
    { icon: <Shirt />,     title: 'Fitted clothing', sub: 'for best results' },
  ]

  return (
    <motion.div
      key="placeholder"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position:       'absolute',
        inset:          0,
        background:     'rgba(255,248,240,0.97)',
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            24,
        zIndex:         10,
        padding:        '24px 16px',
      }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: 'backOut' }}
      >
        <Camera size={64} color="#E8825A" strokeWidth={1.5} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0  }}
        transition={{ delay: 0.15, duration: 0.35 }}
        style={{ textAlign: 'center' }}
      >
        <h2 style={{ fontSize: 28, fontWeight: 700, color: '#1A1A1A', margin: 0, fontFamily: 'Inter, sans-serif' }}>
          Ready to Train?
        </h2>
        <p style={{ color: '#888888', fontSize: 16, marginTop: 10, maxWidth: 320, textAlign: 'center', lineHeight: 1.6, fontFamily: 'Inter, sans-serif' }}>
          Position yourself in front of the camera and press&nbsp;Start
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0  }}
        transition={{ delay: 0.22, duration: 0.35 }}
        style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}
      >
        {tipCards.map(({ icon, title, sub }) => (
          <div
            key={title}
            style={{
              background:    'white',
              borderRadius:  12,
              padding:       '16px 18px',
              boxShadow:     '0 2px 12px rgba(0,0,0,0.07)',
              textAlign:     'center',
              width:         148,
              fontFamily:    'Inter, sans-serif',
              display:       'flex',
              flexDirection: 'column',
              alignItems:    'center',
              gap:           8,
            }}
          >
            <div style={{ color: '#E8825A' }}>{icon}</div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#1A1A1A' }}>{title}</p>
            <p style={{ margin: 0, fontSize: 12, color: '#AAAAAA' }}>{sub}</p>
          </div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0  }}
        transition={{ delay: 0.3, duration: 0.35 }}
      >
        <StartStopButton isActive={false} onClick={onStart} size="lg" />
      </motion.div>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────
//  ErrorOverlay — camera permission denied
// ─────────────────────────────────────────────────────────────
function ErrorOverlay({ onRetry }) {
  return (
    <motion.div
      key="error"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position:       'absolute',
        inset:          0,
        background:     'rgba(255,248,240,0.97)',
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            20,
        zIndex:         10,
        padding:        '24px 16px',
      }}
    >
      <CameraOff size={64} color="#E85A5A" strokeWidth={1.5} />
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1A1A1A', margin: 0, fontFamily: 'Inter, sans-serif' }}>
          Camera Access Needed
        </h2>
        <p style={{ color: '#888888', fontSize: 15, marginTop: 10, maxWidth: 340, textAlign: 'center', lineHeight: 1.6, fontFamily: 'Inter, sans-serif' }}>
        Please allow camera access in your browser settings to use Argus
        </p>
      </div>
      <motion.button
        onClick={onRetry}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        style={{
          padding:      '12px 32px',
          borderRadius: 9999,
          border:       '2px solid #E8825A',
          background:   'white',
          color:        '#E8825A',
          fontSize:     16,
          fontWeight:   600,
          cursor:       'pointer',
          fontFamily:   'Inter, sans-serif',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF8F0')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
      >
        Try Again
      </motion.button>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────
//  StartStopButton
// ─────────────────────────────────────────────────────────────
function StartStopButton({ isActive, onClick, size = 'lg' }) {
  const isLg    = size === 'lg'
  const padding = isLg ? '16px 40px' : '10px 28px'
  const fSize   = isLg ? 18 : 15

  return (
    <motion.button
      id={isLg ? 'start-stop-btn-main' : 'start-stop-btn-bar'}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      style={{
        display:      'flex',
        alignItems:   'center',
        gap:          10,
        padding,
        borderRadius: 9999,
        border:       isActive ? '2px solid #E85A5A' : 'none',
        background:   isActive ? 'white'   : '#E8825A',
        color:        isActive ? '#E85A5A' : 'white',
        fontSize:     fSize,
        fontWeight:   600,
        cursor:       'pointer',
        fontFamily:   'Inter, sans-serif',
        boxShadow:    isActive ? 'none' : '0 4px 20px rgba(232,130,90,0.35)',
        transition:   'background 0.2s, color 0.2s, border 0.2s, box-shadow 0.2s',
      }}
      aria-label={isActive ? 'Stop exercise session' : 'Start exercise session'}
    >
      {isActive
        ? <Square size={isLg ? 20 : 16} strokeWidth={2.2} />
        : <Play   size={isLg ? 20 : 16} strokeWidth={2.2} />
      }
      {isActive ? 'Stop Session' : 'Start Training'}
    </motion.button>
  )
}

// ─────────────────────────────────────────────────────────────
//  StatBox
// ─────────────────────────────────────────────────────────────
function StatBox({ label, value }) {
  return (
    <div style={{ textAlign: 'right', fontFamily: 'Inter, sans-serif' }}>
      <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: '#999999', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
        {label}
      </p>
      <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#1A1A1A', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
        {value}
      </p>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  Exercise — main page
// ─────────────────────────────────────────────────────────────
export default function Exercise() {
  // ── Exercise session state ────────────────────────────────
  const {
    activeExercises,
    totalReps,
    exerciseCount,
    addRep,
    updateTimerExercise,
    resetSession,
  } = useExerciseState()

  // ── Audio coach ───────────────────────────────────────────
  const audioCoach = useAudioCoach()

  // ── UI state ──────────────────────────────────────────────
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [webcamReady,     setWebcamReady]     = useState(false)
  const [webcamError,     setWebcamError]     = useState(false)
  const [sessionTime,     setSessionTime]     = useState(0)
  const [formFeedback,    setFormFeedback]    = useState('')
  const [usingTrainedModel, setUsingTrainedModel] = useState(false)
  const [isTooNarrow,     setIsTooNarrow]     = useState(window.innerWidth < 900)

  useEffect(() => {
    const handleResize = () => {
      setIsTooNarrow(window.innerWidth < 900)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // ── Idle detection ────────────────────────────────────────
  const { isIdle, resetIdleTimer } = useIdleDetection(isSessionActive, totalReps, 25)

  // ── Session start time ref (set when starting, read when stopping) ─
  const sessionStartTimeRef = useRef(null)

  // ── Refs ──────────────────────────────────────────────────
  const webcamCardRef   = useRef(null)
  const webcamRef       = useRef(null)
  const canvasRef       = useRef(null)
  const sessionTimerRef = useRef(null)
  // Tracks server rep counts to implement additive-only sync
  const serverRepCounts = useRef({})

  // ── Pose drawing ──────────────────────────────────────────
  const { drawPose, clearCanvas } = usePoseDrawing(canvasRef, webcamRef)

  // ── AI message handler ────────────────────────────────────
  const handleAiMessage = useCallback((data) => {
    if (data.type === 'pose_result') {
      // Draw skeleton
      if (data.landmarks?.length > 0) {
        drawPose(data.landmarks)
      }

      // ── Timer exercise branch ─────────────────────────────
      if (data.exercise && data.isTimerExercise) {
        updateTimerExercise(
          data.exercise,
          data.reps,           // server sends elapsed seconds as `reps` for timers
          data.jumpCount ?? null
        )
        resetIdleTimer()
        if (data.feedback) {
          setFormFeedback(data.feedback)
        }
        setUsingTrainedModel(data.usingTrainedModel || false)
        return
      }

      // Additive rep sync
      if (data.exercise && typeof data.reps === 'number' && data.reps > 0) {
        const prevCount = serverRepCounts.current[data.exercise] ?? 0
        if (data.reps > prevCount) {
          const diff = data.reps - prevCount
          for (let i = 0; i < diff; i++) {
            addRep(data.exercise)
          }
          serverRepCounts.current[data.exercise] = data.reps

          // ── Audio: rep milestone + reset idle ───────────
          const newRepCount   = data.reps
          const exerciseName  = EXERCISE_DATA[data.exercise]?.name ?? data.exercise
          audioCoach.checkRepMilestone(data.exercise, exerciseName, newRepCount)
          resetIdleTimer()
        }
      }

      // ── Audio: form correction (only when form is wrong) ─
      if (data.isCorrectForm === false && data.formFeedback) {
        audioCoach.giveFormCorrection(data.formFeedback)
      }

      // Update form feedback pill
      if (data.formFeedback) {
        setFormFeedback(data.formFeedback)
      }
      
      // Update trained model usage status
      setUsingTrainedModel(data.usingTrainedModel || false)
    }

    if (data.type === 'session_ended') {
      console.log('[Exercise] Session ended by server. Total frames:', data.totalFrames)
    }

    if (data.type === 'error') {
      console.error('[Exercise] AI server error:', data.message)
    }
  }, [drawPose, addRep, updateTimerExercise, audioCoach, resetIdleTimer, setUsingTrainedModel])


  // ── WebSocket hook ────────────────────────────────────────
  const {
    connectionStatus,
    connect,
    disconnect,
    sendFrame,
    sendStop,
    setServerReplyNotifier,
  } = useWebSocket(
    import.meta.env.VITE_WS_URL ?? 'ws://localhost:8000',
    handleAiMessage,
    () => console.log('[Exercise] AI server connected'),
    () => console.log('[Exercise] AI server disconnected'),
  )

  // ── Frame capture (flow-controlled: sends next frame only after server replies) ──
  useFrameCapture(webcamRef, sendFrame, isSessionActive, setServerReplyNotifier)

  // ── Session timer ─────────────────────────────────────────
  useEffect(() => {
    if (isSessionActive) {
      sessionTimerRef.current = setInterval(() => {
        setSessionTime((t) => t + 1)
      }, 1000)
    } else {
      clearInterval(sessionTimerRef.current)
      setSessionTime(0)
    }
    return () => clearInterval(sessionTimerRef.current)
  }, [isSessionActive])

  // ── Rest reminder — every 5 minutes of active session ─────
  useEffect(() => {
    if (!isSessionActive) return
    const interval = setInterval(() => {
      if (sessionTime > 0 && sessionTime % 300 === 0) {
        audioCoach.suggestRest(sessionTime / 60)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [isSessionActive, sessionTime, audioCoach])

  // ── Idle voice prompt ─────────────────────────────────────
  useEffect(() => {
    if (isIdle && isSessionActive) {
      audioCoach.promptIdleUser()
    }
  }, [isIdle]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Canvas sync to video size ─────────────────────────────
  useEffect(() => {
    function syncCanvas() {
      const video  = webcamRef.current?.video
      const canvas = canvasRef.current
      if (!video || !canvas) return
      canvas.width  = video.videoWidth  || video.clientWidth
      canvas.height = video.videoHeight || video.clientHeight
    }
    window.addEventListener('resize', syncCanvas)
    syncCanvas()
    return () => window.removeEventListener('resize', syncCanvas)
  }, [webcamReady])

  // ── Cleanup on unmount ────────────────────────────────────
  useEffect(() => {
    return () => {
      clearInterval(sessionTimerRef.current)
      disconnect()
      audioCoach.stopAll()
    }
  }, [disconnect]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Recommendation/Library selection ────────────────────
  const handleSelectRecommendation = useCallback((exerciseId) => {
    const exercise = EXERCISE_DATA[exerciseId]
    if (exercise) {
      audioCoach.recommendExercise(exercise.name, 'A great choice for your session')
    }
    resetIdleTimer()
  }, [audioCoach, resetIdleTimer])
  // Note: no dismissPanel needed — panel is always visible

  // ── Start / Stop handler ──────────────────────────────────
  const handleStartStop = useCallback(() => {
    if (webcamError) return

    if (!isSessionActive) {
      // ── START ────────────────────────────────────────────
      sessionStartTimeRef.current = new Date().toISOString()   // record wall-clock start
      connect()
      setIsSessionActive(true)
      setFormFeedback('')
      audioCoach.announceSessionStart()
    } else {
      // ── STOP ─────────────────────────────────────────────
      sendStop()
      disconnect()
      clearCanvas()
      audioCoach.announceSessionEnd({ totalReps, exerciseCount, duration: sessionTime })
      audioCoach.stopAll()
      setIsSessionActive(false)
      setFormFeedback('')

      // ── Persist session to backend (non-blocking) ────────
      if (totalReps > 0 && activeExercises.length > 0) {
        const sessionPayload = {
          startTime: sessionStartTimeRef.current
            ?? new Date(Date.now() - sessionTime * 1000).toISOString(),
          endTime:   new Date().toISOString(),
          exercises: activeExercises
            .filter((e) => e.reps > 0)
            .map((e) => ({ exerciseId: e.exerciseId, reps: e.reps })),
        }

        // Fire-and-forget — UI resets immediately, save happens in background
        const toastId = toast.loading('Saving session...')
        saveSession(sessionPayload)
          .then(() => {
            toast.success('Session saved! Check your dashboard for progress.', { id: toastId })
          })
          .catch((err) => {
            console.error('Session save failed:', err)
            toast.error('Great workout! Session could not be saved right now.', { id: toastId })
          })
      }

      resetSession()
      serverRepCounts.current = {}
    }
  }, [
    webcamError, isSessionActive, connect, disconnect,
    sendStop, clearCanvas, resetSession,
    audioCoach, totalReps, exerciseCount, sessionTime,
    activeExercises,
  ])


  const handleWebcamLoad  = useCallback(() => { setWebcamReady(true);  setWebcamError(false) }, [])
  const handleWebcamError = useCallback(() => { setWebcamError(true);  setWebcamReady(false); setIsSessionActive(false) }, [])
  const handleRetry       = useCallback(() => { setWebcamError(false) }, [])

  // ── Render ────────────────────────────────────────────────
  if (isTooNarrow) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: '#FFF8F0',
          color: '#1A1A1A',
          padding: 24,
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <Monitor size={48} color="#E8825A" style={{ marginBottom: 16 }} />
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Screen size too small</h2>
        <p style={{ color: '#888', fontSize: 14, marginTop: 8, maxWidth: 360, lineHeight: 1.5 }}>
          AI Exercise Observer works best on larger screens. Please use a tablet or desktop for the full experience.
        </p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0  }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={{
        display:       'flex',
        flexDirection: 'column',
        height:        '100vh',
        overflow:      'hidden',
        background:    '#FFF8F0',
        fontFamily:    'Inter, sans-serif',
      }}
    >
      {/* ── Navbar with audio controls ──────────────────────── */}
      <Navbar
        isSessionActive={isSessionActive}
        isMuted={audioCoach.isMuted}
        isSpeaking={audioCoach.isSpeaking}
        onToggleMute={audioCoach.toggleMute}
      />

      {/* ── Main content layout ─────────────────────────────── */}
      <main style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', paddingBottom: 80 }}>
        {/* Single webcam card — full width, full remaining height */}
        <div
          ref={webcamCardRef}
          style={{
            flex: 1,
            background:   'white',
            borderRadius: 24,
            boxShadow:    '0 4px 24px rgba(0,0,0,0.08)',
            position:     'relative',
            overflow:     'hidden',
            minHeight:    0,
          }}
        >
          {/* ── Brand pill ─────────────────────────────────── */}
          <div
            style={{
              position:      'absolute',
              top:           16,
              left:          '50%',
              transform:     'translateX(-50%)',
              zIndex:        20,
              display:       'flex',
              alignItems:    'center',
              gap:           8,
              background:    'white',
              borderRadius:  9999,
              padding:       '6px 16px 6px 10px',
              boxShadow:     '0 2px 16px rgba(0,0,0,0.10)',
              whiteSpace:    'nowrap',
              pointerEvents: 'none',
            }}
          >
            {/* Mini eye icon */}
            <div style={{
              width:          22,
              height:         22,
              borderRadius:   6,
              background:     'linear-gradient(135deg, #E8825A, #D4652A)',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              flexShrink:     0,
            }}>
              <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <ellipse cx="10" cy="10" rx="8" ry="5.5" stroke="white" strokeWidth="1.8" fill="none"/>
                <circle  cx="10" cy="10" r="2.6" fill="white" />
              </svg>
            </div>
            <span style={{
              fontSize:      13,
              fontWeight:    700,
              color:         '#1A1A1A',
              letterSpacing: '-0.01em',
              fontFamily:    '"Outfit", "Inter", sans-serif',
            }}>
              Argus
            </span>
          </div>

          {/* ── Connection status ────────────────────────── */}
          <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 20 }}>
            <ConnectionStatus status={connectionStatus} />
          </div>

          {/* ── Model status badge ──────────────────────── */}
          <div style={{ position: 'absolute', top: 56, right: 16, zIndex: 20 }}>
            <ModelStatusBadge isUsingTrainedModel={usingTrainedModel} />
          </div>

          {/* ── AI speaking indicator (bottom-left) ─────── */}
          <AnimatePresence>
            {audioCoach.isSpeaking && !audioCoach.isMuted && (
              <motion.div
                key="speaking-pill"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0   }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                style={{
                  position:      'absolute',
                  bottom:        60,
                  left:          16,
                  zIndex:        20,
                  background:    'white',
                  borderRadius:  9999,
                  padding:       '6px 14px',
                  boxShadow:     '0 2px 12px rgba(0,0,0,0.10)',
                  display:       'flex',
                  alignItems:    'center',
                  gap:           7,
                  pointerEvents: 'none',
                }}
              >
                {/* Animated bars */}
                {[0.1, 0.25, 0.1].map((delay, i) => (
                  <motion.div
                    key={i}
                    animate={{ scaleY: [1, 2.5, 1] }}
                    transition={{ duration: 0.55, repeat: Infinity, delay, ease: 'easeInOut' }}
                    style={{
                      width:        3,
                      height:       12,
                      borderRadius: 2,
                      background:   '#E8825A',
                      originY:      'center',
                    }}
                  />
                ))}
                <span style={{ fontSize: 11, fontWeight: 600, color: '#555', fontFamily: 'Inter, sans-serif' }}>
                  AI Coach Speaking
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Webcam feed ─────────────────────────────── */}
          <Webcam
            ref={webcamRef}
            audio={false}
            mirrored={true}
            screenshotFormat="image/jpeg"
            screenshotQuality={0.8}
            videoConstraints={VIDEO_CONSTRAINTS}
            onUserMedia={handleWebcamLoad}
            onUserMediaError={handleWebcamError}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />

          {/* ── Canvas overlay ────────────────────────── */}
          <canvas
            ref={canvasRef}
            style={{
              position:      'absolute',
              top:           0,
              left:          0,
              width:         '100%',
              height:        '100%',
              pointerEvents: 'none',
              zIndex:        5,
            }}
          />

          {/* ── Form feedback pill (bottom-center) ─────── */}
          <AnimatePresence>
            {isSessionActive && formFeedback && (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0  }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.25 }}
                style={{
                  position:      'absolute',
                  bottom:        20,
                  left:          '50%',
                  transform:     'translateX(-50%)',
                  zIndex:        20,
                  background:    'white',
                  borderRadius:  9999,
                  padding:       '8px 20px',
                  boxShadow:     '0 2px 16px rgba(0,0,0,0.12)',
                  whiteSpace:    'nowrap',
                  pointerEvents: 'none',
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 600, color: '#1A1A1A', fontFamily: 'Inter, sans-serif' }}>
                  {formFeedback}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Exercise grid overlay */}
          <ExerciseGridOverlay
            activeExercises={activeExercises}
            containerRef={webcamCardRef}
          />

          {/* ── Overlay states ───────────────────────── */}
          <AnimatePresence>
            {webcamError && (
              <ErrorOverlay key="error-overlay" onRetry={handleRetry} />
            )}
            {!isSessionActive && !webcamError && (
              <PlaceholderOverlay key="placeholder-overlay" onStart={handleStartStop} />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* ── Bottom Status Bar ───────────────────────────────── */}
      <motion.footer
        id="status-bar"
        initial={{ y: 64 }}
        animate={{ y: 0  }}
        transition={{ duration: 0.4, ease: 'easeOut', delay: 0.1 }}
        style={{
          position:       'fixed',
          bottom:         0,
          left:           0,
          right:          0,
          height:         64,
          background:     'white',
          borderTop:      '1px solid #F0E8DC',
          boxShadow:      '0 -2px 12px rgba(0,0,0,0.05)',
          padding:        '0 24px',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          zIndex:         40,
        }}
        aria-label="Session status bar"
      >
        {/* LEFT — Timer */}
        <div style={{ minWidth: 120, fontFamily: 'Inter, sans-serif' }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: '#999999', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
            Session Time
          </p>
          <p
            style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#1A1A1A', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}
            aria-live="polite"
          >
            {formatTime(sessionTime)}
          </p>
        </div>

        {/* CENTER — Start/Stop */}
        <StartStopButton isActive={isSessionActive} onClick={handleStartStop} size="sm" />

        {/* RIGHT — Stats */}
        <div style={{ display: 'flex', gap: 28, alignItems: 'center', minWidth: 120, justifyContent: 'flex-end' }}>
          <StatBox label="Total Reps"     value={totalReps}     />
          <StatBox label="Exercises Done" value={exerciseCount} />
        </div>
      </motion.footer>
    </motion.div>
  )
}
