// frontend/src/components/ExerciseIcon.jsx
import React from 'react'

/**
 * Renders a unique clean minimal SVG stick figure for each of the 32 exercises.
 *
 * Props:
 *   exerciseId — string key matching exercise ids
 *   size       — pixel size (default 32)
 *   color      — stroke / accent color (default '#E8825A')
 */
const ExerciseIcon = ({ exerciseId, size = 32, color = '#E8825A' }) => {
  const icons = {

    // ── Push Ups ───────────────────────────────────────────────
    pushups: (
      <>
        <circle cx="6" cy="14" r="2.5" />
        <line x1="8" y1="14" x2="22" y2="14" />
        <line x1="10" y1="14" x2="10" y2="19" />
        <line x1="20" y1="14" x2="20" y2="19" />
        <line x1="22" y1="14" x2="26" y2="16" />
        <line x1="8" y1="19" x2="26" y2="19" strokeOpacity="0.3" />
      </>
    ),

    // ── Squats ─────────────────────────────────────────────────
    squats: (
      <>
        <circle cx="16" cy="5" r="2.5" />
        <line x1="16" y1="7.5" x2="16" y2="15" />
        <line x1="16" y1="15" x2="10" y2="22" />
        <line x1="16" y1="15" x2="22" y2="22" />
        <line x1="10" y1="22" x2="13" y2="28" />
        <line x1="22" y1="22" x2="19" y2="28" />
        <line x1="16" y1="11" x2="8"  y2="16" />
        <line x1="16" y1="11" x2="24" y2="16" />
      </>
    ),

    // ── Jumping Jacks ──────────────────────────────────────────
    jumping_jacks: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="9"   x2="6"  y2="14" />
        <line x1="16" y1="9"   x2="26" y2="14" />
        <line x1="16" y1="18"  x2="8"  y2="27" />
        <line x1="16" y1="18"  x2="24" y2="27" />
      </>
    ),

    // ── Lunges ─────────────────────────────────────────────────
    lunges: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="15" />
        <line x1="16" y1="15"  x2="10" y2="22" />
        <line x1="10" y1="22"  x2="10" y2="28" />
        <line x1="16" y1="15"  x2="22" y2="20" />
        <line x1="22" y1="20"  x2="24" y2="28" />
        <line x1="16" y1="10"  x2="10" y2="15" />
        <line x1="16" y1="10"  x2="22" y2="15" />
      </>
    ),

    // ── Burpees ────────────────────────────────────────────────
    burpees: (
      <>
        <circle cx="16" cy="3" r="2.5" />
        <line x1="16" y1="5.5" x2="16" y2="16" />
        <line x1="16" y1="8"   x2="9"  y2="3"  />
        <line x1="16" y1="8"   x2="23" y2="3"  />
        <line x1="16" y1="16"  x2="11" y2="24" />
        <line x1="16" y1="16"  x2="21" y2="24" />
        <line x1="11" y1="24"  x2="8"  y2="27" />
        <line x1="21" y1="24"  x2="24" y2="27" />
      </>
    ),

    // ── Mountain Climbers ──────────────────────────────────────
    mountain_climbers: (
      <>
        <circle cx="5"  cy="12" r="2.2" />
        <line x1="7"  y1="12" x2="22" y2="10" />
        <line x1="9"  y1="12" x2="9"  y2="17" />
        <line x1="19" y1="11" x2="19" y2="16" />
        <line x1="22" y1="10" x2="17" y2="16" />
        <line x1="17" y1="16" x2="14" y2="20" />
        <line x1="22" y1="10" x2="26" y2="16" />
        <line x1="7"  y1="17" x2="27" y2="17" strokeOpacity="0.2" />
      </>
    ),

    // ── Plank ──────────────────────────────────────────────────
    plank: (
      <>
        <circle cx="5"  cy="13" r="2.2" />
        <line x1="7"  y1="14" x2="26" y2="14" />
        <line x1="9"  y1="14" x2="9"  y2="18" />
        <line x1="6"  y1="18" x2="12" y2="18" />
        <line x1="21" y1="14" x2="21" y2="18" />
        <line x1="18" y1="18" x2="24" y2="18" />
        <line x1="26" y1="14" x2="28" y2="16" />
        <line x1="5"  y1="18" x2="29" y2="18" strokeOpacity="0.2" />
      </>
    ),

    // ── Sit Ups ────────────────────────────────────────────────
    sit_ups: (
      <>
        <circle cx="22" cy="8" r="2.5" />
        <line x1="20" y1="10" x2="14" y2="18" />
        <circle cx="14" cy="18" r="1.5" fill={color} stroke="none" />
        <line x1="14" y1="18" x2="8"  y2="22" />
        <line x1="14" y1="18" x2="20" y2="22" />
        <line x1="8"  y1="22" x2="8"  y2="28" />
        <line x1="20" y1="22" x2="20" y2="28" />
        <line x1="18" y1="13" x2="12" y2="10" />
      </>
    ),

    // ── Crunches ───────────────────────────────────────────────
    crunches: (
      <>
        <circle cx="20" cy="11" r="2.5" />
        <line x1="18" y1="13" x2="10" y2="19" />
        <line x1="10" y1="19" x2="6"  y2="19" />
        <line x1="10" y1="19" x2="16" y2="24" />
        <line x1="16" y1="24" x2="20" y2="28" />
        <line x1="18" y1="13" x2="22" y2="10" />
        <line x1="18" y1="13" x2="24" y2="14" />
        <line x1="4"  y1="28" x2="28" y2="28" strokeOpacity="0.2" />
      </>
    ),

    // ── Leg Raises ─────────────────────────────────────────────
    leg_raises: (
      <>
        <circle cx="6"  cy="18" r="2.5" />
        <line x1="8"  y1="20" x2="22" y2="20" />
        <line x1="22" y1="20" x2="26" y2="8"  />
        <line x1="26" y1="8"  x2="28" y2="6"  />
        <line x1="10" y1="20" x2="10" y2="24" />
        <line x1="18" y1="20" x2="18" y2="24" />
        <line x1="4"  y1="24" x2="22" y2="24" strokeOpacity="0.2" />
      </>
    ),

    // ── Tricep Dips ────────────────────────────────────────────
    tricep_dips: (
      <>
        <circle cx="16" cy="6" r="2.5" />
        <line x1="16" y1="8.5" x2="16" y2="18" />
        <line x1="16" y1="11"  x2="8"  y2="14" />
        <line x1="8"  y1="14"  x2="8"  y2="20" />
        <line x1="16" y1="11"  x2="24" y2="14" />
        <line x1="24" y1="14"  x2="24" y2="20" />
        <line x1="16" y1="18"  x2="13" y2="26" />
        <line x1="16" y1="18"  x2="19" y2="26" />
        <line x1="5"  y1="20"  x2="11" y2="20" strokeOpacity="0.4" />
        <line x1="21" y1="20"  x2="27" y2="20" strokeOpacity="0.4" />
      </>
    ),

    // ── Bicep Curls ────────────────────────────────────────────
    bicep_curls: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="10"  x2="10" y2="15" />
        <line x1="16" y1="10"  x2="22" y2="12" />
        <line x1="22" y1="12"  x2="20" y2="8"  />
        <circle cx="20" cy="7" r="2" fill={color} stroke="none" opacity="0.5" />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
      </>
    ),

    // ── Shoulder Press ─────────────────────────────────────────
    shoulder_press: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="9"   x2="9"  y2="12" />
        <line x1="9"  y1="12"  x2="7"  y2="5"  />
        <line x1="16" y1="9"   x2="23" y2="12" />
        <line x1="23" y1="12"  x2="25" y2="5"  />
        <line x1="5"  y1="4"   x2="27" y2="4"  strokeOpacity="0.5" />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
      </>
    ),

    // ── Lateral Raises ─────────────────────────────────────────
    lateral_raises: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="10"  x2="5"  y2="10" />
        <line x1="16" y1="10"  x2="27" y2="10" />
        <circle cx="4"  cy="10" r="1.5" fill={color} stroke="none" opacity="0.5" />
        <circle cx="28" cy="10" r="1.5" fill={color} stroke="none" opacity="0.5" />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
      </>
    ),

    // ── Front Raises ───────────────────────────────────────────
    front_raises: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="10"  x2="8"  y2="6"  />
        <line x1="16" y1="10"  x2="24" y2="6"  />
        <circle cx="7"  cy="5" r="1.5" fill={color} stroke="none" opacity="0.5" />
        <circle cx="25" cy="5" r="1.5" fill={color} stroke="none" opacity="0.5" />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
      </>
    ),

    // ── High Knees ─────────────────────────────────────────────
    high_knees: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="16" />
        <line x1="16" y1="10"  x2="22" y2="14" />
        <line x1="16" y1="10"  x2="10" y2="7"  />
        <line x1="16" y1="16"  x2="11" y2="20" />
        <line x1="11" y1="20"  x2="14" y2="16" />
        <line x1="16" y1="16"  x2="20" y2="24" />
        <line x1="20" y1="24"  x2="21" y2="28" />
      </>
    ),

    // ── Butt Kicks ─────────────────────────────────────────────
    butt_kicks: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="16" />
        <line x1="16" y1="10"  x2="9"  y2="13" />
        <line x1="16" y1="10"  x2="23" y2="7"  />
        <line x1="16" y1="16"  x2="13" y2="24" />
        <line x1="13" y1="24"  x2="12" y2="28" />
        <line x1="16" y1="16"  x2="20" y2="20" />
        <line x1="20" y1="20"  x2="18" y2="14" />
      </>
    ),

    // ── Jump Rope ──────────────────────────────────────────────
    jump_rope: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="16" />
        <line x1="16" y1="10"  x2="8"  y2="16" />
        <line x1="16" y1="10"  x2="24" y2="16" />
        <line x1="16" y1="16"  x2="12" y2="22" />
        <line x1="16" y1="16"  x2="20" y2="22" />
        <path d="M6 18 Q16 28 26 18" strokeOpacity="0.5" />
        <circle cx="7"  cy="17" r="1.5" fill={color} stroke="none" opacity="0.6" />
        <circle cx="25" cy="17" r="1.5" fill={color} stroke="none" opacity="0.6" />
      </>
    ),

    // ── Box Jumps ──────────────────────────────────────────────
    box_jumps: (
      <>
        <rect x="10" y="22" width="12" height="8" rx="1" strokeOpacity="0.5" />
        <circle cx="16" cy="6" r="2.5" />
        <line x1="16" y1="8.5" x2="16" y2="17" />
        <line x1="16" y1="11"  x2="9"  y2="7"  />
        <line x1="16" y1="11"  x2="23" y2="7"  />
        <line x1="16" y1="17"  x2="12" y2="22" />
        <line x1="16" y1="17"  x2="20" y2="22" />
      </>
    ),

    // ── Step Ups ───────────────────────────────────────────────
    step_ups: (
      <>
        <rect x="16" y="22" width="14" height="6" rx="1" strokeOpacity="0.4" />
        <circle cx="14" cy="6" r="2.5" />
        <line x1="14" y1="8.5" x2="14" y2="18" />
        <line x1="14" y1="12"  x2="8"  y2="16" />
        <line x1="14" y1="12"  x2="20" y2="14" />
        <line x1="14" y1="18"  x2="20" y2="22" />
        <line x1="14" y1="18"  x2="10" y2="26" />
      </>
    ),

    // ── Wall Sit ───────────────────────────────────────────────
    wall_sit: (
      <>
        <line x1="26" y1="4"  x2="26" y2="30" strokeOpacity="0.3" />
        <circle cx="20" cy="7" r="2.5" />
        <line x1="22" y1="9.5" x2="24" y2="20" />
        <line x1="24" y1="20"  x2="10" y2="20" />
        <line x1="10" y1="20"  x2="10" y2="28" />
        <line x1="22" y1="20"  x2="22" y2="28" />
        <line x1="22" y1="14"  x2="16" y2="20" />
      </>
    ),

    // ── Glute Bridges ──────────────────────────────────────────
    glute_bridges: (
      <>
        <circle cx="5"  cy="22" r="2.2" />
        <line x1="7"  y1="23" x2="14" y2="23" />
        <line x1="14" y1="23" x2="20" y2="16" />
        <line x1="20" y1="16" x2="24" y2="22" />
        <line x1="24" y1="22" x2="24" y2="28" />
        <line x1="10" y1="23" x2="10" y2="27" />
        <line x1="3"  y1="28" x2="28" y2="28" strokeOpacity="0.2" />
      </>
    ),

    // ── Donkey Kicks ───────────────────────────────────────────
    donkey_kicks: (
      <>
        <circle cx="6"  cy="12" r="2.2" />
        <line x1="8"  y1="13" x2="20" y2="13" />
        <line x1="10" y1="13" x2="10" y2="19" />
        <line x1="16" y1="13" x2="16" y2="19" />
        <line x1="20" y1="13" x2="22" y2="19" />
        <line x1="22" y1="19" x2="22" y2="25" />
        <line x1="20" y1="13" x2="24" y2="10" />
        <line x1="24" y1="10" x2="28" y2="6"  />
        <line x1="8"  y1="19" x2="24" y2="19" strokeOpacity="0.2" />
      </>
    ),

    // ── Fire Hydrants ──────────────────────────────────────────
    fire_hydrants: (
      <>
        <circle cx="6"  cy="13" r="2.2" />
        <line x1="8"  y1="14" x2="20" y2="14" />
        <line x1="10" y1="14" x2="10" y2="20" />
        <line x1="16" y1="14" x2="16" y2="20" />
        <line x1="20" y1="14" x2="22" y2="20" />
        <line x1="22" y1="20" x2="22" y2="26" />
        <line x1="20" y1="14" x2="26" y2="12" />
        <line x1="26" y1="12" x2="28" y2="18" />
        <line x1="8"  y1="20" x2="24" y2="20" strokeOpacity="0.2" />
      </>
    ),

    // ── Superman ───────────────────────────────────────────────
    superman: (
      <>
        <circle cx="16" cy="16" r="2.2" />
        <line x1="16" y1="18" x2="16" y2="22" />
        <line x1="16" y1="18" x2="8"  y2="13" />
        <line x1="16" y1="18" x2="24" y2="13" />
        <line x1="16" y1="22" x2="10" y2="26" />
        <line x1="16" y1="22" x2="22" y2="26" />
        <line x1="10" y1="20" x2="22" y2="20" strokeOpacity="0.2" />
      </>
    ),

    // ── Bird Dog ───────────────────────────────────────────────
    bird_dog: (
      <>
        <circle cx="8"  cy="13" r="2.2" />
        <line x1="10" y1="14" x2="22" y2="14" />
        <line x1="12" y1="14" x2="12" y2="20" />
        <line x1="10" y1="14" x2="4"  y2="10" />
        <line x1="20" y1="14" x2="20" y2="20" />
        <line x1="22" y1="14" x2="28" y2="10" />
        <line x1="10" y1="20" x2="22" y2="20" strokeOpacity="0.2" />
      </>
    ),

    // ── Side Plank ─────────────────────────────────────────────
    side_plank: (
      <>
        <circle cx="7"  cy="10" r="2.2" />
        <line x1="9"  y1="12" x2="24" y2="20" />
        <line x1="11" y1="13" x2="11" y2="20" />
        <line x1="16" y1="16" x2="16" y2="8"  />
        <line x1="24" y1="20" x2="26" y2="22" />
        <line x1="9"  y1="20" x2="28" y2="20" strokeOpacity="0.2" />
      </>
    ),

    // ── Russian Twists ─────────────────────────────────────────
    russian_twists: (
      <>
        <circle cx="20" cy="10" r="2.5" />
        <line x1="18" y1="12" x2="12" y2="20" />
        <circle cx="12" cy="20" r="1.5" fill={color} stroke="none" opacity="0.5" />
        <line x1="12" y1="20" x2="20" y2="25" />
        <line x1="12" y1="20" x2="16" y2="26" />
        <line x1="16" y1="15" x2="24" y2="18" />
        <line x1="8"  y1="26" x2="24" y2="26" strokeOpacity="0.2" />
      </>
    ),

    // ── Bicycle Crunches ───────────────────────────────────────
    bicycle_crunches: (
      <>
        <circle cx="8"  cy="14" r="2.2" />
        <line x1="10" y1="16" x2="18" y2="18" />
        <circle cx="18" cy="18" r="1.5" fill={color} stroke="none" opacity="0.5" />
        <line x1="10" y1="16" x2="6"  y2="12" />
        <line x1="6"  y1="12" x2="14" y2="12" />
        <line x1="18" y1="18" x2="14" y2="12" />
        <line x1="18" y1="18" x2="26" y2="14" />
        <line x1="6"  y1="22" x2="26" y2="22" strokeOpacity="0.2" />
      </>
    ),

    // ── Flutter Kicks ──────────────────────────────────────────
    flutter_kicks: (
      <>
        <circle cx="5"  cy="18" r="2.2" />
        <line x1="7"  y1="20" x2="20" y2="20" />
        <line x1="20" y1="20" x2="26" y2="14" />
        <line x1="20" y1="20" x2="28" y2="18" />
        <line x1="9"  y1="20" x2="9"  y2="24" />
        <line x1="15" y1="20" x2="15" y2="24" />
        <line x1="5"  y1="24" x2="22" y2="24" strokeOpacity="0.2" />
      </>
    ),

    // ── Twisters ───────────────────────────────────────────────
    twisters: (
      <>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="11"  x2="6"  y2="13" />
        <line x1="16" y1="11"  x2="26" y2="9"  />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
        <path d="M8 9 Q16 6 24 13" strokeOpacity="0.3" strokeDasharray="2 2" />
      </>
    ),

    // ── Dumbbell Rows ──────────────────────────────────────────
    dumbbell_rows: (
      <>
        <circle cx="8"  cy="10" r="2.2" />
        <line x1="10" y1="12" x2="22" y2="16" />
        <line x1="12" y1="13" x2="12" y2="20" />
        <line x1="12" y1="20" x2="10" y2="26" />
        <line x1="22" y1="16" x2="22" y2="26" />
        <line x1="20" y1="15" x2="22" y2="10" />
        <line x1="20" y1="15" x2="24" y2="20" strokeOpacity="0.3" />
        <line x1="21" y1="9"  x2="25" y2="9"  />
        <circle cx="21" cy="9" r="1.5" fill={color} stroke="none" opacity="0.6" />
        <circle cx="25" cy="9" r="1.5" fill={color} stroke="none" opacity="0.6" />
      </>
    ),
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Fallback to pushups if exerciseId is unknown */}
      {icons[exerciseId] ?? icons['pushups']}
    </svg>
  )
}

export default ExerciseIcon
