import { createEntraClient, extractEntraContext } from '@/lib/entra'
import { setSession } from '@/lib/session'
import { NextRequest, NextResponse } from 'next/server'
import { decodeJwt } from 'jose'

export async function GET(request: NextRequest) {
  const origin = new URL(request.url).origin
  const code = request.nextUrl.searchParams.get('code')
  if (!code) return Response.redirect(`${origin}?error=no_code`)

  const state = request.nextUrl.searchParams.get('state')
  const storedState = request.cookies.get('entra_oauth_state')?.value
  if (!state || !storedState || state !== storedState) {
    return Response.redirect(`${origin}?error=invalid_state`)
  }

  const client = createEntraClient()
  const result = await client.acquireTokenByCode({
    code,
    scopes: ['openid', 'profile', 'email', 'User.Read'],
    redirectUri: `${origin}/api/auth/callback`,
  })

  const claims = decodeJwt(result.idToken)
  const entra = extractEntraContext(claims as Record<string, unknown>)

  await setSession({ entra })

  const response = NextResponse.redirect(`${origin}/demo`)
  response.cookies.delete('entra_oauth_state')
  return response
}
