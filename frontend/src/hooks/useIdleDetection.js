// frontend/src/hooks/useIdleDetection.js
import { useState, useRef, useEffect } from 'react'

/**
 * Detects when the user has not registered a new rep for a given period.
 *
 * @param {boolean} isActive              - Session is running
 * @param {number}  currentReps           - Total rep count (from useExerciseState)
 * @param {number}  idleThresholdSeconds  - Seconds of no activity before idle (default 25)
 */
export default function useIdleDetection(
  isActive,
  currentReps,
  idleThresholdSeconds = 25,
) {
  const lastActivityTime   = useRef(Date.now())
  const idleCheckInterval  = useRef(null)
  const [isIdle, setIsIdle] = useState(false)

  // ── Reset whenever reps increase ─────────────────────────────
  useEffect(() => {
    lastActivityTime.current = Date.now()
    setIsIdle(false)
  }, [currentReps])

  // ── Start / stop idle check loop ─────────────────────────────
  useEffect(() => {
    if (isActive) {
      lastActivityTime.current = Date.now()   // reset on session start

      idleCheckInterval.current = setInterval(() => {
        const elapsed = (Date.now() - lastActivityTime.current) / 1000
        if (elapsed > idleThresholdSeconds) {
          setIsIdle(true)
        }
      }, 2_000)   // poll every 2 seconds
    } else {
      clearInterval(idleCheckInterval.current)
      idleCheckInterval.current = null
      setIsIdle(false)
    }

    return () => {
      clearInterval(idleCheckInterval.current)
      idleCheckInterval.current = null
    }
  }, [isActive, idleThresholdSeconds])

  // ── Manual reset ──────────────────────────────────────────────
  const resetIdleTimer = () => {
    lastActivityTime.current = Date.now()
    setIsIdle(false)
  }

  return { isIdle, resetIdleTimer }
}
