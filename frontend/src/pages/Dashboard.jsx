// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Activity, TrendingUp, Clock, Award, Dumbbell, ChevronLeft, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import ActivityChart from '../components/ActivityChart'
import ExerciseBreakdownChart from '../components/ExerciseBreakdownChart'
import PersonalBestCard from '../components/PersonalBestCard'
import SessionHistoryItem from '../components/SessionHistoryItem'
import EmptyState from '../components/EmptyState'
import PeriodFilter from '../components/PeriodFilter'
import Spinner from '../components/Spinner'
import { SkeletonStatsGrid, SkeletonChart, SkeletonHistoryItem } from '../components/Skeleton'

import {
  fetchSessionStats,
  fetchSessionHistory,
  deleteSessionById
} from '../utils/sessionApi'
import { EXERCISE_DATA } from '../utils/exerciseData'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, updateUser } = useAuth()

  // ── States ──────────────────────────────────────────────────
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('week')
  const [expandedSessionId, setExpandedSessionId] = useState(null)
  const [historyPage, setHistoryPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // ── Fetch Profile ───────────────────────────────────────────
  const loadProfile = async () => {
    try {
      const res = await api.get('/api/auth/me')
      if (res.data && res.data.success) {
        updateUser(res.data.user)
      }
    } catch (err) {
      console.error('Failed to load user profile:', err)
    }
  }

  // ── Fetch Stats & History ───────────────────────────────────
  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, historyRes] = await Promise.all([
        fetchSessionStats(period),
        fetchSessionHistory(historyPage, 10)
      ])

      if (statsRes && statsRes.success) {
        setStats(statsRes.stats)
      }
      if (historyRes && historyRes.success) {
        setHistory(historyRes.sessions)
        if (historyRes.pagination) {
          setTotalPages(historyRes.pagination.pages || 1)
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
      toast.error('Could not load progress data.')
    } finally {
      setLoading(false)
    }
  };

  // On mount and period change
  useEffect(() => {
    loadProfile()
    loadData()
  }, [period]) // eslint-disable-line react-hooks/exhaustive-deps

  // On history page change
  useEffect(() => {
    const loadHistoryOnly = async () => {
      try {
        const historyRes = await fetchSessionHistory(historyPage, 10)
        if (historyRes && historyRes.success) {
          setHistory(historyRes.sessions)
          if (historyRes.pagination) {
            setTotalPages(historyRes.pagination.pages || 1)
          }
        }
      } catch (err) {
        console.error('Failed to load history page:', err)
      }
    }
    loadHistoryOnly()
  }, [historyPage])

  // ── Handlers ────────────────────────────────────────────────
  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this workout session?')) {
      return
    }

    try {
      await deleteSessionById(sessionId)
      toast.success('Session deleted successfully')
      
      // Reset expanded session if it was deleted
      if (expandedSessionId === sessionId) {
        setExpandedSessionId(null)
      }

      // Check if page needs to adjust
      if (history.length === 1 && historyPage > 1) {
        setHistoryPage(prev => prev - 1)
      }

      // Refetch everything
      await Promise.all([
        loadProfile(),
        loadData()
      ])
    } catch (err) {
      console.error('Failed to delete session:', err)
      toast.error('Could not delete session.')
    }
  }

  const handleExpandSession = (sessionId) => {
    setExpandedSessionId(expandedSessionId === sessionId ? null : sessionId)
  }

  // ── Render Helpers ──────────────────────────────────────────
  if (loading && !stats) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#FFF8F0',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <Navbar isSessionActive={false} />
        <main style={{ flex: 1, padding: 24, maxWidth: 1100, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          {/* Header Skeleton */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ height: 28, width: 200, background: '#F0E8DC', borderRadius: 8, animation: 'shimmer 1.5s infinite linear' }} />
            <div style={{ height: 14, width: 300, background: '#F0E8DC', borderRadius: 8, marginTop: 8, animation: 'shimmer 1.5s infinite linear' }} />
          </div>
          
          {/* Stats Grid Skeleton */}
          <SkeletonStatsGrid />

          {/* Charts Row Skeleton */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 20,
              marginBottom: 32,
            }}
          >
            <SkeletonChart />
            <SkeletonChart />
          </div>

          {/* History Section Skeleton */}
          <div>
            <div style={{ height: 20, width: 150, background: '#F0E8DC', borderRadius: 8, marginBottom: 16, animation: 'shimmer 1.5s infinite linear' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <SkeletonHistoryItem />
              <SkeletonHistoryItem />
              <SkeletonHistoryItem />
            </div>
          </div>
        </main>
      </div>
    )
  }

  // Check if user has zero sessions
  const hasNoSessions = !stats || stats.totalSessions === 0

  // Filter personal bests from user context (as required by Part 10 rule 9)
  const personalBests = user?.personalBests || {}
  const activeBests = Object.entries(personalBests).filter(([_, reps]) => reps > 0)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{
        minHeight: '100vh',
        background: '#FFF8F0',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <Navbar isSessionActive={false} />

      <main style={{ flex: 1, padding: 24, maxWidth: 1100, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        
        {/* Header Block */}
        <div style={{ marginBottom: 32 }}>

          {/* Back button row */}
          <button
            id="dashboard-back-btn"
            onClick={() => navigate('/')}
            aria-label="Back to Training"
            style={{
              display:      'inline-flex',
              alignItems:   'center',
              gap:          6,
              background:   'none',
              border:       '1.5px solid #E8E0D8',
              borderRadius: 10,
              padding:      '6px 14px',
              cursor:       'pointer',
              fontSize:     13,
              fontWeight:   600,
              color:        '#666666',
              fontFamily:   'Inter, sans-serif',
              marginBottom: 20,
              transition:   'background 0.15s, border-color 0.15s, color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background  = '#F5F0EA'
              e.currentTarget.style.borderColor = '#C8B89A'
              e.currentTarget.style.color       = '#1A1A1A'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background  = 'none'
              e.currentTarget.style.borderColor = '#E8E0D8'
              e.currentTarget.style.color       = '#666666'
            }}
          >
            <ChevronLeft size={15} strokeWidth={2.2} />
            Back to Training
          </button>

          {/* Title + filter row */}
          <div
            style={{
              display:        'flex',
              justifyContent: 'space-between',
              alignItems:     'center',
              flexWrap:       'wrap',
              gap:            16,
            }}
          >
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1A1A1A', margin: 0 }}>
                Your Progress
              </h1>
              <p style={{ fontSize: 14, color: '#888888', margin: '4px 0 0 0' }}>
                Track your fitness journey over time
              </p>
            </div>
            
            {!hasNoSessions && (
              <PeriodFilter selected={period} onChange={setPeriod} />
            )}
          </div>
        </div>

        {hasNoSessions ? (
          <div
            style={{
              background: 'white',
              borderRadius: 24,
              padding: '60px 24px',
              boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
              textAlign: 'center',
              maxWidth: 500,
              margin: '40px auto 0 auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <EmptyState
              icon={Activity}
              title="No sessions yet"
              description="Complete your first workout session to see your progress here."
            />
            <button
              onClick={() => navigate('/exercise')}
              style={{
                background: '#E8825A',
                color: 'white',
                border: 'none',
                padding: '12px 32px',
                borderRadius: 9999,
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(232, 130, 90, 0.25)',
                transition: 'transform 0.2s, background 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#d46e47')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#E8825A')}
            >
              Start Training
            </button>
          </div>
        ) : (
          <>
            {/* Stats Summary Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 16,
                marginBottom: 32,
              }}
            >
              <StatCard
                label="Total Sessions"
                value={stats.totalSessions}
                icon={Activity}
                accent="#E8825A"
                delay={0}
              />
              <StatCard
                label="Total Reps"
                value={stats.totalReps}
                icon={TrendingUp}
                accent="#4CAF7D"
                delay={0.08}
              />
              <StatCard
                label="Total Time"
                value={stats.totalMinutes}
                suffix="min"
                icon={Clock}
                accent="#7C6AF5"
                delay={0.16}
              />
              <StatCard
                label="Best Exercise"
                value={EXERCISE_DATA[stats.mostPerformedExercise]?.name || '—'}
                icon={Award}
                accent="#E8825A"
                delay={0.24}
              />
            </div>

            {/* Charts Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 20,
                marginBottom: 32,
              }}
            >
              <ActivityChart data={stats.dailyActivity} />
              <ExerciseBreakdownChart exerciseBreakdown={stats.exerciseBreakdown} />
            </div>

            {/* Personal Bests Grid */}
            <div
              style={{
                background:    'white',
                borderRadius:  18,
                padding:       '22px 22px 24px',
                boxShadow:     '0 2px 16px rgba(0,0,0,0.06)',
                marginBottom:  28,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                <span style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: '#E8825A', display: 'inline-block', flexShrink: 0,
                }} />
                <h2 style={{
                  fontSize: 17, fontWeight: 800, color: '#1A1A1A',
                  margin: 0, letterSpacing: '-0.01em',
                }}>
                  Personal Bests
                </h2>
              </div>
              {activeBests.length > 0 ? (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                    gap: 12,
                  }}
                >
                  {activeBests.map(([exerciseId, count]) => (
                    <PersonalBestCard
                      key={exerciseId}
                      exerciseId={exerciseId}
                      repCount={count}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Dumbbell}
                  title="No personal bests yet"
                  description="Complete exercises in your sessions to set personal bests."
                />
              )}
            </div>

            {/* Recent Sessions */}
            <div
              style={{
                background:    'white',
                borderRadius:  18,
                padding:       '22px 22px 24px',
                boxShadow:     '0 2px 16px rgba(0,0,0,0.06)',
                marginBottom:  40,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                <span style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: '#4CAF7D', display: 'inline-block', flexShrink: 0,
                }} />
                <h2 style={{
                  fontSize: 17, fontWeight: 800, color: '#1A1A1A',
                  margin: 0, letterSpacing: '-0.01em',
                }}>
                  Recent Sessions
                </h2>
              </div>
              {history.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {history.map((session) => (
                    <SessionHistoryItem
                      key={session.id || session._id}
                      session={session}
                      isExpanded={expandedSessionId === (session.id || session._id)}
                      onExpand={() => handleExpandSession(session.id || session._id)}
                      onDelete={() => handleDeleteSession(session.id || session._id)}
                    />
                  ))}

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div
                      style={{
                        display:        'flex',
                        alignItems:     'center',
                        justifyContent: 'center',
                        gap:            12,
                        marginTop:      16,
                      }}
                    >
                      <button
                        disabled={historyPage === 1}
                        onClick={() => setHistoryPage(prev => Math.max(1, prev - 1))}
                        style={{
                          background:   historyPage === 1 ? '#F5F5F5' : 'white',
                          border:       '1.5px solid #E8E0D8',
                          borderRadius: 9999,
                          width:        34,
                          height:       34,
                          display:      'flex',
                          alignItems:   'center',
                          justifyContent: 'center',
                          cursor:       historyPage === 1 ? 'default' : 'pointer',
                          opacity:      historyPage === 1 ? 0.4 : 1,
                          color:        '#555',
                          transition:   'background 0.15s',
                        }}
                      >
                        <ChevronLeft size={17} />
                      </button>
                      <span style={{ fontSize: 13, color: '#555', fontWeight: 600 }}>
                        Page {historyPage} of {totalPages}
                      </span>
                      <button
                        disabled={historyPage === totalPages}
                        onClick={() => setHistoryPage(prev => Math.min(totalPages, prev + 1))}
                        style={{
                          background:   historyPage === totalPages ? '#F5F5F5' : 'white',
                          border:       '1.5px solid #E8E0D8',
                          borderRadius: 9999,
                          width:        34,
                          height:       34,
                          display:      'flex',
                          alignItems:   'center',
                          justifyContent: 'center',
                          cursor:       historyPage === totalPages ? 'default' : 'pointer',
                          opacity:      historyPage === totalPages ? 0.4 : 1,
                          color:        '#555',
                          transition:   'background 0.15s',
                        }}
                      >
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <EmptyState
                  icon={Activity}
                  title="No sessions history"
                  description="Workout sessions you save will appear here."
                />
              )}
            </div>
          </>
        )}
      </main>
    </motion.div>
  )
}
