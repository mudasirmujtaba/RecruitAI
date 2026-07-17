import { createContext, useContext, useState } from 'react'
import api from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })

  const saveSession = (user, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
  }

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password })
    saveSession(data.user, data.token)
    return data.user
  }

  const register = async (name, email, password) => {
    const { data } = await api.post('/register', { name, email, password })
    saveSession(data.user, data.token)
    return data.user
  }

  const logout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // token already invalid — clear locally anyway
    }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const isRecruiter = user && (user.role === 'admin' || user.role === 'recruiter')

  return (
    <AuthContext.Provider value={{ user, isRecruiter, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
