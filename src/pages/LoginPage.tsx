import { signInWithGoogle } from '../lib/auth'
import { useAuth } from '../auth/AuthContext'
import { Navigate } from 'react-router-dom'

export function LoginPage() {
  const { user, profile, isLoading } = useAuth()

  if (!isLoading && user && profile) return <Navigate to="/" replace />

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-md px-6 py-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <div className="text-sm text-slate-300">Shift Scheduler</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">登入</h1>
          <p className="mt-2 text-sm text-slate-300">
            使用 Google 帳號登入後，系統會自動建立你的使用者資料（預設角色：員工）。
          </p>

          <button
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 disabled:opacity-60"
            onClick={() => void signInWithGoogle()}
            disabled={isLoading}
          >
            使用 Google 登入
          </button>

          <div className="mt-4 text-xs text-slate-400">
            老闆角色可在 Firestore 的 `users/{'{uid}'}`
            將 `role` 設為 `boss`（Demo 時很方便）。
          </div>
        </div>
      </div>
    </div>
  )
}

