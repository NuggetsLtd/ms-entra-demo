import { describe, it, expect, vi, beforeEach } from 'vitest'
import { executeGovernedAction, type GovernedResult } from '../governed-runtime'
import * as agentOs from '../agent-os'
import * as nuggets from '../nuggets-authority'

vi.mock('../agent-os')
vi.mock('../nuggets-authority')

describe('executeGovernedAction', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('returns toolkit DENY when policy blocks the action', async () => {
    vi.mocked(agentOs.evaluatePolicy).mockReturnValue({
      decision: 'DENY',
      reason: 'delete_data_records not in capability sandbox (explicitly denied)',
      layer: 'toolkit-policy',
      constraints_checked: ['capability_sandbox'],
      latency_ms: 0.1
    })

    const result = await executeGovernedAction({
      tool: 'delete_data_records',
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      delegation_id: '42',
      agent_proof: 'proof',
      parameters_hash: 'hash',
      nonce: 'n',
    })

    expect(result.outcome).toBe('DENY')
    expect(result.denied_by).toBe('toolkit-policy')
    expect(result.toolkit_decision.decision).toBe('DENY')
    expect(result.nuggets_decision).toBeNull()
    // Should NOT call nuggets authority
    expect(nuggets.evaluateAuthority).not.toHaveBeenCalled()
  })

  it('returns nuggets DENY when toolkit passes but delegation denies', async () => {
    vi.mocked(agentOs.evaluatePolicy).mockReturnValue({
      decision: 'PASS',
      layer: 'toolkit-policy',
      constraints_checked: ['capability_sandbox', 'rate_limit'],
      latency_ms: 0.1
    })
    vi.mocked(nuggets.buildAuthorityRequest).mockReturnValue({
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      delegation_id: '42',
      agent_proof: 'proof',
      action: { tool: 'write_data_record', parameters_hash: 'hash', timestamp: '2026-01-01T00:00:00Z', nonce: 'n' }
    })
    vi.mocked(nuggets.evaluateAuthority).mockResolvedValue({
      decision: 'DENY',
      proof_id: 'proof-1',
      signature: '',
      reason_code: 'TOOL_NOT_IN_SCOPE',
      constraints_evaluated: ['revocation', 'expiry', 'tool_allowed']
    })

    const result = await executeGovernedAction({
      tool: 'write_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      delegation_id: '42',
      agent_proof: 'proof',
      parameters_hash: 'hash',
      nonce: 'n',
    })

    expect(result.outcome).toBe('DENY')
    expect(result.denied_by).toBe('nuggets-authority')
    expect(result.toolkit_decision.decision).toBe('PASS')
    expect(result.nuggets_decision?.decision).toBe('DENY')
    expect(result.nuggets_decision?.reason_code).toBe('TOOL_NOT_IN_SCOPE')
  })

  it('returns ALLOW when both layers pass', async () => {
    vi.mocked(agentOs.evaluatePolicy).mockReturnValue({
      decision: 'PASS',
      layer: 'toolkit-policy',
      constraints_checked: ['capability_sandbox', 'rate_limit'],
      latency_ms: 0.1
    })
    vi.mocked(nuggets.buildAuthorityRequest).mockReturnValue({
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      delegation_id: '42',
      agent_proof: 'proof',
      action: { tool: 'read_data_record', parameters_hash: 'hash', timestamp: '2026-01-01T00:00:00Z', nonce: 'n' }
    })
    vi.mocked(nuggets.evaluateAuthority).mockResolvedValue({
      decision: 'ALLOW',
      proof_id: 'proof-1',
      signature: 'signed.jwt.proof',
      reason_code: null,
      constraints_evaluated: ['revocation', 'expiry', 'tool_allowed', 'target_allowed']
    })

    const result = await executeGovernedAction({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      delegation_id: '42',
      agent_proof: 'proof',
      parameters_hash: 'hash',
      nonce: 'n',
    })

    expect(result.outcome).toBe('ALLOW')
    expect(result.denied_by).toBeNull()
    expect(result.toolkit_decision.decision).toBe('PASS')
    expect(result.nuggets_decision?.decision).toBe('ALLOW')
    expect(result.nuggets_decision?.signature).toBe('signed.jwt.proof')
  })

  it('includes plain-English explanation for each outcome', async () => {
    vi.mocked(agentOs.evaluatePolicy).mockReturnValue({
      decision: 'DENY',
      reason: 'rate limit exceeded',
      layer: 'toolkit-policy',
      constraints_checked: ['capability_sandbox', 'rate_limit'],
      latency_ms: 0.1
    })

    const result = await executeGovernedAction({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      agent_proof: 'proof',
      parameters_hash: 'hash',
      nonce: 'n',
    })

    expect(result.explanation).toBeTruthy()
    expect(typeof result.explanation).toBe('string')
    expect(result.explanation.length).toBeGreaterThan(10)
  })

  it('tracks total latency', async () => {
    vi.mocked(agentOs.evaluatePolicy).mockReturnValue({
      decision: 'PASS',
      layer: 'toolkit-policy',
      constraints_checked: ['capability_sandbox', 'rate_limit'],
      latency_ms: 0.1
    })
    vi.mocked(nuggets.buildAuthorityRequest).mockReturnValue({
      agent_id: 'a', controller_id: 'c', agent_proof: 'p',
      action: { tool: 't', parameters_hash: 'h', timestamp: 'ts', nonce: 'n' }
    })
    vi.mocked(nuggets.evaluateAuthority).mockResolvedValue({
      decision: 'ALLOW', proof_id: 'p', signature: 's', reason_code: null, constraints_evaluated: []
    })

    const result = await executeGovernedAction({
      tool: 'read_data_record',
      agent_id: 'a', controller_id: 'c', agent_proof: 'p', parameters_hash: 'h', nonce: 'n'
    })

    expect(result.total_latency_ms).toBeGreaterThanOrEqual(0)
  })
})
