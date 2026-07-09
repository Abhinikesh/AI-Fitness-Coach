import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext(null)

// Authentication state aur hooks manage karne wala main provider wrapper
export default function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(null)
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  // First load par check karo agar token already pada hai toh automatically log in rakhein
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('token')
      const storedUser  = localStorage.getItem('user')

      if (storedToken && storedUser) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      }
    } catch {
      // Agar details galat hain ya fetch error hai toh local storage clear kar do
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    } finally {
      setLoading(false)
    }
  }, [])

  // Login function jo context state aur local storage me credentials save karega
  const login = useCallback((newToken, userData) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(newToken)
    setUser(userData)
  }, [])

  // Sign out function jo local variables ko clear karke user ko page 1 par wapas bhejega
  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  // User profiles update karne ke liye helper function
  const updateUser = useCallback((newUserData) => {
    setUser((prev) => {
      const updated = prev ? { ...prev, ...newUserData } : newUserData
      localStorage.setItem('user', JSON.stringify(updated))
      return updated
    })
  }, [])

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: token !== null,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hooks banaye hain taaki kisi bhi components me direct import karke use kar skein
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}
