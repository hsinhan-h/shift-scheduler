import { Navigate, Outlet } from 'react-router-dom'
import type { Role } from '../lib/types'
import { useAuth } from '../auth/AuthContext'

export function RequireRole({ role }: { role: Role }) {
  const { profile, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-dvh grid place-items-center bg-slate-950 text-slate-100">
        <div className="text-sm text-slate-300">載入中…</div>
      </div>
    )
  }

  if (!profile) return <Navigate to="/login" replace />
  if (profile.role !== role) return <Navigate to="/" replace />
  return <Outlet />
}

