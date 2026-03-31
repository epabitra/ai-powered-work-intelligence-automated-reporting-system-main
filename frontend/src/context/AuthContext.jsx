import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import client, { setAuthToken } from '../api/client'

const AuthContext = createContext(null)

const TOKEN_KEY = 'workintel_token'
const USER_KEY = 'workintel_user'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    setAuthToken(token)
  }, [token])

  const persistSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.token)
    const u = {
      id: data.userId,
      name: data.name,
      email: data.email,
      role: data.role,
    }
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    // Apply to axios immediately so the next request (e.g. dashboard right after navigate)
    // is not sent before the useEffect([token]) pass runs.
    setAuthToken(data.token)
    setToken(data.token)
    setUser(u)
    return u
  }, [])

  const login = useCallback(
    async (email, password) => {
      const { data } = await client.post('/api/auth/login', { email, password })
      return persistSession(data)
    },
    [persistSession],
  )

  const register = useCallback(
    async (payload) => {
      const { data } = await client.post('/api/auth/register', payload)
      return persistSession(data)
    },
    [persistSession],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    setAuthToken(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      login,
      register,
      logout,
      isAuthenticated: Boolean(token && user),
    }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
