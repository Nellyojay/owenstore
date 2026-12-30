import { generateId } from './generateId'

export const SESSION_STORAGE_KEY = 'owenstore-session'

export type UserSession = {
  id: string
  storeId: string
  createdAt: string
}

export function createSession(storeId: string): UserSession {
  const session: UserSession = {
    id: generateId('session'),
    storeId,
    createdAt: new Date().toISOString(),
  }

  return session
}

export function readStoredSession(): UserSession | null {
  const savedSession = localStorage.getItem(SESSION_STORAGE_KEY)
  if (!savedSession) return null

  let session: unknown
  try {
    session = JSON.parse(savedSession)
  } catch {
    throw new Error('Saved session data is not valid JSON.')
  }

  if (
    typeof session !== 'object' ||
    session === null ||
    !('id' in session) ||
    typeof session.id !== 'string' ||
    !('storeId' in session) ||
    typeof session.storeId !== 'string' ||
    !('createdAt' in session) ||
    typeof session.createdAt !== 'string'
  ) {
    throw new Error('Saved session data has an invalid format. Please sign in again.')
  }

  return {
    id: session.id,
    storeId: session.storeId,
    createdAt: session.createdAt,
  }
}