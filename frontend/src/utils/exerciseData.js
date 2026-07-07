// frontend/src/utils/exerciseData.js
// Final 20 exercises — no emojis, clean professional text only.

// ── Full exercise catalogue ───────────────────────────────────
export const EXERCISE_DATA = {
  pushups: {
    id: 'pushups', name: 'Push Ups', muscleGroup: 'chest',
    difficulty: 'beginner', minRepsForSession: 10,
    description: 'Classic upper-body exercise targeting chest, triceps, and shoulders.',
    targetAngles: {},
  },
  jumping_jacks: {
    id: 'jumping_jacks', name: 'Jumping Jacks', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 20,
    description: 'Full-body cardio exercise that elevates heart rate and warms up the body.',
    targetAngles: {},
  },
  mountain_climbers: {
    id: 'mountain_climbers', name: 'Mountain Climbers', muscleGroup: 'full_body',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Dynamic core and cardio exercise performed in a plank position.',
    targetAngles: {},
  },
  plank: {
    id: 'plank', name: 'Plank', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 1,
    isTimerExercise: true,
    description: 'Isometric core strengthening exercise held in a push-up position.',
    targetAngles: {},
  },
  sit_ups: {
    id: 'sit_ups', name: 'Sit Ups', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Classic abdominal exercise that works the entire core muscle group.',
    targetAngles: {},
  },
  squats: {
    id: 'squats', name: 'Squats', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Fundamental lower-body compound movement for quads, hamstrings, and glutes.',
    targetAngles: {},
  },
  burpees: {
    id: 'burpees', name: 'Burpees', muscleGroup: 'full_body',
    difficulty: 'advanced', minRepsForSession: 8,
    description: 'High-intensity full-body exercise combining a squat, push-up, and jump.',
    targetAngles: {},
  },
  high_knees: {
    id: 'high_knees', name: 'High Knees', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 30,
    description: 'Running in place with knees lifted high — excellent cardio warm-up.',
    targetAngles: {},
  },
  lunges: {
    id: 'lunges', name: 'Lunges', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Unilateral lower-body exercise improving balance and leg strength.',
    targetAngles: {},
  },
  crunches: {
    id: 'crunches', name: 'Crunches', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Isolation exercise targeting the rectus abdominis with controlled motion.',
    targetAngles: {},
  },
  jump_rope: {
    id: 'jump_rope', name: 'Jump Rope', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 30,
    isTimerAndCountExercise: true,
    description: 'Classic cardio exercise that improves coordination, agility, and endurance.',
    targetAngles: {},
  },
  bicep_curls: {
    id: 'bicep_curls', name: 'Bicep Curls', muscleGroup: 'arms',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Dumbbell isolation exercise targeting the biceps brachii.',
    targetAngles: {},
  },
  dumbbell_rows: {
    id: 'dumbbell_rows', name: 'Dumbbell Rows', muscleGroup: 'back',
    difficulty: 'intermediate', minRepsForSession: 12,
    description: 'Unilateral pulling exercise targeting the lats, rhomboids, and rear delts.',
    targetAngles: {},
  },
  leg_raises: {
    id: 'leg_raises', name: 'Leg Raises', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 12,
    description: 'Lower-abdominal exercise performed lying flat, raising legs to 90 degrees.',
    targetAngles: {},
  },
  russian_twists: {
    id: 'russian_twists', name: 'Russian Twists', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Seated rotational exercise that targets the obliques with or without weight.',
    targetAngles: {},
  },
  pullups: {
    id: 'pullups',
    name: 'Pull Ups',
    muscleGroup: 'back',
    difficulty: 'advanced',
    description: 'Hang from a bar and pull your body up until chin clears the bar.',
    targetAngles: {},
    minRepsForSession: 8
  },
  shoulder_press: {
    id: 'shoulder_press', name: 'Shoulder Press', muscleGroup: 'shoulders',
    difficulty: 'intermediate', minRepsForSession: 10,
    description: 'Overhead pressing movement that builds shoulder and tricep strength.',
    targetAngles: {},
  },
  lateral_raises: {
    id: 'lateral_raises', name: 'Lateral Raises', muscleGroup: 'shoulders',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Isolation exercise for the lateral deltoid using light dumbbells.',
    targetAngles: {},
  },
  bicycle_crunches: {
    id: 'bicycle_crunches', name: 'Bicycle Crunches', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Alternating elbow-to-knee crunch that engages both rectus and oblique abs.',
    targetAngles: {},
  },
  glute_bridges: {
    id: 'glute_bridges', name: 'Glute Bridges', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Hip-thrust movement lying on the floor that activates glutes and hamstrings.',
    targetAngles: {},
  },
}

// ── Side assignment ───────────────────────────────────────────
export function SIDE_ASSIGNMENT(exerciseId = '') {
  const sum = [...exerciseId].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return sum % 2 === 0 ? 'left' : 'right'
}

// ── Difficulty color map ──────────────────────────────────────
export const DIFFICULTY_COLOR = {
  beginner:     '#4CAF7D',
  intermediate: '#F5A623',
  advanced:     '#E85A5A',
}

// ── Muscle group color map ────────────────────────────────────
export const MUSCLE_GROUP_COLOR = {
  chest:     '#E8825A',
  legs:      '#7C6AF5',
  full_body: '#E85A5A',
  core:      '#F5A623',
  shoulders: '#4CAF7D',
  back:      '#5AB4E8',
  arms:      '#E8825A',
}
// ── Timer exercise sets (mirrors ai-server TIMER_EXERCISES lists) ─
export const TIMER_EXERCISES        = new Set(['plank', 'side_plank', 'wall_sit'])
export const TIMER_AND_COUNT_EXERCISES = new Set(['jump_rope'])

/** Returns true if this exercise shows a timer instead of a rep count. */
export function isTimerExercise(exerciseId) {
  return TIMER_EXERCISES.has(exerciseId) || TIMER_AND_COUNT_EXERCISES.has(exerciseId)
}
