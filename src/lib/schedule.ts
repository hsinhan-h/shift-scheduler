import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
  type Firestore,
} from 'firebase/firestore'
import { requireDb } from './firebase'

export type MonthDoc = {
  monthKey: string // YYYY-MM
  year: number
  month: number // 1-12
  assignments: Record<string, string[]> // isoDate -> userIds
  createdAtMs: number
  updatedAtMs: number
}

function monthRef(db: Firestore, monthKey: string) {
  return doc(db, 'months', monthKey)
}

function lockRef(db: Firestore, monthKey: string, uid: string) {
  return doc(db, 'months', monthKey, 'locks', uid)
}

export async function ensureMonthDoc(monthKey: string, year: number, month: number): Promise<void> {
  const db = requireDb()
  const ref = monthRef(db, monthKey)
  const snap = await getDoc(ref)
  if (snap.exists()) return

  const now = Date.now()
  const init: MonthDoc = {
    monthKey,
    year,
    month,
    assignments: {},
    createdAtMs: now,
    updatedAtMs: now,
  }
  await setDoc(ref, { ...init, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
}

export async function toggleShift(params: {
  monthKey: string
  year: number
  month: number
  isoDate: string
  uid: string
  add: boolean
}): Promise<{ myCount: number; dayCount: number }> {
  const db = requireDb()
  const ref = monthRef(db, params.monthKey)

  return await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    const now = Date.now()

    let assignments: Record<string, string[]>
    if (snap.exists()) {
      const data = snap.data() as Partial<MonthDoc>
      assignments = (data.assignments ?? {}) as Record<string, string[]>
    } else {
      assignments = {}
    }

    const dayList = Array.isArray(assignments[params.isoDate]) ? [...assignments[params.isoDate]] : []
    const already = dayList.includes(params.uid)

    if (params.add) {
      if (already) return { myCount: countMy(assignments, params.uid), dayCount: dayList.length }
      if (dayList.length >= 2) throw new Error('當天最多只能排 2 位員工')

      const myCount = countMy(assignments, params.uid)
      if (myCount >= 15) throw new Error('每月最多只能排 15 天')

      dayList.push(params.uid)
      assignments[params.isoDate] = dayList
    } else {
      if (!already) return { myCount: countMy(assignments, params.uid), dayCount: dayList.length }
      assignments[params.isoDate] = dayList.filter((x) => x !== params.uid)
      if (assignments[params.isoDate].length === 0) delete assignments[params.isoDate]
    }

    const base: MonthDoc = {
      monthKey: params.monthKey,
      year: params.year,
      month: params.month,
      assignments,
      createdAtMs: snap.exists()
        ? (snap.data() as Partial<MonthDoc>).createdAtMs ?? now
        : now,
      updatedAtMs: now,
    }

    tx.set(ref, { ...base, updatedAt: serverTimestamp(), createdAt: serverTimestamp() }, { merge: true })

    const myCountAfter = countMy(assignments, params.uid)
    const dayCountAfter = (assignments[params.isoDate] ?? []).length
    return { myCount: myCountAfter, dayCount: dayCountAfter }
  })
}

export async function lockMyMonth(params: {
  monthKey: string
  uid: string
  myCount: number
}): Promise<void> {
  const db = requireDb()
  const ref = lockRef(db, params.monthKey, params.uid)
  const now = Date.now()
  await setDoc(ref, { uid: params.uid, myCount: params.myCount, lockedAtMs: now, lockedAt: serverTimestamp() })
}

export function countMy(assignments: Record<string, string[]>, uid: string): number {
  let n = 0
  for (const k of Object.keys(assignments)) {
    if (assignments[k]?.includes(uid)) n += 1
  }
  return n
}

