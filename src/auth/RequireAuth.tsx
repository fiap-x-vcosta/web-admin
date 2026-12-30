import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { isAdminSession } from './adminSession'
import { useAuth } from './useAuth'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { token, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated || !isAdminSession(token)) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
