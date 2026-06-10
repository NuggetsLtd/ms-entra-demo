import { describe, it, expect, beforeEach } from 'vitest'
import { evaluatePolicy, resetRateLimits, setPolicyConfig } from '../agent-os'

const testPolicy = {
  capabilities: {
    allowed: ['read_data_record', 'query_data_status', 'validate_data_entry', 'write_data_record'],
    denied: ['delete_data_records', 'modify_system_config', 'export_all_data']
  },
  rate_limits: { default: { max_per_minute: 10, window_seconds: 60 } },
  risk_thresholds: { max_risk_score: 0.8 }
}

describe('evaluatePolicy', () => {
  beforeEach(() => {
    resetRateLimits()
    setPolicyConfig(testPolicy)
  })

  it('allows action within capability sandbox', () => {
    const result = evaluatePolicy({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      context: {}
    })
    expect(result.decision).toBe('PASS')
    expect(result.layer).toBe('toolkit-policy')
    expect(result.constraints_checked).toContain('capability_sandbox')
    expect(result.constraints_checked).toContain('rate_limit')
  })

  it('denies explicitly denied action', () => {
    const result = evaluatePolicy({
      tool: 'delete_data_records',
      agent_id: 'did:nuggets:oidc:agent-1',
      context: {}
    })
    expect(result.decision).toBe('DENY')
    expect(result.reason).toContain('not in capability sandbox')
    expect(result.reason).toContain('explicitly denied')
  })

  it('denies action not in allowed list', () => {
    const result = evaluatePolicy({
      tool: 'unknown_tool',
      agent_id: 'did:nuggets:oidc:agent-1',
      context: {}
    })
    expect(result.decision).toBe('DENY')
    expect(result.reason).toContain('not in capability sandbox')
    expect(result.reason).toContain('not in allowed list')
  })

  it('allows write_data_record at toolkit level', () => {
    // This tool is in the toolkit's allowed list
    // Nuggets delegation will deny it — but toolkit passes
    const result = evaluatePolicy({
      tool: 'write_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      context: {}
    })
    expect(result.decision).toBe('PASS')
  })

  it('denies when rate limit exceeded', () => {
    const agentId = 'did:nuggets:oidc:agent-rate'
    for (let i = 0; i < 10; i++) {
      const r = evaluatePolicy({ tool: 'read_data_record', agent_id: agentId, context: {} })
      expect(r.decision).toBe('PASS')
    }
    const result = evaluatePolicy({
      tool: 'read_data_record',
      agent_id: agentId,
      context: {}
    })
    expect(result.decision).toBe('DENY')
    expect(result.reason).toContain('rate limit')
  })

  it('rate limits are per agent+tool', () => {
    const agent1 = 'did:nuggets:oidc:agent-a'
    const agent2 = 'did:nuggets:oidc:agent-b'
    for (let i = 0; i < 10; i++) {
      evaluatePolicy({ tool: 'read_data_record', agent_id: agent1, context: {} })
    }
    // agent1 is rate limited
    expect(evaluatePolicy({ tool: 'read_data_record', agent_id: agent1, context: {} }).decision).toBe('DENY')
    // agent2 is not
    expect(evaluatePolicy({ tool: 'read_data_record', agent_id: agent2, context: {} }).decision).toBe('PASS')
  })

  it('includes latency_ms in response', () => {
    const result = evaluatePolicy({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      context: {}
    })
    expect(result.latency_ms).toBeGreaterThanOrEqual(0)
    expect(result.latency_ms).toBeLessThan(10) // should be sub-millisecond
  })
})
