import { cookies } from 'next/headers'

export interface SessionData {
  sessionId: string
  visitedAt: string
  searchedNumbers: Array<{
    number: string
    searchedAt: string
    paidAt?: string
    expiresAt?: string
  }>
}

export async function getOrCreateSession(): Promise<SessionData> {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get('phone_lookup_session')
  
  if (sessionCookie) {
    try {
      return JSON.parse(sessionCookie.value)
    } catch {
      // Invalid cookie, create new session
    }
  }
  
  const newSession: SessionData = {
    sessionId: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    visitedAt: new Date().toISOString(),
    searchedNumbers: []
  }
  
  return newSession
}

export async function updateSession(data: SessionData) {
  const cookieStore = await cookies()
  cookieStore.set('phone_lookup_session', JSON.stringify(data), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365 // 1 year
  })
}

export async function checkIfBlocked(session: SessionData): Promise<{
  blocked: boolean
  reason?: string
  expiresAt?: string
}> {
  const now = new Date()
  const pendingSearch = session.searchedNumbers.find(s => 
    s.expiresAt && new Date(s.expiresAt) > now && !s.paidAt
  )
  
  if (pendingSearch) {
    return {
      blocked: true,
      reason: 'pending_payment',
      expiresAt: pendingSearch.expiresAt
    }
  }
  
  return { blocked: false }
}