import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '../components/Spinner'
import { useAuth } from './AuthContext'

export function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner label="Loading your session" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function RequireAdmin() {
  const { user } = useAuth()
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}

/** Login and register are pointless once logged in: go where the user was heading. */
export function GuestOnly() {
  const { user } = useAuth()
  const location = useLocation()
  const target = (location.state as { from?: string } | null)?.from ?? '/'
  return user ? <Navigate to={target} replace /> : <Outlet />
}
