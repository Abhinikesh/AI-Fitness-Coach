// frontend/src/utils/recommendationEngine.js
// Recommendation logic — picks 3 balanced exercises based on session history.

import { EXERCISE_DATA } from './exerciseData'

// ── All distinct muscle groups in the catalogue ───────────────
const ALL_MUSCLE_GROUPS = [
  'chest', 'legs', 'full_body', 'core',
  'shoulders', 'back', 'arms',
]

// ── Difficulty ordering (ascending) ──────────────────────────
const DIFFICULTY_ORDER = { beginner: 0, intermediate: 1, advanced: 2 }

/**
 * Shuffle an array in-place (Fisher-Yates).
 */
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Build a reason string for a recommended exercise.
 */
function buildReason(exercise, trainedGroups, lastExerciseName) {
  if (!trainedGroups.has(exercise.muscleGroup)) {
    const label = exercise.muscleGroup.replace('_', ' ')
    return `You haven't trained ${label} yet today`
  }
  if (lastExerciseName) {
    return `Great follow-up to ${lastExerciseName}`
  }
  return 'Keep your routine balanced'
}

/**
 * generateInitialRecommendations()
 *
 * Returns 3 beginner-friendly, diverse exercises to show as soon as
 * a session starts (before any idle period occurs).
 *
 * @returns {Array} 3 recommendations: [{ exercise, reason }]
 */
export function generateInitialRecommendations() {
  const STARTER_IDS = ['jumping_jacks', 'squats', 'pushups']
  const reason = 'A great exercise to start your session'

  const recs = []
  for (const id of STARTER_IDS) {
    const exercise = EXERCISE_DATA[id]
    if (exercise) {
      recs.push({ exercise, reason })
    }
  }

  // If any starter IDs are missing from EXERCISE_DATA, fill with random beginners
  if (recs.length < 3) {
    const allExercises = Object.values(EXERCISE_DATA)
    const beginners = shuffle(
      allExercises.filter(
        (ex) => ex.difficulty === 'beginner' && !STARTER_IDS.includes(ex.id)
      )
    )
    for (const ex of beginners) {
      if (recs.length >= 3) break
      recs.push({ exercise: ex, reason })
    }
  }

  return recs.slice(0, 3)
}

/**
 * getRecommendations(activeExercises)
 *
 * @param {Array} activeExercises — array of { exerciseId, reps, name } from useExerciseState
 * @returns {Array} 3 recommendations: [{ exercise, reason }]
 */
export function getRecommendations(activeExercises = []) {
  const allExercises = Object.values(EXERCISE_DATA)

  // Which muscle groups have been trained this session?
  const trainedGroups = new Set(
    activeExercises.map((ae) => EXERCISE_DATA[ae.exerciseId]?.muscleGroup).filter(Boolean)
  )

  // Which exercise IDs have already been attempted?
  const attemptedIds = new Set(activeExercises.map((ae) => ae.exerciseId))

  // Name of the most recently trained exercise (last in array)
  const lastEntry        = activeExercises[activeExercises.length - 1]
  const lastExerciseName = lastEntry ? EXERCISE_DATA[lastEntry.exerciseId]?.name : null

  // ── Step 1: Exercises from untrained muscle groups ─────────
  const untrainedGroupExercises = shuffle(
    allExercises.filter(
      (ex) => !trainedGroups.has(ex.muscleGroup) && !attemptedIds.has(ex.id)
    )
  )

  // ── Step 2: Exercises from trained groups (not yet attempted) ─
  const trainedGroupNewExercises = shuffle(
    allExercises.filter(
      (ex) => trainedGroups.has(ex.muscleGroup) && !attemptedIds.has(ex.id)
    )
  )

  // ── Step 3: All beginner exercises as final fallback ─────────
  const fallbackPool = shuffle(
    allExercises
      .filter((ex) => ex.difficulty === 'beginner')
      .sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty])
  )

  // Merge pool: untrained first, then trained-but-new, then fallback
  const candidatePool = [
    ...untrainedGroupExercises,
    ...trainedGroupNewExercises,
    ...fallbackPool,
  ]

  // De-duplicate by id
  const seen    = new Set()
  const deduped = []
  for (const ex of candidatePool) {
    if (!seen.has(ex.id)) {
      seen.add(ex.id)
      deduped.push(ex)
    }
  }

  // ── Enforce diversity: different muscle groups where possible ─
  const picked       = []
  const pickedGroups = new Set()

  for (const ex of deduped) {
    if (picked.length >= 3) break
    // Skip if we already have 2 from this muscle group
    const groupCount = picked.filter((p) => p.muscleGroup === ex.muscleGroup).length
    if (groupCount < 2) {
      picked.push(ex)
      pickedGroups.add(ex.muscleGroup)
    }
  }

  // If diversity filter left us with < 3, just fill up
  if (picked.length < 3) {
    for (const ex of deduped) {
      if (picked.length >= 3) break
      if (!picked.find((p) => p.id === ex.id)) {
        picked.push(ex)
      }
    }
  }

  // Build final recommendation objects
  return picked.slice(0, 3).map((exercise) => ({
    exercise,
    reason: buildReason(exercise, trainedGroups, lastExerciseName),
  }))
}

export default getRecommendations
