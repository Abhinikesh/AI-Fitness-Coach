// frontend/src/hooks/useAudioCoach.js
import { useState, useRef, useCallback, useEffect } from 'react'
import api from '../utils/api'

// ── Milestone rep counts that trigger compliments ─────────────
const MILESTONES = [5, 10, 15, 20, 25, 30, 40, 50]

// ── Message pools ─────────────────────────────────────────────
const SESSION_START_MESSAGES = [
  "Let's get started! I'm watching your form, so give it your best.",
  "Alright, training session started. I'm here to help you with every rep.",
  "Welcome back! Let's crush this workout together.",
  "Session started. Show me what you've got!",
]

const REST_MESSAGES = [
  "You've been going strong! Consider taking a 30-second breather.",
  "Great effort so far. A short rest could help you finish strong.",
  "Don't forget to breathe and stay hydrated. Take a quick break if needed.",
]

const IDLE_MESSAGES = [
  "Ready when you are! Pick an exercise to begin.",
  "Take your time, I'm here whenever you're ready to move.",
  "Standing by — start any exercise and I'll start counting.",
]

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function milestoneCompliment(repCount, exerciseName) {
  if (repCount <= 5)  return `${repCount} ${exerciseName} done! Nice start — keep that energy.`
  if (repCount <= 10) return pickRandom([
    `${repCount} ${exerciseName} done! You're warming up nicely.`,
    `Great job, double digits on ${exerciseName}!`,
  ])
  if (repCount <= 20) return pickRandom([
    `${repCount} ${exerciseName} — you're crushing it! Keep going.`,
    `Halfway to greatness on ${exerciseName}, keep pushing!`,
  ])
  if (repCount <= 30) return pickRandom([
    `${repCount} ${exerciseName}! Outstanding work, your form is looking strong.`,
    `You're on fire today — ${repCount} ${exerciseName} already!`,
  ])
  return pickRandom([
    `${repCount} ${exerciseName} — incredible stamina! You should be proud.`,
    `That's elite level effort on ${exerciseName} right there!`,
  ])
}

/**
 * Audio coaching hook using the Web Speech API (SpeechSynthesis).
 *
 * Returned object:
 *   speak, isMuted, isSpeaking, toggleMute, stopAll,
 *   announceSessionStart, announceSessionEnd,
 *   checkRepMilestone, giveFormCorrection,
 *   suggestRest, promptIdleUser, recommendExercise
 */
export default function useAudioCoach() {
  const [isMuted,    setIsMuted]    = useState(
    () => JSON.parse(localStorage.getItem('audioCoachMuted') ?? 'false')
  )
  const [isSpeaking, setIsSpeaking] = useState(false)

  const queue                   = useRef([])
  const isProcessingQueue       = useRef(false)
  const lastFormCorrectionTime  = useRef(0)
  const lastRestReminderTime    = useRef(0)
  const lastIdlePromptTime      = useRef(0)
  const sessionStartAnnounced   = useRef(false)
  const repMilestonesSpoken     = useRef({})   // { "pushups_10": true, … }
  const aiMessageCache          = useRef({})   // { [messageType]: { text, timestamp, contextKey } }

  const generateAIMessage = useCallback(async (messageType, context = {}) => {
    const cacheKey = messageType
    const contextKey = JSON.stringify(context)
    const cached = aiMessageCache.current[cacheKey]

    if (cached && Date.now() - cached.timestamp < 30000 && cached.contextKey === contextKey) {
      return cached.text
    }

    try {
      const response = await api.post('/api/coach/message', {
        messageType,
        ...context
      })
      if (response.data.success && response.data.message) {
        const text = response.data.message
        aiMessageCache.current[cacheKey] = {
          text,
          timestamp: Date.now(),
          contextKey
        }
        return text
      }
      return null
    } catch (error) {
      return null // Fallback to hardcoded
    }
  }, [])

  // ── Prefer a natural English voice ───────────────────────────
  const pickVoice = useCallback(() => {
    const voices = window.speechSynthesis?.getVoices?.() ?? []
    return (
      voices.find((v) =>
        v.name.includes('Google US English') ||
        v.name.includes('Samantha') ||
        (v.lang === 'en-US' && v.name.toLowerCase().includes('female'))
      ) ??
      voices.find((v) => v.lang === 'en-US') ??
      voices[0] ??
      null
    )
  }, [])

  // ── Process next item in queue ────────────────────────────────
  const processQueue = useCallback(() => {
    if (isProcessingQueue.current) return
    if (queue.current.length === 0) return
    if (!window.speechSynthesis) return

    isProcessingQueue.current = true
    const text = queue.current.shift()

    const utterance    = new SpeechSynthesisUtterance(text)
    utterance.rate     = 1.05
    utterance.pitch    = 1.0
    utterance.volume   = 1.0

    const voice = pickVoice()
    if (voice) utterance.voice = voice

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend   = () => {
      setIsSpeaking(false)
      isProcessingQueue.current = false
      processQueue()
    }
    utterance.onerror = () => {
      setIsSpeaking(false)
      isProcessingQueue.current = false
      processQueue()
    }

    window.speechSynthesis.speak(utterance)
  }, [pickVoice])

  // ── Core speak ────────────────────────────────────────────────
  const speak = useCallback((text, priority = 'normal') => {
    if (!text) return
    if (isMuted)  return
    if (!window.speechSynthesis) return

    if (priority === 'high') {
      // Pre-empt everything currently queued
      window.speechSynthesis.cancel()
      queue.current             = [text]
      isProcessingQueue.current = false
    } else {
      queue.current.push(text)
    }
    processQueue()
  }, [isMuted, processQueue])

  // ── Stop all speech ───────────────────────────────────────────
  const stopAll = useCallback(() => {
    window.speechSynthesis?.cancel()
    queue.current             = []
    isProcessingQueue.current = false
    setIsSpeaking(false)
  }, [])

  // ── Toggle mute ───────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      localStorage.setItem('audioCoachMuted', JSON.stringify(next))
      if (next) {
        window.speechSynthesis?.cancel()
        queue.current             = []
        isProcessingQueue.current = false
        setIsSpeaking(false)
      }
      return next
    })
  }, [])

  // ── Session start ─────────────────────────────────────────────
  const announceSessionStart = useCallback(async () => {
    if (sessionStartAnnounced.current) return
    sessionStartAnnounced.current = true

    const aiMessage = await generateAIMessage('start', {})
    if (aiMessage) {
      speak(aiMessage, 'high')
      return
    }
    speak(pickRandom(SESSION_START_MESSAGES), 'high')
  }, [speak, generateAIMessage])

  // ── Session end ───────────────────────────────────────────────
  const announceSessionEnd = useCallback(async (stats = {}) => {
    const { totalReps = 0, exerciseCount = 0, duration = 0 } = stats
    const mins = Math.max(1, Math.round(duration / 60))

    const aiMessage = await generateAIMessage('end', {
      totalReps,
      exerciseCount,
      sessionMinutes: mins
    })
    if (aiMessage) {
      speak(aiMessage, 'high')
      sessionStartAnnounced.current = false
      repMilestonesSpoken.current   = {}
      return
    }

    const msg  = `Great session! You completed ${totalReps} reps across ${exerciseCount} exercises in ${mins} minute${mins !== 1 ? 's' : ''}. Well done!`
    speak(msg, 'high')
    sessionStartAnnounced.current = false
    repMilestonesSpoken.current   = {}
  }, [speak, generateAIMessage])

  // ── Rep milestone ─────────────────────────────────────────────
  const checkRepMilestone = useCallback(async (exerciseId, exerciseName, repCount) => {
    if (!MILESTONES.includes(repCount)) return
    const key = `${exerciseId}_${repCount}`
    if (repMilestonesSpoken.current[key]) return
    repMilestonesSpoken.current[key] = true

    const aiMilestones = [10, 20, 30, 50]
    if (aiMilestones.includes(repCount)) {
      const aiMessage = await generateAIMessage('milestone', {
        exerciseName: exerciseName ?? exerciseId,
        repCount
      })
      if (aiMessage) {
        speak(aiMessage, 'normal')
        return
      }
    }

    speak(milestoneCompliment(repCount, exerciseName ?? exerciseId), 'normal')
  }, [speak, generateAIMessage])

  // ── Form correction (throttled to 4s) ────────────────────────
  const giveFormCorrection = useCallback(async (feedbackText) => {
    if (!feedbackText) return
    const now = Date.now()
    if (now - lastFormCorrectionTime.current < 4_000) return
    lastFormCorrectionTime.current = now

    const aiMessage = await generateAIMessage('correction', {
      formFeedback: feedbackText
    })
    if (aiMessage) {
      speak(aiMessage, 'normal')
      return
    }

    speak(feedbackText, 'normal')
  }, [speak, generateAIMessage])

  // ── Rest suggestion (throttled to 60s) ───────────────────────
  const suggestRest = useCallback(async (minutesElapsed) => {
    const now = Date.now()
    if (now - lastRestReminderTime.current < 60_000) return
    lastRestReminderTime.current = now

    const aiMessage = await generateAIMessage('rest', {
      sessionMinutes: minutesElapsed
    })
    if (aiMessage) {
      speak(aiMessage, 'normal')
      return
    }

    speak(pickRandom(REST_MESSAGES), 'normal')
  }, [speak, generateAIMessage])

  // ── Idle prompt (throttled to 15s) ───────────────────────────
  const promptIdleUser = useCallback(async () => {
    const now = Date.now()
    if (now - lastIdlePromptTime.current < 15_000) return
    lastIdlePromptTime.current = now

    const aiMessage = await generateAIMessage('idle', {})
    if (aiMessage) {
      speak(aiMessage, 'normal')
      return
    }

    speak(pickRandom(IDLE_MESSAGES), 'normal')
  }, [speak, generateAIMessage])

  // ── Exercise recommendation ───────────────────────────────────
  const recommendExercise = useCallback(async (exerciseName, reason) => {
    const aiMessage = await generateAIMessage('recommendation', {
      nextExercise: exerciseName,
      muscleGroup: reason
    })
    if (aiMessage) {
      speak(aiMessage, 'normal')
      return
    }

    speak(`How about trying ${exerciseName}? ${reason}`, 'normal')
  }, [speak, generateAIMessage])

  // ── Wait for voices to load (Chrome needs this) ───────────────
  useEffect(() => {
    if (!window.speechSynthesis) return
    // Chrome populates voice list asynchronously
    window.speechSynthesis.onvoiceschanged = () => {
      // Voices now ready — nothing else needed, pickVoice reads on demand
    }
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null
      }
    }
  }, [])

  // ── Stop all on unmount ───────────────────────────────────────
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel()
      queue.current             = []
      isProcessingQueue.current = false
    }
  }, [])

  return {
    speak,
    isMuted,
    isSpeaking,
    toggleMute,
    stopAll,
    announceSessionStart,
    announceSessionEnd,
    checkRepMilestone,
    giveFormCorrection,
    suggestRest,
    promptIdleUser,
    recommendExercise,
  }
}
