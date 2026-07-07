// backend/src/controllers/coachController.js
'use strict'

const { GoogleGenerativeAI } = require('@google/generative-ai')

// Initialize Google Generative AI SDK with env key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

/**
 * Generate personal fitness coaching messages using Gemini API.
 */
async function generateCoachMessage(req, res) {
  try {
    const {
      messageType,
      exerciseName,
      repCount,
      totalReps,
      sessionMinutes,
      exerciseCount,
      formFeedback,
      nextExercise,
      muscleGroup,
    } = req.body

    const prompts = {
      milestone: `You are an energetic personal fitness coach. The user just completed ${repCount} reps of ${exerciseName}. Give a short enthusiastic compliment in 1-2 sentences. Be specific about the achievement. Vary your language - do not always say "great job". Be natural and human. No emojis.`,
      
      correction: `You are a personal fitness coach. The user is doing ${exerciseName} but their form needs work. The specific issue is: ${formFeedback}. Give a short clear correction in 1 sentence. Be encouraging not harsh. No emojis.`,
      
      recommendation: `You are a personal fitness coach. The user has been resting. They have done ${totalReps} total reps today across ${exerciseCount} exercises. Recommend they try ${nextExercise} which targets ${muscleGroup}. Give a motivating 1-2 sentence suggestion explaining why this exercise would benefit them now. No emojis.`,
      
      rest: `You are a personal fitness coach. The user has been exercising for ${sessionMinutes} minutes straight. Suggest a short rest in 1 sentence. Be encouraging about their progress. No emojis.`,
      
      idle: `You are a personal fitness coach. The user has been standing still for a while during their workout. Gently encourage them to continue in 1 sentence. Be warm not pushy. No emojis.`,
      
      start: `You are a personal fitness coach greeting a user starting their workout. Give a short energetic welcome in 1-2 sentences. Make them feel motivated. No emojis.`,
      
      end: `You are a personal fitness coach. The user just finished a workout session. They completed ${totalReps} total reps across ${exerciseCount} exercises in ${sessionMinutes} minutes. Give a genuine encouraging summary in 2-3 sentences. Be specific about their achievement. No emojis.`
    }

    const prompt = prompts[messageType] || prompts.idle

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text().trim()

    res.json({ success: true, message: text })
  } catch (error) {
    console.error('Coach API error:', error)
    res.status(500).json({ success: false, message: null })
  }
}

module.exports = { generateCoachMessage }
