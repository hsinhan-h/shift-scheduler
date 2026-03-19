import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthContext.tsx'
import { firebaseConfigured } from './lib/firebase.ts'

function FirebaseNotConfigured() {
  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <div className="text-sm text-slate-300">Shift Scheduler</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">尚未設定 Firebase</h1>
          <p className="mt-2 text-sm text-slate-300">
            請在專案根目錄建立 <code className="rounded bg-slate-800 px-1.5 py-0.5">.env.local</code>
            ，並填入 Firebase Web App 設定值（可參考 <code className="rounded bg-slate-800 px-1.5 py-0.5">.env.example</code>）。
          </p>
          <div className="mt-4 text-xs text-slate-400">
            設定完成後重新啟動 <code className="rounded bg-slate-800 px-1.5 py-0.5">npm run dev</code>
            ，就能使用 Google 登入與 Firestore。
          </div>
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {firebaseConfigured ? (
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    ) : (
      <FirebaseNotConfigured />
    )}
  </StrictMode>,
)
