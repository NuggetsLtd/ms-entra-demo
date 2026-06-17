import * as jose from 'jose'
import crypto from 'crypto'

const AGENT_PROOF_TTL = '5m'

/**
 * Sign the agent proof JWS the Authority verifies to confirm DID ownership.
 *
 * The backend requires `iat`, `exp`, `agent_id` and `nonce` claims, and binds
 * the proof to the request by checking `nonce` equals the action's `nonce`.
 * The caller therefore generates the nonce once and passes it both here and
 * into the action (see the execute route).
 */
export async function signAgentProof(claims: {
  agent_id: string
  nonce: string
}): Promise<string> {
  const jwk = JSON.parse(process.env.DEMO_AGENT_JWK!)
  const privateKey = await jose.importJWK(jwk, 'RS256')
  return new jose.SignJWT({ agent_id: claims.agent_id, nonce: claims.nonce })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuedAt()
    .setExpirationTime(AGENT_PROOF_TTL)
    .sign(privateKey)
}

export function hashParameters(params: Record<string, unknown>): string {
  return crypto.createHash('sha256').update(JSON.stringify(params)).digest('hex')
}
