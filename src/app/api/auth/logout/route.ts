import { NextRequest } from 'next/server'
import { clearSession } from '@/lib/session'

export async function GET(request: NextRequest) {
  await clearSession()
  const origin = new URL(request.url).origin
  return Response.redirect(`${origin}/`)
}
