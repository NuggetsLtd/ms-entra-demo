import { cookies } from 'next/headers'
import { SignJWT, jwtVerify, importJWK, type JWK } from 'jose'
import crypto from 'crypto'

const SESSION_COOKIE = 'entra-demo-session'

export type SessionData = {
  entra: import('./entra').EntraUserContext
}

let sessionKey: crypto.webcrypto.CryptoKey | null = null

async function getSessionKey(): Promise<crypto.webcrypto.CryptoKey> {
  if (sessionKey) return sessionKey
  const secret = process.env.SESSION_SECRET
  if (!secret) throw new Error('SESSION_SECRET env var is required')
  sessionKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret.padEnd(32, '0').slice(0, 32)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
  return sessionKey
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(SESSION_COOKIE)?.value
  if (!raw) return null
  try {
    const key = await getSessionKey()
    const { payload } = await jwtVerify(raw, key)
    return payload as unknown as SessionData
  } catch {
    return null
  }
}

export async function setSession(data: SessionData): Promise<void> {
  const key = await getSessionKey()
  const token = await new SignJWT(data as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(key)

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60,
    path: '/',
  })
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}
