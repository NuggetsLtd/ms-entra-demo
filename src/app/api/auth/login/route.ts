import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { createEntraClient } from '@/lib/entra'

export async function GET(request: Request) {
  const client = createEntraClient()
  const state = randomBytes(32).toString('hex')
  const origin = new URL(request.url).origin
  const authUrl = await client.getAuthCodeUrl({
    scopes: ['openid', 'profile', 'email', 'User.Read'],
    redirectUri: `${origin}/api/auth/callback`,
    responseMode: 'query',
    state,
  })

  const response = NextResponse.redirect(authUrl)
  response.cookies.set('entra_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth/callback',
    maxAge: 60 * 10,
  })
  return response
}
