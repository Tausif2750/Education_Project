import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { apiRequest } from '../services/api'

const AuthContext = createContext(null)
const STORAGE_KEY = 'edumanage-auth-session'

function readStoredSession() {
  try {
    return (
      JSON.parse(localStorage.getItem(STORAGE_KEY)) ||
      JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    )
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)
  const user = session?.user || null
  const token = session?.token || null

  const storeSession = useCallback((nextSession, remember) => {
    setSession(nextSession)
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    const storage = remember ? localStorage : sessionStorage
    storage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
  }, [])

  const login = useCallback(async ({ email, password, role, remember }) => {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password, role },
    })
    storeSession({ token: result.token, user: result.user }, remember)
    return result.user
  }, [storeSession])

  const registerStudent = useCallback(async ({ fullName, email, phone, password }) => {
    const result = await apiRequest('/auth/register', {
      method: 'POST',
      body: { fullName, email, phone, password },
    })
    storeSession({ token: result.token, user: result.user }, true)
    return result.user
  }, [storeSession])

  const updateUser = useCallback(async (updates) => {
    if (!token) throw new Error('Please sign in again to update your profile')
    const result = await apiRequest('/auth/me', { token, method: 'PATCH', body: updates })
    const nextSession = { ...session, user: result.user }
    setSession(nextSession)
    if (localStorage.getItem(STORAGE_KEY)) localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
    if (sessionStorage.getItem(STORAGE_KEY)) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
    return result.user
  }, [session, token])

  const logout = useCallback(() => {
    setSession(null)
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
  }, [])

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(user && token), login, registerStudent, updateUser, logout }),
    [user, token, login, registerStudent, updateUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
