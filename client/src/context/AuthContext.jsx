import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      if (api.token()) {
        try { const { user } = await api.me(); setUser(user) }
        catch { api.setToken(null) }
      }
      setLoading(false)
    })()
  }, [])

  async function login(email, password) {
    const { token, user } = await api.login({ email, password })
    api.setToken(token); setUser(user); return user
  }
  async function signup(email, password, name, gender) {
    const { token, user } = await api.signup({ email, password, name, gender })
    api.setToken(token); setUser(user); return user
  }
  function logout() { api.setToken(null); setUser(null) }

  const isAdmin = user?.role === 'admin'
  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
