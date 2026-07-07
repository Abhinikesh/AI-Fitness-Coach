// frontend/src/utils/exerciseData.js
// 14 exercises — no emojis, clean professional text only.

// ── Full exercise catalogue ───────────────────────────────────
export const EXERCISE_DATA = {
  pushups: {
    id: 'pushups', name: 'Push Ups', muscleGroup: 'chest',
    difficulty: 'beginner', minRepsForSession: 10,
    description: 'Classic upper-body exercise targeting chest, triceps, and shoulders.',
    targetAngles: {},
    animatedMediaUrl: '/exercises/demo.png',
  },
  squats: {
    id: 'squats', name: 'Squats', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Fundamental lower-body compound movement for quads, hamstrings, and glutes.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  jumping_jacks: {
    id: 'jumping_jacks', name: 'Jumping Jacks', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 20,
    description: 'Full-body cardio exercise that elevates heart rate and warms up the body.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  mountain_climbers: {
    id: 'mountain_climbers', name: 'Mountain Climbers', muscleGroup: 'full_body',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Dynamic core and cardio exercise performed in a plank position.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  high_knees: {
    id: 'high_knees', name: 'High Knees', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 30,
    description: 'Running in place with knees lifted high — excellent cardio warm-up.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  lunges: {
    id: 'lunges', name: 'Lunges', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Unilateral lower-body exercise improving balance and leg strength.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  plank: {
    id: 'plank', name: 'Plank', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 1,
    isTimerExercise: true,
    description: 'Isometric core strengthening exercise held in a push-up position.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  pullups: {
    id: 'pullups', name: 'Pull Ups', muscleGroup: 'back',
    difficulty: 'advanced', minRepsForSession: 8,
    description: 'Hang from a bar and pull your body up until chin clears the bar.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  bicep_curls: {
    id: 'bicep_curls', name: 'Bicep Curls', muscleGroup: 'arms',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Dumbbell isolation exercise targeting the biceps brachii.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  russian_twists: {
    id: 'russian_twists', name: 'Russian Twists', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Seated rotational exercise that targets the obliques with or without weight.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  leg_raises: {
    id: 'leg_raises', name: 'Leg Raises', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 12,
    description: 'Lower-abdominal exercise performed lying flat, raising legs to 90 degrees.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  crunches: {
    id: 'crunches', name: 'Crunches', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Isolation exercise targeting the rectus abdominis with controlled motion.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  jump_rope: {
    id: 'jump_rope', name: 'Jump Rope', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 30,
    isTimerAndCountExercise: true,
    description: 'Classic cardio exercise that improves coordination, agility, and endurance.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
  rotating_toe_touches: {
    id: 'rotating_toe_touches', name: 'Rotating Toe Touches', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 20,
    isTimerExercise: false,
    description: 'Stand and rotate torso while reaching down to touch opposite toe.',
    targetAngles: {},
    animatedMediaUrl: null,
  },
}

// ── Side assignment ───────────────────────────────────────────
export function SIDE_ASSIGNMENT(exerciseId = '') {
  const sum = [...exerciseId].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return sum % 2 === 0 ? 'left' : 'right'
}

// ── Difficulty color map ──────────────────────────────────────
export const DIFFICULTY_COLOR = {
  beginner: '#4CAF7D',
  intermediate: '#F5A623',
  advanced: '#E85A5A',
}

// ── Muscle group color map ────────────────────────────────────
export const MUSCLE_GROUP_COLOR = {
  chest: '#E8825A',
  legs: '#7C6AF5',
  full_body: '#E85A5A',
  core: '#F5A623',
  shoulders: '#4CAF7D',
  back: '#5AB4E8',
  arms: '#E8825A',
}

// ── Timer exercise sets (mirrors ai-server TIMER_EXERCISES lists) ─
export const TIMER_EXERCISES = new Set(['plank', 'side_plank', 'wall_sit'])
export const TIMER_AND_COUNT_EXERCISES = new Set(['jump_rope'])

/** Returns true if this exercise shows a timer instead of a rep count. */
export function isTimerExercise(exerciseId) {
  return TIMER_EXERCISES.has(exerciseId) || TIMER_AND_COUNT_EXERCISES.has(exerciseId)
}
