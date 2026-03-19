import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { signOutCurrentUser } from '../lib/auth'

export function HomePage() {
  const { profile } = useAuth()

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-slate-300">Shift Scheduler</div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">排班系統</h1>
            <p className="mt-2 text-sm text-slate-300">
              目前登入身份：{profile?.displayName}（{profile?.role === 'boss' ? '老闆' : '員工'}）
            </p>
          </div>
          <button
            className="rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-2 text-sm hover:bg-slate-900"
            onClick={() => void signOutCurrentUser()}
          >
            登出
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            to="/employee"
            className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 hover:bg-slate-900"
          >
            <div className="text-sm font-medium">員工排班</div>
            <div className="mt-1 text-sm text-slate-300">排下個月的班（週末/假日不可排）</div>
          </Link>
          <Link
            to="/boss"
            className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 hover:bg-slate-900"
          >
            <div className="text-sm font-medium">老闆儀表板</div>
            <div className="mt-1 text-sm text-slate-300">看班表、月/年統計、排行榜</div>
          </Link>
        </div>
      </div>
    </div>
  )
}

