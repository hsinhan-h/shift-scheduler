import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { User } from 'firebase/auth'
import type { UserProfile } from '../lib/types'
import { getOrCreateUserProfile, subscribeAuth } from '../lib/auth'

type AuthState = {
  user: User | null
  profile: UserProfile | null
  isLoading: boolean
  error: string | null
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsub = subscribeAuth(async (u) => {
      setUser(u)
      setIsLoading(true)
      setError(null)
      try {
        if (!u) {
          setProfile(null)
          return
        }
        const p = await getOrCreateUserProfile(u)
        setProfile(p)
      } catch (e) {
        setProfile(null)
        const msg = e instanceof Error ? e.message : '載入使用者資料失敗'
        setError(msg)
      } finally {
        setIsLoading(false)
      }
    })
    return unsub
  }, [])

  const value = useMemo<AuthState>(
    () => ({ user, profile, isLoading, error }),
    [user, profile, isLoading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 必須在 AuthProvider 內使用')
  return ctx
}

