// frontend/src/components/AnimatedExerciseIcon.jsx
import React from 'react'

/**
 * Renders an animated SVG stick figure for the 20 final exercises.
 * Keyframe animations run continuously:
 *   - Normal speed (1.8s) when isActive is true
 *   - Slow speed (3.6s) when isActive is false
 *
 * Props:
 *   exerciseId — string key matching exercise ids
 *   size       — pixel size (default 44)
 *   isActive   — boolean, controls animation speed
 *   color      — stroke / accent color (default '#E8825A')
 */
const AnimatedExerciseIcon = ({ exerciseId, size = 44, isActive = false, color = '#E8825A' }) => {
  const animDuration = isActive ? '1.8s' : '3.6s'

  const icons = {
    // ── Column 1 ───────────────────────────────────────────────
    pushups: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes pushup_anim { 0%,100% { transform: translateY(0px) } 50% { transform: translateY(3px) } }
          .pushup_group { animation: pushup_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="6" cy="14" r="2.5" />
        <g className="pushup_group">
          <line x1="8" y1="14" x2="22" y2="14" />
          <line x1="10" y1="14" x2="10" y2="19" />
          <line x1="20" y1="14" x2="20" y2="19" />
          <line x1="22" y1="14" x2="26" y2="16" />
        </g>
        <line x1="8" y1="19" x2="26" y2="19" strokeOpacity="0.2" />
      </svg>
    ),

    jumping_jacks: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes jumpjack_anim { 0%,100% { transform: scaleX(0.7) } 50% { transform: scaleX(1) } }
          .jumpjack_group { animation: jumpjack_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <g className="jumpjack_group">
          <line x1="16" y1="9"   x2="6"  y2="14" />
          <line x1="16" y1="9"   x2="26" y2="14" />
          <line x1="16" y1="18"  x2="8"  y2="27" />
          <line x1="16" y1="18"  x2="24" y2="27" />
        </g>
      </svg>
    ),

    mountain_climbers: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes mountainclimber_anim { 0%,100% { transform: translateX(0) } 50% { transform: translateX(2px) } }
          .mountainclimber_group { animation: mountainclimber_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="5"  cy="12" r="2.2" />
        <line x1="7"  y1="12" x2="22" y2="10" />
        <line x1="9"  y1="12" x2="9"  y2="17" />
        <line x1="19" y1="11" x2="19" y2="16" />
        <g className="mountainclimber_group">
          <line x1="22" y1="10" x2="17" y2="16" />
          <line x1="17" y1="16" x2="14" y2="20" />
          <line x1="22" y1="10" x2="26" y2="16" />
        </g>
        <line x1="7"  y1="17" x2="27" y2="17" strokeOpacity="0.2" />
      </svg>
    ),

    plank: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes plank_anim { 0%,100% { transform: translateY(0) } 50% { transform: translateY(1px) } }
          .plank_group { animation: plank_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="5"  cy="13" r="2.2" />
        <g className="plank_group">
          <line x1="7"  y1="14" x2="26" y2="14" />
          <line x1="9"  y1="14" x2="9"  y2="18" />
          <line x1="6"  y1="18" x2="12" y2="18" />
          <line x1="21" y1="14" x2="21" y2="18" />
          <line x1="18" y1="18" x2="24" y2="18" />
          <line x1="26" y1="14" x2="28" y2="16" />
        </g>
        <line x1="5"  y1="18" x2="29" y2="18" strokeOpacity="0.2" />
      </svg>
    ),

    sit_ups: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes situp_anim { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-15deg) } }
          .situp_group { animation: situp_anim ${animDuration} ease-in-out infinite; transform-origin: 14px 18px; }
        `}</style>
        <circle cx="14" cy="18" r="1.5" fill={color} stroke="none" />
        <line x1="14" y1="18" x2="8"  y2="22" />
        <line x1="14" y1="18" x2="20" y2="22" />
        <line x1="8"  y1="22" x2="8"  y2="28" />
        <line x1="20" y1="22" x2="20" y2="28" />
        <g className="situp_group">
          <circle cx="22" cy="8" r="2.5" />
          <line x1="20" y1="10" x2="14" y2="18" />
          <line x1="18" y1="13" x2="12" y2="10" />
        </g>
      </svg>
    ),

    // ── Column 2 ───────────────────────────────────────────────
    squats: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes squat_anim { 0%,100% { transform: translateY(0) scaleY(1) } 50% { transform: translateY(4px) scaleY(0.88) } }
          .squat_group { animation: squat_anim ${animDuration} ease-in-out infinite; transform-origin: bottom center; }
        `}</style>
        <circle cx="16" cy="5" r="2.5" />
        <g className="squat_group">
          <line x1="16" y1="7.5" x2="16" y2="15" />
          <line x1="16" y1="15" x2="10" y2="22" />
          <line x1="16" y1="15" x2="22" y2="22" />
          <line x1="10" y1="22" x2="13" y2="28" />
          <line x1="22" y1="22" x2="19" y2="28" />
          <line x1="16" y1="11" x2="8"  y2="16" />
          <line x1="16" y1="11" x2="24" y2="16" />
        </g>
      </svg>
    ),

    burpees: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes burpee_anim { 0%,100% { transform: translateY(0) scaleY(1) } 40% { transform: translateY(4px) scaleY(0.75) } 70% { transform: translateY(-3px) scaleY(1) } }
          .burpee_group { animation: burpee_anim ${animDuration} ease-in-out infinite; transform-origin: bottom center; }
        `}</style>
        <g className="burpee_group">
          <circle cx="16" cy="3" r="2.5" />
          <line x1="16" y1="5.5" x2="16" y2="16" />
          <line x1="16" y1="8"   x2="9"  y2="3"  />
          <line x1="16" y1="8"   x2="23" y2="3"  />
          <line x1="16" y1="16"  x2="11" y2="24" />
          <line x1="16" y1="16"  x2="21" y2="24" />
          <line x1="11" y1="24"  x2="8"  y2="27" />
          <line x1="21" y1="24"  x2="24" y2="27" />
        </g>
      </svg>
    ),

    high_knees: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes highknee_anim { 0%,33% { transform: translateY(0) } 33%,66% { transform: translateY(-3px) } 66%,100% { transform: translateY(0) } }
          .highknee_group { animation: highknee_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="16" />
        <line x1="16" y1="10"  x2="22" y2="14" />
        <line x1="16" y1="10"  x2="10" y2="7"  />
        <g className="highknee_group">
          <line x1="16" y1="16"  x2="11" y2="20" />
          <line x1="11" y1="20"  x2="14" y2="16" />
          <line x1="16" y1="16"  x2="20" y2="24" />
          <line x1="20" y1="24"  x2="21" y2="28" />
        </g>
      </svg>
    ),

    lunges: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes lunge_anim { 0%,100% { transform: translateX(0) } 50% { transform: translateX(-2px) } }
          .lunge_group { animation: lunge_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="16" cy="4" r="2.5" />
        <g className="lunge_group">
          <line x1="16" y1="6.5" x2="16" y2="15" />
          <line x1="16" y1="15"  x2="10" y2="22" />
          <line x1="10" y1="22"  x2="10" y2="28" />
          <line x1="16" y1="15"  x2="22" y2="20" />
          <line x1="22" y1="20"  x2="24" y2="28" />
          <line x1="16" y1="10"  x2="10" y2="15" />
          <line x1="16" y1="10"  x2="22" y2="15" />
        </g>
      </svg>
    ),

    crunches: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes crunch_anim { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-10deg) } }
          .crunch_group { animation: crunch_anim ${animDuration} ease-in-out infinite; transform-origin: 10px 19px; }
        `}</style>
        <line x1="10" y1="19" x2="6"  y2="19" />
        <line x1="10" y1="19" x2="16" y2="24" />
        <line x1="16" y1="24" x2="20" y2="28" />
        <line x1="4"  y1="28" x2="28" y2="28" strokeOpacity="0.2" />
        <g className="crunch_group">
          <circle cx="20" cy="11" r="2.5" />
          <line x1="18" y1="13" x2="10" y2="19" />
          <line x1="18" y1="13" x2="22" y2="10" />
          <line x1="18" y1="13" x2="24" y2="14" />
        </g>
      </svg>
    ),

    // ── Column 3 ───────────────────────────────────────────────
    jump_rope: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes jumprope_anim { 0%,100% { transform: translateY(0) } 40% { transform: translateY(-4px) } }
          .jumprope_group { animation: jumprope_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <g className="jumprope_group">
          <circle cx="16" cy="4" r="2.5" />
          <line x1="16" y1="6.5" x2="16" y2="16" />
          <line x1="16" y1="10"  x2="8"  y2="16" />
          <line x1="16" y1="10"  x2="24" y2="16" />
          <line x1="16" y1="16"  x2="12" y2="22" />
          <line x1="16" y1="16"  x2="20" y2="22" />
          <path d="M6 18 Q16 28 26 18" strokeOpacity="0.4" />
          <circle cx="7"  cy="17" r="1.5" fill={color} stroke="none" opacity="0.6" />
          <circle cx="25" cy="17" r="1.5" fill={color} stroke="none" opacity="0.6" />
        </g>
      </svg>
    ),

    bicep_curls: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes bicepcurl_anim { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-40deg) } }
          .bicepcurl_group { animation: bicepcurl_anim ${animDuration} ease-in-out infinite; transform-origin: 22px 12px; }
        `}</style>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="10"  x2="10" y2="15" />
        <line x1="16" y1="10"  x2="22" y2="12" />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
        <g className="bicepcurl_group">
          <line x1="22" y1="12"  x2="20" y2="8"  />
          <circle cx="20" cy="7" r="2" fill={color} stroke="none" opacity="0.5" />
        </g>
      </svg>
    ),

    dumbbell_rows: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes dumbbellrow_anim { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
          .dumbbellrow_group { animation: dumbbellrow_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="8"  cy="10" r="2.2" />
        <line x1="10" y1="12" x2="22" y2="16" />
        <line x1="12" y1="13" x2="12" y2="20" />
        <line x1="12" y1="20" x2="10" y2="26" />
        <line x1="22" y1="16" x2="22" y2="26" />
        <line x1="20" y1="15" x2="22" y2="10" />
        <line x1="20" y1="15" x2="24" y2="20" strokeOpacity="0.2" />
        <g className="dumbbellrow_group">
          <line x1="21" y1="9"  x2="25" y2="9"  />
          <circle cx="21" cy="9" r="1.5" fill={color} stroke="none" opacity="0.6" />
          <circle cx="25" cy="9" r="1.5" fill={color} stroke="none" opacity="0.6" />
        </g>
      </svg>
    ),

    leg_raises: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes legraise_anim { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-40deg) } }
          .legraise_group { animation: legraise_anim ${animDuration} ease-in-out infinite; transform-origin: 22px 20px; }
        `}</style>
        <circle cx="6"  cy="18" r="2.5" />
        <line x1="8"  y1="20" x2="22" y2="20" />
        <line x1="10" y1="20" x2="10" y2="24" />
        <line x1="18" y1="20" x2="18" y2="24" />
        <line x1="4"  y1="24" x2="22" y2="24" strokeOpacity="0.2" />
        <g className="legraise_group">
          <line x1="22" y1="20" x2="26" y2="8"  />
          <line x1="26" y1="8"  x2="28" y2="6"  />
        </g>
      </svg>
    ),

    russian_twists: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes russiantwist_anim { 0%,100% { transform: rotate(-15deg) } 50% { transform: rotate(15deg) } }
          .russiantwist_group { animation: russiantwist_anim ${animDuration} ease-in-out infinite; transform-origin: 12px 20px; }
        `}</style>
        <circle cx="12" cy="20" r="1.5" fill={color} stroke="none" opacity="0.5" />
        <line x1="12" y1="20" x2="20" y2="25" />
        <line x1="12" y1="20" x2="16" y2="26" />
        <line x1="8"  y1="26" x2="24" y2="26" strokeOpacity="0.2" />
        <g className="russiantwist_group">
          <circle cx="20" cy="10" r="2.5" />
          <line x1="18" y1="12" x2="12" y2="20" />
          <line x1="16" y1="15" x2="24" y2="18" />
        </g>
      </svg>
    ),

    // ── Column 4 ───────────────────────────────────────────────
    pullups: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes pullup_anim { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }
          .pullup_group { animation: pullup_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <line x1="4" y1="5" x2="28" y2="5" strokeOpacity="0.5" />
        <g className="pullup_group">
          <circle cx="16" cy="12" r="2.5" />
          <line x1="16" y1="14.5" x2="16" y2="23" />
          <line x1="16" y1="16" x2="8" y2="5" />
          <line x1="16" y1="16" x2="24" y2="5" />
          <line x1="16" y1="23" x2="12" y2="30" />
          <line x1="16" y1="23" x2="20" y2="30" />
        </g>
      </svg>
    ),

    shoulder_press: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes shoulderpress_anim { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
          .shoulderpress_group { animation: shoulderpress_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="5"  y1="4"   x2="27" y2="4"  strokeOpacity="0.5" />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
        <g className="shoulderpress_group">
          <line x1="16" y1="9"   x2="9"  y2="12" />
          <line x1="9"  y1="12"  x2="7"  y2="5"  />
          <line x1="16" y1="9"   x2="23" y2="12" />
          <line x1="23" y1="12"  x2="25" y2="5"  />
        </g>
      </svg>
    ),

    lateral_raises: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes lateralraise_left_anim { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(30deg) } }
          @keyframes lateralraise_right_anim { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-30deg) } }
          .lateralraise_left { animation: lateralraise_left_anim ${animDuration} ease-in-out infinite; transform-origin: 16px 10px; }
          .lateralraise_right { animation: lateralraise_right_anim ${animDuration} ease-in-out infinite; transform-origin: 16px 10px; }
        `}</style>
        <circle cx="16" cy="4" r="2.5" />
        <line x1="16" y1="6.5" x2="16" y2="18" />
        <line x1="16" y1="18"  x2="12" y2="27" />
        <line x1="16" y1="18"  x2="20" y2="27" />
        <g className="lateralraise_left">
          <line x1="16" y1="10"  x2="5"  y2="10" />
          <circle cx="4"  cy="10" r="1.5" fill={color} stroke="none" opacity="0.5" />
        </g>
        <g className="lateralraise_right">
          <line x1="16" y1="10"  x2="27" y2="10" />
          <circle cx="28" cy="10" r="1.5" fill={color} stroke="none" opacity="0.5" />
        </g>
      </svg>
    ),

    bicycle_crunches: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes bicyclecrunch_anim { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(15deg) } }
          .bicyclecrunch_group { animation: bicyclecrunch_anim ${animDuration} ease-in-out infinite; transform-origin: 18px 18px; }
        `}</style>
        <circle cx="8"  cy="14" r="2.2" />
        <line x1="10" y1="16" x2="18" y2="18" />
        <line x1="10" y1="16" x2="6"  y2="12" />
        <line x1="6"  y1="12" x2="14" y2="12" />
        <line x1="6"  y1="22" x2="26" y2="22" strokeOpacity="0.2" />
        <g className="bicyclecrunch_group">
          <circle cx="18" cy="18" r="1.5" fill={color} stroke="none" opacity="0.5" />
          <line x1="18" y1="18" x2="14" y2="12" />
          <line x1="18" y1="18" x2="26" y2="14" />
        </g>
      </svg>
    ),

    glute_bridges: (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <style>{`
          @keyframes glutebridge_anim { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }
          .glutebridge_group { animation: glutebridge_anim ${animDuration} ease-in-out infinite; transform-origin: center; }
        `}</style>
        <circle cx="5"  cy="22" r="2.2" />
        <line x1="24" y1="22" x2="24" y2="28" />
        <line x1="3"  y1="28" x2="28" y2="28" strokeOpacity="0.2" />
        <g className="glutebridge_group">
          <line x1="7"  y1="23" x2="14" y2="23" />
          <line x1="14" y1="23" x2="20" y2="16" />
          <line x1="20" y1="16" x2="24" y2="22" />
          <line x1="10" y1="23" x2="10" y2="27" />
        </g>
      </svg>
    ),
  }

  return icons[exerciseId] || icons['pushups']
}

export default AnimatedExerciseIcon
