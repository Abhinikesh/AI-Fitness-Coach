// Not currently used — recommendations removed in favor of ExerciseLibraryDrawer
// frontend/src/hooks/useRecommendations.js
import { useState, useEffect, useCallback } from 'react'
import { getRecommendations, generateInitialRecommendations } from '../utils/recommendationEngine'

export default function useRecommendations(isIdle, activeExercises, isSessionActive) {
  const [recommendations, setRecommendations] = useState([])

  useEffect(() => {
    if (isSessionActive) {
      setRecommendations(generateInitialRecommendations())
    } else {
      setRecommendations([])
    }
  }, [isSessionActive])

  useEffect(() => {
    if (isIdle && isSessionActive) {
      const recs = getRecommendations(activeExercises)
      setRecommendations(recs)
    }
  }, [isIdle, isSessionActive])

  const selectRecommendation = useCallback((exerciseId) => {
    setTimeout(() => {
      const recs = getRecommendations(activeExercises)
      setRecommendations(recs)
    }, 300)
    return exerciseId
  }, [activeExercises])

  return {
    recommendations,
    selectRecommendation,
  }
}
