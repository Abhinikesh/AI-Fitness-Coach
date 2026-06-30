// frontend/src/hooks/useRecommendations.js
import { useState, useRef, useEffect, useCallback } from 'react'
import { getRecommendations } from '../utils/recommendationEngine'

/**
 * Manages recommendation panel state tied to idle detection.
 *
 * @param {boolean} isIdle           — from useIdleDetection
 * @param {Array}   activeExercises  — from useExerciseState
 * @param {boolean} isSessionActive  — current session state
 *
 * @returns {{ showPanel, recommendations, dismissPanel, selectRecommendation }}
 */
export default function useRecommendations(isIdle, activeExercises, isSessionActive) {
  const [showPanel,        setShowPanel]        = useState(false)
  const [recommendations,  setRecommendations]  = useState([])
  const dismissedThisIdle = useRef(false)

  // ── React to idle state changes ───────────────────────────────
  useEffect(() => {
    if (isIdle && isSessionActive && !dismissedThisIdle.current) {
      // Generate fresh recommendations each idle period
      const recs = getRecommendations(activeExercises)
      setRecommendations(recs)
      setShowPanel(true)
    }

    if (!isIdle) {
      // User started moving again — hide panel, reset dismiss flag
      setShowPanel(false)
      dismissedThisIdle.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isIdle, isSessionActive])

  // ── User closes panel without selecting ──────────────────────
  const dismissPanel = useCallback(() => {
    setShowPanel(false)
    dismissedThisIdle.current = true
  }, [])

  // ── User clicks a recommendation card ────────────────────────
  const selectRecommendation = useCallback((exerciseId) => {
    setShowPanel(false)
    dismissedThisIdle.current = true
    return exerciseId
  }, [])

  return {
    showPanel,
    recommendations,
    dismissPanel,
    selectRecommendation,
  }
}
