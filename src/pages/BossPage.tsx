import { useMemo, useState } from 'react'
import { collection, query, where } from 'firebase/firestore'
import { monthKeyOf, monthKeyToDate, getDaysOfMonth } from '../lib/dates'
import { useDoc, useQuerySnapshotData } from '../lib/hooks'
import type { MonthDoc } from '../lib/schedule'
import { requireDb } from '../lib/firebase'
import type { UserProfile } from '../lib/types'

type MonthLite = Pick<MonthDoc, 'monthKey' | 'year' | 'month' | 'assignments'>

export function BossPage() {
  const today = useMemo(() => new Date(), [])
  const [selectedMonthKey, setSelectedMonthKey] = useState(() => monthKeyOf(today))

  const selectedDate = useMemo(() => monthKeyToDate(selectedMonthKey), [selectedMonthKey])
  const days = useMemo(() => getDaysOfMonth(selectedDate), [selectedDate])

  const { data: monthDoc } = useDoc<MonthDoc>(['months', selectedMonthKey])
  const assignments = monthDoc?.assignments ?? {}

  const db = useMemo(() => requireDb(), [])
  const usersQ = useMemo(() => query(collection(db, 'users')), [db])
  const { data: users } = useQuerySnapshotData<UserProfile>(usersQ)

  const yearQ = useMemo(
    () => query(collection(db, 'months'), where('year', '==', Number(selectedMonthKey.slice(0, 4)))),
    [db, selectedMonthKey],
  )
  const { data: monthsInYear } = useQuerySnapshotData<MonthLite>(yearQ)

  const uidToName = useMemo(() => {
    const m = new Map<string, string>()
    for (const u of users) m.set(u.uid, u.displayName || u.email || u.uid)
    return m
  }, [users])

  const monthCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const iso of Object.keys(assignments)) {
      for (const uid of assignments[iso] ?? []) {
        m.set(uid, (m.get(uid) ?? 0) + 1)
      }
    }
    return m
  }, [assignments])

  const yearCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const md of monthsInYear) {
      const a = md.assignments ?? {}
      for (const iso of Object.keys(a)) {
        for (const uid of a[iso] ?? []) {
          m.set(uid, (m.get(uid) ?? 0) + 1)
        }
      }
    }
    return m
  }, [monthsInYear])

  const ranking = useMemo(() => {
    const rows = Array.from(monthCounts.entries()).map(([uid, count]) => ({
      uid,
      count,
      name: uidToName.get(uid) ?? uid,
    }))
    rows.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    return rows
  }, [monthCounts, uidToName])

  const monthValueForInput = selectedMonthKey

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">老闆儀表板</h1>
            <div className="mt-2 text-sm text-slate-300">
              指定月份班表總覽 + 每人月/年統計 + 該月排行榜
            </div>
          </div>
          <label className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 px-4 py-3">
            <div className="text-xs text-slate-400">月份</div>
            <input
              className="rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-1.5 text-sm text-slate-100"
              type="month"
              value={monthValueForInput}
              onChange={(e) => setSelectedMonthKey(e.target.value)}
            />
          </label>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">班表（{selectedMonthKey}）</div>
              <div className="text-xs text-slate-400">每天顯示最多 2 位</div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {days.map((d) => {
                const list = assignments[d.iso] ?? []
                const blocked = d.blocked.blocked
                return (
                  <div
                    key={d.iso}
                    className={[
                      'rounded-2xl border p-4',
                      blocked ? 'border-slate-800 bg-slate-900/20 opacity-70' : 'border-slate-800 bg-slate-950/20',
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-medium">{d.iso}</div>
                      <div className="text-xs text-slate-400">{list.length}/2</div>
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {blocked ? `不可排：${d.blocked.label}` : '可排'}
                    </div>
                    <div className="mt-3 space-y-1">
                      {list.length === 0 ? (
                        <div className="text-xs text-slate-500">（無）</div>
                      ) : (
                        list.slice(0, 2).map((uid) => (
                          <div key={uid} className="text-xs text-slate-200">
                            {uidToName.get(uid) ?? uid}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="text-sm font-medium">該月員工上班天數排行榜</div>
              <div className="mt-3 space-y-2">
                {ranking.length === 0 ? (
                  <div className="text-xs text-slate-500">目前該月尚無排班資料</div>
                ) : (
                  ranking.map((r, idx) => (
                    <div key={r.uid} className="flex items-center justify-between gap-3">
                      <div className="text-xs text-slate-200">
                        {idx + 1}. {r.name}
                      </div>
                      <div className="text-xs text-slate-300">{r.count} 天</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="text-sm font-medium">每位員工統計</div>
              <div className="mt-3 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-400">
                    <tr>
                      <th className="py-2 pr-3 font-medium">員工</th>
                      <th className="py-2 pr-3 font-medium">本月</th>
                      <th className="py-2 pr-3 font-medium">本年</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-200">
                    {users.length === 0 ? (
                      <tr>
                        <td className="py-2 text-slate-500" colSpan={3}>
                          （尚無使用者資料）
                        </td>
                      </tr>
                    ) : (
                      users
                        .slice()
                        .sort((a, b) => (a.displayName ?? '').localeCompare(b.displayName ?? ''))
                        .map((u) => (
                          <tr key={u.uid} className="border-t border-slate-800">
                            <td className="py-2 pr-3">{u.displayName || u.email || u.uid}</td>
                            <td className="py-2 pr-3">{monthCounts.get(u.uid) ?? 0}</td>
                            <td className="py-2 pr-3">{yearCounts.get(u.uid) ?? 0}</td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 text-xs text-slate-500">
                本年統計會讀取該年所有月份文件（最多 12 筆）。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

