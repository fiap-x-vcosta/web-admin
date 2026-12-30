import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/authApi'
import { UNAUTHORIZED_EVENT } from '../api/client'
import { isAdminSession } from './adminSession'
import { AuthContext } from './auth-context'
import { clearToken, readToken, writeToken } from './tokenStorage'

const SESSION_EXPIRED_KEY = 'fiap-x.admin.auth.session-expired'

function initialToken(): string | null {
  const stored = readToken()
  if (!isAdminSession(stored)) {
    if (stored) {
      clearToken()
    }
    return null
  }
  return stored
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => initialToken())

  const persist = useCallback((next: string) => {
    if (!isAdminSession(next)) {
      clearToken()
      setToken(null)
      throw new Error('Acesso restrito a administradores.')
    }
    writeToken(next)
    setToken(next)
  }, [])

  const login = useCallback(
    async (email: string, senha: string) => {
      const response = await authApi.login(email, senha)
      persist(response.token)
    },
    [persist],
  )

  const logout = useCallback(() => {
    clearToken()
    setToken(null)
  }, [])

  useEffect(() => {
    const onUnauthorized = () => {
      sessionStorage.setItem(SESSION_EXPIRED_KEY, '1')
      clearToken()
      setToken(null)
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [])

  const value = useMemo(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
