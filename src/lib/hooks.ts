import { useEffect, useState } from 'react'
import {
  doc,
  onSnapshot,
  type DocumentData,
  type Query,
  type QuerySnapshot,
} from 'firebase/firestore'
import { requireDb } from './firebase'

export function useDoc<T extends DocumentData>(path: [string, string, ...string[]]): {
  data: T | null
  isLoading: boolean
  error: Error | null
} {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const db = requireDb()
    const ref = doc(db, ...path)
    setIsLoading(true)
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setData((snap.exists() ? (snap.data() as T) : null) as T | null)
        setError(null)
        setIsLoading(false)
      },
      (e) => {
        setError(e)
        setIsLoading(false)
      },
    )
    return unsub
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path.join('/')])

  return { data, isLoading, error }
}

export function useQuerySnapshotData<T extends DocumentData>(q: Query): {
  data: T[]
  isLoading: boolean
  error: Error | null
} {
  const [data, setData] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    setIsLoading(true)
    const unsub = onSnapshot(
      q,
      (snap: QuerySnapshot) => {
        setData(snap.docs.map((d) => d.data() as T))
        setError(null)
        setIsLoading(false)
      },
      (e) => {
        setError(e)
        setIsLoading(false)
      },
    )
    return unsub
  }, [q])

  return { data, isLoading, error }
}

