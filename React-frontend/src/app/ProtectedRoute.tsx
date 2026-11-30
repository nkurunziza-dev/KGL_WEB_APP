import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { canAccess, homePathFor } from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'

export function ProtectedRoute() {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()

  if (!user?.token || !user.role) return <Navigate to="/login" replace />

  if (!canAccess(user.role, location.pathname)) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export function RootRedirect() {
  const role = useAuthStore((state) => state.user?.role)
  return <Navigate to={homePathFor(role)} replace />
}
