// frontend/src/utils/sessionApi.js
// Thin wrapper over the shared axios instance for session endpoints.

import api from './api'

/**
 * Save a completed workout session.
 * @param {{ startTime: string, endTime: string, exercises: Array }} sessionData
 */
export async function saveSession(sessionData) {
  try {
    const res = await api.post('/api/sessions', sessionData)
    return res.data
  } catch (err) {
    console.error('saveSession error:', err?.response?.data || err.message)
    throw new Error(
      err?.response?.data?.message || 'Could not save session to server.'
    )
  }
}

/**
 * Fetch paginated session history for the authenticated user.
 * @param {number} page   — 1-based page number
 * @param {number} limit  — results per page
 */
export async function fetchSessionHistory(page = 1, limit = 10) {
  try {
    const res = await api.get(`/api/sessions?page=${page}&limit=${limit}`)
    return res.data
  } catch (err) {
    console.error('fetchSessionHistory error:', err?.response?.data || err.message)
    throw new Error(
      err?.response?.data?.message || 'Could not fetch session history.'
    )
  }
}

/**
 * Fetch aggregated stats for the authenticated user.
 * @param {'week'|'month'|'all'} period
 */
export async function fetchSessionStats(period = 'week') {
  try {
    const res = await api.get(`/api/sessions/stats?period=${period}`)
    return res.data
  } catch (err) {
    console.error('fetchSessionStats error:', err?.response?.data || err.message)
    throw new Error(
      err?.response?.data?.message || 'Could not fetch session stats.'
    )
  }
}

/**
 * Delete a session by its MongoDB id.
 * @param {string} sessionId
 */
export async function deleteSessionById(sessionId) {
  try {
    const res = await api.delete(`/api/sessions/${sessionId}`)
    return res.data
  } catch (err) {
    console.error('deleteSessionById error:', err?.response?.data || err.message)
    throw new Error(
      err?.response?.data?.message || 'Could not delete session.'
    )
  }
}
