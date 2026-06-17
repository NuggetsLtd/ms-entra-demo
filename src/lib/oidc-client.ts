import * as jose from 'jose'
import crypto from 'node:crypto'

// The Nuggets Authority endpoint requires an OIDC client-credentials access
// token (scope `authority.evaluate`) on every call, in addition to the
// per-request `agent_proof`. The agent authenticates to the OIDC issuer with
// a private_key_jwt client assertion signed by its own key, then sends the
// resulting access token as a Bearer token to /api/authority/evaluate.
//
// This mirrors the production langchain-nuggets middleware. Without it the
// backend rejects the call with 401 BEARER_MISSING when bearer enforcement is
// on (it already is on dev).

const ASSERTION_TTL_SECONDS = 300
const REFRESH_BEFORE_EXPIRY_SECONDS = 30
const AUTHORITY_SCOPE = 'authority.evaluate'

let cached: { token: string; expiresAt: number } | undefined

/** Derive the OIDC client_id (bare last segment) from the agent DID. */
function extractClientId(did: string): string {
  if (did.startsWith('did:nuggets:oidc:')) return did.slice('did:nuggets:oidc:'.length)
  if (did.startsWith('did:web:')) {
    const segments = did.split(':')
    return segments[segments.length - 1] ?? did
  }
  return did
}

export async function getAuthorityAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  if (cached && cached.expiresAt > now + REFRESH_BEFORE_EXPIRY_SECONDS) {
    return cached.token
  }

  const issuer = process.env.NUGGETS_OIDC_ISSUER_URL?.replace(/\/+$/, '')
  if (!issuer) {
    throw new Error('NUGGETS_OIDC_ISSUER_URL is not set')
  }
  const authorityBase = process.env.NUGGETS_AUTHORITY_URL!.replace(/\/+$/, '')
  const clientId = extractClientId(process.env.DEMO_AGENT_DID!)
  const privateKey = await jose.importJWK(JSON.parse(process.env.DEMO_AGENT_JWK!), 'RS256')
  const tokenEndpoint = `${issuer}/token`

  const clientAssertion = await new jose.SignJWT({})
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(clientId)
    .setSubject(clientId)
    .setAudience(tokenEndpoint)
    .setIssuedAt(now)
    .setExpirationTime(now + ASSERTION_TTL_SECONDS)
    .setJti(crypto.randomUUID())
    .sign(privateKey)

  const form = new URLSearchParams({
    grant_type: 'client_credentials',
    client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
    client_assertion: clientAssertion,
    scope: AUTHORITY_SCOPE,
    // Pins the access token's audience to the authority resource server.
    resource: `${authorityBase}/api/authority`,
  })

  const res = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
  })
  if (!res.ok) {
    throw new Error(`OIDC token exchange failed: ${res.status} ${await res.text()}`)
  }

  const body = await res.json()
  if (typeof body.access_token !== 'string') {
    throw new Error("OIDC token response missing 'access_token'")
  }
  const expiresIn = Number(body.expires_in ?? 3600)
  cached = { token: body.access_token, expiresAt: now + expiresIn }
  return body.access_token
}
