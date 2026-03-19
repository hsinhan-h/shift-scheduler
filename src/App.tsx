import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { EmployeePage } from './pages/EmployeePage'
import { BossPage } from './pages/BossPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RequireAuth } from './routes/RequireAuth'
import { RequireRole } from './routes/RequireRole'
import { signOutCurrentUser } from './lib/auth'

function App() {
  const { user, profile, isLoading, error } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-dvh grid place-items-center bg-slate-950 text-slate-100">
        <div className="text-sm text-slate-300">載入中…</div>
      </div>
    )
  }

  if (user && !profile) {
    return (
      <div className="min-h-dvh bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-2xl px-6 py-12">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <div className="text-sm text-slate-300">Shift Scheduler</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">登入成功，但 Firestore 權限不足</h1>
            <p className="mt-2 text-sm text-slate-300">
              系統需要讀寫 <code className="rounded bg-slate-800 px-1.5 py-0.5">users/{'{uid}'}</code> 來建立角色資料。
              你目前的 Firestore 規則可能是 Production 預設「全部拒絕」，所以會卡住。
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-900/60 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            <div className="mt-5 space-y-2 text-sm text-slate-300">
              <div className="font-medium text-slate-100">請做其中一種：</div>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-300">
                <li>
                  Firebase Console → Firestore → Rules：先暫時開放「登入者可讀寫」（Demo 用），或部署本專案的
                  <code className="rounded bg-slate-800 px-1.5 py-0.5">firestore.rules</code>
                </li>
                <li>
                  建立 Firestore 時若選了 Test mode，也可直接先測（之後再補規則）
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
                onClick={() => window.location.reload()}
              >
                我已調整規則，重新載入
              </button>
              <button
                className="rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-2 text-sm hover:bg-slate-900"
                onClick={() => void signOutCurrentUser()}
              >
                先登出
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route
          path="/"
          element={
            profile?.role === 'boss' ? (
              <Navigate to="/boss" replace />
            ) : (
              <Navigate to="/employee" replace />
            )
          }
        />

        <Route path="/home" element={<HomePage />} />

        <Route element={<RequireRole role="employee" />}>
          <Route path="/employee" element={<EmployeePage />} />
        </Route>

        <Route element={<RequireRole role="boss" />}>
          <Route path="/boss" element={<BossPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
