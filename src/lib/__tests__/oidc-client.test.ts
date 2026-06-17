import { describe, it, expect, vi, beforeEach, afterEach, beforeAll } from 'vitest'
import { generateKeyPair, exportJWK, decodeJwt } from 'jose'

// A real RS256 keypair so the client assertion actually signs.
let agentJwk: Record<string, unknown>

beforeAll(async () => {
  const { privateKey } = await generateKeyPair('RS256')
  agentJwk = { ...(await exportJWK(privateKey)), alg: 'RS256' } as unknown as Record<string, unknown>
})

function setEnv() {
  process.env.NUGGETS_OIDC_ISSUER_URL = 'https://auth.test/'
  process.env.NUGGETS_AUTHORITY_URL = 'https://accounts.test/'
  process.env.DEMO_AGENT_DID = 'did:web:auth.test:agent-xyz'
  process.env.DEMO_AGENT_JWK = JSON.stringify(agentJwk)
}

function tokenResponse(body: object, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

// Re-import the module per test so its in-memory token cache starts empty.
async function freshClient() {
  vi.resetModules()
  return import('../oidc-client')
}

describe('getAuthorityAccessToken', () => {
  beforeEach(() => setEnv())
  afterEach(() => vi.unstubAllGlobals())

  it('exchanges a client-credentials assertion for an access token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(tokenResponse({ access_token: 'tok-1', expires_in: 3600 }))
    vi.stubGlobal('fetch', fetchMock)

    const { getAuthorityAccessToken } = await freshClient()
    const token = await getAuthorityAccessToken()
    expect(token).toBe('tok-1')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe('https://auth.test/token') // trailing slash trimmed
    const form = new URLSearchParams(init.body as string)
    expect(form.get('grant_type')).toBe('client_credentials')
    expect(form.get('scope')).toBe('authority.evaluate')
    expect(form.get('resource')).toBe('https://accounts.test/api/authority')

    // The assertion is signed and addresses the token endpoint as itself.
    const claims = decodeJwt(form.get('client_assertion')!)
    expect(claims.iss).toBe('agent-xyz') // bare client id from the DID
    expect(claims.sub).toBe('agent-xyz')
    expect(claims.aud).toBe('https://auth.test/token')
  })

  it('caches the token and does not re-fetch while fresh', async () => {
    const fetchMock = vi.fn().mockResolvedValue(tokenResponse({ access_token: 'tok-1', expires_in: 3600 }))
    vi.stubGlobal('fetch', fetchMock)

    const { getAuthorityAccessToken } = await freshClient()
    await getAuthorityAccessToken()
    await getAuthorityAccessToken()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('throws a clear error when the token endpoint fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue(tokenResponse({ error: 'invalid_client' }, 401))
    vi.stubGlobal('fetch', fetchMock)

    const { getAuthorityAccessToken } = await freshClient()
    await expect(getAuthorityAccessToken()).rejects.toThrow(/OIDC token exchange failed: 401/)
  })

  it('fails fast with a clear message when required env is missing', async () => {
    delete process.env.NUGGETS_OIDC_ISSUER_URL
    const { getAuthorityAccessToken } = await freshClient()
    await expect(getAuthorityAccessToken()).rejects.toThrow(/NUGGETS_OIDC_ISSUER_URL/)
  })
})
