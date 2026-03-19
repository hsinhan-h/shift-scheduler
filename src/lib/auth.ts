import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { requireAuth, requireDb } from './firebase'
import type { Role, UserProfile } from './types'

const provider = new GoogleAuthProvider()

export async function signInWithGoogle(): Promise<void> {
  await signInWithPopup(requireAuth(), provider)
}

export async function signOutCurrentUser(): Promise<void> {
  await signOut(requireAuth())
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(requireAuth(), cb)
}

export async function getOrCreateUserProfile(user: User): Promise<UserProfile> {
  const db = requireDb()
  const ref = doc(db, 'users', user.uid)
  const snap = await getDoc(ref)
  const now = Date.now()

  if (snap.exists()) {
    const data = snap.data() as Partial<UserProfile>
    const role: Role = data.role === 'boss' ? 'boss' : 'employee'
    const profile: UserProfile = {
      uid: user.uid,
      displayName: user.displayName ?? data.displayName ?? '(未命名)',
      email: user.email ?? data.email ?? '',
      photoURL: user.photoURL ?? data.photoURL ?? '',
      role,
      createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : now,
      updatedAtMs: now,
    }
    await setDoc(
      ref,
      { ...profile, updatedAt: serverTimestamp() },
      { merge: true },
    )
    return profile
  }

  const profile: UserProfile = {
    uid: user.uid,
    displayName: user.displayName ?? '(未命名)',
    email: user.email ?? '',
    photoURL: user.photoURL ?? '',
    role: 'employee',
    createdAtMs: now,
    updatedAtMs: now,
  }

  await setDoc(ref, { ...profile, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  return profile
}

