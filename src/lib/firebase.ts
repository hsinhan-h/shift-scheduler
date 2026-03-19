import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const required = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.appId,
]

export const firebaseConfigured = required.every((v) => typeof v === 'string' && v.trim().length > 0)

let _app: FirebaseApp | null = null
let _auth: Auth | null = null
let _db: Firestore | null = null

if (firebaseConfigured) {
  _app = initializeApp(firebaseConfig)
  _auth = getAuth(_app)
  _db = getFirestore(_app)
}

export function requireFirebaseApp(): FirebaseApp {
  if (!_app) throw new Error('Firebase 尚未設定（請先建立 .env.local）')
  return _app
}

export function requireAuth(): Auth {
  if (!_auth) throw new Error('Firebase Auth 尚未設定（請先建立 .env.local）')
  return _auth
}

export function requireDb(): Firestore {
  if (!_db) throw new Error('Firestore 尚未設定（請先建立 .env.local）')
  return _db
}

