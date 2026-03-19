export type Role = 'employee' | 'boss'

export type UserProfile = {
  uid: string
  displayName: string
  email: string
  photoURL: string
  role: Role
  createdAtMs: number
  updatedAtMs: number
}

