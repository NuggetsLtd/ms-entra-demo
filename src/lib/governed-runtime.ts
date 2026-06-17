import { evaluatePolicy, type PolicyDecision } from './agent-os'
import { evaluateAuthority, buildAuthorityRequest, type AuthorityResponse } from './nuggets-authority'

export type GovernedResult = {
  outcome: 'ALLOW' | 'DENY'
  denied_by: 'toolkit-policy' | 'nuggets-authority' | null
  toolkit_decision: PolicyDecision
  nuggets_decision: AuthorityResponse | null
  total_latency_ms: number
  explanation: string
}

export async function executeGovernedAction(input: {
  tool: string
  agent_id: string
  controller_id: string
  delegation_id?: string
  delegation_token?: string
  agent_proof: string
  parameters_hash: string
  // Per-request nonce, shared with the agent_proof so the backend can bind
  // the proof to this action.
  nonce: string
  intent?: string
  target?: string
}): Promise<GovernedResult> {
  const start = performance.now()

  // Layer 1: Agent Governance Toolkit — operational policy
  const toolkitDecision = evaluatePolicy({
    tool: input.tool,
    agent_id: input.agent_id,
    context: {}
  })

  if (toolkitDecision.decision === 'DENY') {
    return {
      outcome: 'DENY',
      denied_by: 'toolkit-policy',
      toolkit_decision: toolkitDecision,
      nuggets_decision: null,
      total_latency_ms: performance.now() - start,
      explanation: `Blocked by MS Agent Governance Toolkit: ${toolkitDecision.reason}`
    }
  }

  // Layer 2: Nuggets — delegated authority
  const authorityRequest = buildAuthorityRequest({
    tool: input.tool,
    agent_id: input.agent_id,
    controller_id: input.controller_id,
    delegation_id: input.delegation_id,
    delegation_token: input.delegation_token,
    agent_proof: input.agent_proof,
    parameters_hash: input.parameters_hash,
    nonce: input.nonce,
    intent: input.intent,
    target: input.target,
  })

  const nuggetsDecision = await evaluateAuthority(authorityRequest)

  if (nuggetsDecision.decision === 'DENY') {
    return {
      outcome: 'DENY',
      denied_by: 'nuggets-authority',
      toolkit_decision: toolkitDecision,
      nuggets_decision: nuggetsDecision,
      total_latency_ms: performance.now() - start,
      explanation: `MS Agent Governance Toolkit passed, but Nuggets delegated authority denied: ${nuggetsDecision.reason_code ?? 'no reason provided'}`
    }
  }

  return {
    outcome: 'ALLOW',
    denied_by: null,
    toolkit_decision: toolkitDecision,
    nuggets_decision: nuggetsDecision,
    total_latency_ms: performance.now() - start,
    explanation: 'Action authorised — MS Agent Governance Toolkit passed, Nuggets delegated authority verified, cryptographic proof generated'
  }
}
