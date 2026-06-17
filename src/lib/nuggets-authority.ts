import crypto from 'node:crypto'
import { getAuthorityAccessToken } from './oidc-client'
import { requireEnv } from './env'

export type AuthorityRequest = {
  agent_id: string
  controller_id: string
  delegation_id?: string
  delegation_token?: string
  action?: {
    tool: string
    target?: string
    parameters_hash: string
    intent?: string
    environment?: string
    agent_version?: string
    timestamp: string
    nonce: string
  }
  agent_proof: string
}

export type AuthorityResponse = {
  decision: 'ALLOW' | 'DENY'
  proof_id: string
  signature: string
  reason_code: string | null
  constraints_evaluated: string[]
}

export function buildAuthorityRequest(input: {
  tool: string
  agent_id: string
  controller_id: string
  delegation_id?: string
  delegation_token?: string
  agent_proof: string
  parameters_hash: string
  // Per-request nonce; must match the `nonce` claim in agent_proof so the
  // backend can bind the proof to this action.
  nonce: string
  intent?: string
  target?: string
}): AuthorityRequest {
  return {
    agent_id: input.agent_id,
    controller_id: input.controller_id,
    delegation_id: input.delegation_id,
    delegation_token: input.delegation_token,
    agent_proof: input.agent_proof,
    action: {
      tool: input.tool,
      target: input.target,
      parameters_hash: input.parameters_hash,
      intent: input.intent,
      timestamp: new Date().toISOString(),
      nonce: input.nonce,
    },
  }
}

export async function evaluateAuthority(
  request: AuthorityRequest
): Promise<AuthorityResponse> {
  const url = `${requireEnv('NUGGETS_AUTHORITY_URL').replace(/\/+$/, '')}/api/authority/evaluate`
  const token = await getAuthorityAccessToken()
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify(request),
  })

  if (!res.ok) {
    throw new Error(
      `Authority evaluation failed: ${res.status} ${await res.text()}`
    )
  }

  return res.json()
}
