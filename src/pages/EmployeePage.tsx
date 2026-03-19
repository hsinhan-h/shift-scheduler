import { useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { getDaysOfMonth, getNextMonthTarget } from '../lib/dates'
import { useDoc } from '../lib/hooks'
import type { MonthDoc } from '../lib/schedule'
import { countMy, ensureMonthDoc, lockMyMonth, toggleShift } from '../lib/schedule'

export function EmployeePage() {
  const { profile } = useAuth()
  const target = useMemo(() => getNextMonthTarget(new Date()), [])
  const { data: monthDoc } = useDoc<MonthDoc>(['months', target.monthKey])
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const days = useMemo(() => getDaysOfMonth(target.start), [target.start])

  const assignments = monthDoc?.assignments ?? {}
  const myCount = profile ? countMy(assignments, profile.uid) : 0

  async function onToggle(isoDate: string, add: boolean) {
    if (!profile) return
    setError(null)
    setInfo(null)
    setIsSaving(true)
    try {
      await ensureMonthDoc(target.monthKey, target.year, target.month)
      await toggleShift({
        monthKey: target.monthKey,
        year: target.year,
        month: target.month,
        isoDate,
        uid: profile.uid,
        add,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : '操作失敗')
    } finally {
      setIsSaving(false)
    }
  }

  async function onLock() {
    if (!profile) return
    setError(null)
    setInfo(null)
    if (myCount < 6) {
      setError('你本月排班天數不足 6 天，無法完成送出')
      return
    }
    if (myCount > 15) {
      setError('你本月排班天數超過 15 天，請先調整')
      return
    }
    setIsSaving(true)
    try {
      await lockMyMonth({ monthKey: target.monthKey, uid: profile.uid, myCount })
      setInfo('已完成本月排班（已送出）。你仍可繼續修改/取消，送出後可再按一次更新。')
    } catch (e) {
      setError(e instanceof Error ? e.message : '送出失敗')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">員工排班</h1>
            <div className="mt-2 text-sm text-slate-300">
              只開放排 <span className="font-medium text-slate-100">{target.monthKey}</span>（下個月）。
              週六/週日/國定假日不可排（系統自動判斷並顯示節日名稱）。
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 px-4 py-3">
            <div className="text-xs text-slate-400">本月已排</div>
            <div className="text-lg font-semibold">
              {myCount} <span className="text-sm font-normal text-slate-400">/ 6~15 天</span>
            </div>
          </div>
        </div>

        {(error || info) && (
          <div
            className={[
              'mt-4 rounded-xl border px-4 py-3 text-sm',
              error
                ? 'border-rose-900/60 bg-rose-950/40 text-rose-200'
                : 'border-emerald-900/60 bg-emerald-950/30 text-emerald-200',
            ].join(' ')}
          >
            {error ?? info}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {days.map((d) => {
            const dayList = assignments[d.iso] ?? []
            const isMe = profile ? dayList.includes(profile.uid) : false
            const blocked = d.blocked.blocked
            const disabled = blocked || isSaving

            return (
              <button
                key={d.iso}
                className={[
                  'rounded-2xl border p-4 text-left transition',
                  blocked
                    ? 'border-slate-800 bg-slate-900/20 opacity-60'
                    : isMe
                      ? 'border-sky-700/60 bg-sky-950/40 hover:bg-sky-950/60'
                      : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900',
                ].join(' ')}
                disabled={disabled}
                onClick={() => void onToggle(d.iso, !isMe)}
                title={
                  blocked ? `不可排班：${d.blocked.label}` : isMe ? '點擊取消' : '點擊排班'
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{d.iso}</div>
                    <div className="mt-1 text-xs text-slate-400">
                      {blocked ? `不可排：${d.blocked.label}` : '可排班'}
                    </div>
                  </div>
                  <div className="text-xs text-slate-400">
                    {dayList.length}/2
                  </div>
                </div>

                {!blocked && (
                  <div className="mt-3 text-xs text-slate-300">
                    {isMe ? '你已排這天' : '你未排這天'}
                  </div>
                )}
              </button>
            )
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            規則：每日最多 2 人；你每月最少 6 天、最多 15 天。
          </div>
          <button
            className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 disabled:opacity-60"
            onClick={() => void onLock()}
            disabled={isSaving}
          >
            完成本月排班（送出）
          </button>
        </div>
      </div>
    </div>
  )
}

