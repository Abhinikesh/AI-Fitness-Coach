// frontend/src/hooks/useExerciseState.js
import { useState, useMemo, useCallback } from 'react'

/**
 * Custom hook for all exercise session state.
 *
 * Returns:
 *   activeExercises      — array of { exerciseId, reps, isActive, timerSeconds?, jumpCount? }
 *   currentExerciseId   — string | null
 *   totalReps           — number (memoized sum)
 *   exerciseCount       — number (unique exercises in session)
 *   addRep              — (exerciseId: string) => void
 *   updateTimerExercise — (exerciseId, timerSeconds, jumpCount?) => void
 *   startExercise       — (exerciseId: string) => void
 *   removeExercise      — (exerciseId: string) => void
 *   resetSession        — () => void
 *   getExerciseReps     — (exerciseId: string) => number
 */
export default function useExerciseState() {
  const [activeExercises,   setActiveExercises]   = useState([])
  const [currentExerciseId, setCurrentExerciseId] = useState(null)

  // ── addRep ────────────────────────────────────────────────────
  const addRep = useCallback((exerciseId) => {
    setActiveExercises((prev) => {
      const exists = prev.some((e) => e.exerciseId === exerciseId)

      if (!exists) {
        // New exercise — add with reps: 1, set isActive
        return prev
          .map((e) => ({ ...e, isActive: false }))
          .concat({ exerciseId, reps: 1, isActive: true })
      }

      // Existing exercise — increment reps, set as active, deactivate others
      return prev.map((e) =>
        e.exerciseId === exerciseId
          ? { ...e, reps: e.reps + 1, isActive: true }
          : { ...e, isActive: false }
      )
    })
    setCurrentExerciseId(exerciseId)
  }, [])

  // ── startExercise ─────────────────────────────────────────────
  const startExercise = useCallback((exerciseId) => {
    setCurrentExerciseId(exerciseId)
    setActiveExercises((prev) =>
      prev.map((e) => ({ ...e, isActive: e.exerciseId === exerciseId }))
    )
  }, [])

  // ── updateTimerExercise ──────────────────────────────────────
  /** Called every AI frame for timer exercises. Does NOT increment reps. */
  const updateTimerExercise = useCallback((exerciseId, timerSeconds, jumpCount = null) => {
    setActiveExercises((prev) => {
      const exists = prev.some((e) => e.exerciseId === exerciseId)
      if (!exists) {
        return prev
          .map((e) => ({ ...e, isActive: false }))
          .concat({ exerciseId, reps: 0, isActive: true, timerSeconds, jumpCount })
      }
      return prev.map((e) =>
        e.exerciseId === exerciseId
          ? { ...e, isActive: true, timerSeconds, jumpCount }
          : { ...e, isActive: false }
      )
    })
    setCurrentExerciseId(exerciseId)
  }, [])

  // ── removeExercise ────────────────────────────────────────────
  const removeExercise = useCallback((exerciseId) => {
    setActiveExercises((prev) => prev.filter((e) => e.exerciseId !== exerciseId))
    setCurrentExerciseId((id) => (id === exerciseId ? null : id))
  }, [])

  // ── resetSession ──────────────────────────────────────────────
  const resetSession = useCallback(() => {
    setActiveExercises([])
    setCurrentExerciseId(null)
  }, [])

  // ── getExerciseReps ───────────────────────────────────────────
  const getExerciseReps = useCallback((exerciseId) => {
    const entry = activeExercises.find((e) => e.exerciseId === exerciseId)
    return entry?.reps ?? 0
  }, [activeExercises])

  // ── Derived values ────────────────────────────────────────────
  const totalReps = useMemo(
    () => activeExercises.reduce((sum, e) => sum + e.reps, 0),
    [activeExercises]
  )

  const exerciseCount = activeExercises.length

  return {
    activeExercises,
    currentExerciseId,
    totalReps,
    exerciseCount,
    addRep,
    updateTimerExercise,
    startExercise,
    removeExercise,
    resetSession,
    getExerciseReps,
  }
}
