import * as jose from 'jose'
import crypto from 'crypto'

export async function signAgentProof(payload: Record<string, unknown>): Promise<string> {
  const jwk = JSON.parse(process.env.DEMO_AGENT_JWK!)
  const privateKey = await jose.importJWK(jwk, 'RS256')
  return new jose.SignJWT({ ...payload, nonce: crypto.randomUUID() })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuedAt()
    .sign(privateKey)
}

export function hashParameters(params: Record<string, unknown>): string {
  return crypto.createHash('sha256').update(JSON.stringify(params)).digest('hex')
}
