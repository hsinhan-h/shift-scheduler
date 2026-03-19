import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="min-h-dvh grid place-items-center bg-slate-950 text-slate-100">
      <div className="text-center">
        <div className="text-sm text-slate-300">找不到頁面</div>
        <Link className="mt-3 inline-block text-sm text-white underline" to="/">
          回首頁
        </Link>
      </div>
    </div>
  )
}

