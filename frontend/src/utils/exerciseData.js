// frontend/src/utils/exerciseData.js
// All 32 exercises — no emojis, clean professional text only.

// ── Full exercise catalogue ───────────────────────────────────
export const EXERCISE_DATA = {
  pushups: {
    id: 'pushups', name: 'Push Ups', muscleGroup: 'chest',
    difficulty: 'beginner', minRepsForSession: 10,
    description: 'Classic upper-body exercise targeting chest, triceps, and shoulders.',
    targetAngles: {},
  },
  squats: {
    id: 'squats', name: 'Squats', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Fundamental lower-body compound movement for quads, hamstrings, and glutes.',
    targetAngles: {},
  },
  jumping_jacks: {
    id: 'jumping_jacks', name: 'Jumping Jacks', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 20,
    description: 'Full-body cardio exercise that elevates heart rate and warms up the body.',
    targetAngles: {},
  },
  lunges: {
    id: 'lunges', name: 'Lunges', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Unilateral lower-body exercise improving balance and leg strength.',
    targetAngles: {},
  },
  burpees: {
    id: 'burpees', name: 'Burpees', muscleGroup: 'full_body',
    difficulty: 'advanced', minRepsForSession: 8,
    description: 'High-intensity full-body exercise combining a squat, push-up, and jump.',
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
    description: 'Isometric core strengthening exercise held in a push-up position.',
    targetAngles: {},
  },
  sit_ups: {
    id: 'sit_ups', name: 'Sit Ups', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Classic abdominal exercise that works the entire core muscle group.',
    targetAngles: {},
  },
  crunches: {
    id: 'crunches', name: 'Crunches', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Isolation exercise targeting the rectus abdominis with controlled motion.',
    targetAngles: {},
  },
  leg_raises: {
    id: 'leg_raises', name: 'Leg Raises', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 12,
    description: 'Lower-abdominal exercise performed lying flat, raising legs to 90 degrees.',
    targetAngles: {},
  },
  tricep_dips: {
    id: 'tricep_dips', name: 'Tricep Dips', muscleGroup: 'arms',
    difficulty: 'beginner', minRepsForSession: 10,
    description: 'Bodyweight exercise using a chair or bench to isolate the triceps.',
    targetAngles: {},
  },
  bicep_curls: {
    id: 'bicep_curls', name: 'Bicep Curls', muscleGroup: 'arms',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Dumbbell isolation exercise targeting the biceps brachii.',
    targetAngles: {},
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
  front_raises: {
    id: 'front_raises', name: 'Front Raises', muscleGroup: 'shoulders',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Isolation exercise targeting the anterior deltoid, raised to shoulder height.',
    targetAngles: {},
  },
  high_knees: {
    id: 'high_knees', name: 'High Knees', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 30,
    description: 'Running in place with knees lifted high — excellent cardio warm-up.',
    targetAngles: {},
  },
  butt_kicks: {
    id: 'butt_kicks', name: 'Butt Kicks', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 30,
    description: 'Cardio drill where heels kick back to touch the glutes alternately.',
    targetAngles: {},
  },
  jump_rope: {
    id: 'jump_rope', name: 'Jump Rope', muscleGroup: 'full_body',
    difficulty: 'beginner', minRepsForSession: 30,
    description: 'Classic cardio exercise that improves coordination, agility, and endurance.',
    targetAngles: {},
  },
  box_jumps: {
    id: 'box_jumps', name: 'Box Jumps', muscleGroup: 'legs',
    difficulty: 'advanced', minRepsForSession: 10,
    description: 'Plyometric exercise jumping onto a raised platform to build explosive power.',
    targetAngles: {},
  },
  step_ups: {
    id: 'step_ups', name: 'Step Ups', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Unilateral leg exercise stepping onto a bench, targeting quads and glutes.',
    targetAngles: {},
  },
  wall_sit: {
    id: 'wall_sit', name: 'Wall Sit', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 1,
    description: 'Isometric hold against a wall at 90 degrees, building quad endurance.',
    targetAngles: {},
  },
  glute_bridges: {
    id: 'glute_bridges', name: 'Glute Bridges', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Hip-thrust movement lying on the floor that activates glutes and hamstrings.',
    targetAngles: {},
  },
  donkey_kicks: {
    id: 'donkey_kicks', name: 'Donkey Kicks', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'On all-fours exercise kicking one leg back to isolate the glute.',
    targetAngles: {},
  },
  fire_hydrants: {
    id: 'fire_hydrants', name: 'Fire Hydrants', muscleGroup: 'legs',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'On all-fours lateral leg raise that targets hip abductors and glutes.',
    targetAngles: {},
  },
  superman: {
    id: 'superman', name: 'Superman', muscleGroup: 'back',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Prone back extension exercise strengthening the erector spinae and glutes.',
    targetAngles: {},
  },
  bird_dog: {
    id: 'bird_dog', name: 'Bird Dog', muscleGroup: 'back',
    difficulty: 'beginner', minRepsForSession: 12,
    description: 'Opposite arm-and-leg extension on all fours for core stability and balance.',
    targetAngles: {},
  },
  side_plank: {
    id: 'side_plank', name: 'Side Plank', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 1,
    description: 'Lateral plank variation targeting the obliques and hip abductors.',
    targetAngles: {},
  },
  russian_twists: {
    id: 'russian_twists', name: 'Russian Twists', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Seated rotational exercise that targets the obliques with or without weight.',
    targetAngles: {},
  },
  bicycle_crunches: {
    id: 'bicycle_crunches', name: 'Bicycle Crunches', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Alternating elbow-to-knee crunch that engages both rectus and oblique abs.',
    targetAngles: {},
  },
  flutter_kicks: {
    id: 'flutter_kicks', name: 'Flutter Kicks', muscleGroup: 'core',
    difficulty: 'intermediate', minRepsForSession: 20,
    description: 'Rapid alternating leg kicks while lying supine to work lower abs.',
    targetAngles: {},
  },
  twisters: {
    id: 'twisters', name: 'Twisters', muscleGroup: 'core',
    difficulty: 'beginner', minRepsForSession: 15,
    description: 'Standing or seated trunk rotation exercise to improve core flexibility.',
    targetAngles: {},
  },
  dumbbell_rows: {
    id: 'dumbbell_rows', name: 'Dumbbell Rows', muscleGroup: 'back',
    difficulty: 'intermediate', minRepsForSession: 12,
    description: 'Unilateral pulling exercise targeting the lats, rhomboids, and rear delts.',
    targetAngles: {},
  },
}

// ── Side assignment ───────────────────────────────────────────
/**
 * Deterministically assigns an exercise to 'left' or 'right' panel
 * based on the sum of char codes of the exerciseId.
 * Same id always returns the same side.
 */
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
