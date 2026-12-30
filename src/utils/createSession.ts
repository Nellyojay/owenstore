import { generateId } from './generateId'

export const SESSION_STORAGE_KEY = 'owenstore-session'

export type UserSession = {
  id: string
  createdAt: string
}

export function createSession(): UserSession {
  const session: UserSession = {
    id: generateId('session'),
    createdAt: new Date().toISOString(),
  }

  return session
}