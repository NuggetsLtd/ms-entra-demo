import { describe, it, expect, beforeEach } from 'vitest'
import { evaluatePolicy, resetRateLimits, setPolicyConfig } from '../agent-os'

const demoPolicy = {
  capabilities: {
    allowed: ['read_data_record', 'query_data_status', 'validate_data_entry', 'write_data_record'],
    denied: ['delete_data_records', 'modify_system_config', 'export_all_data']
  },
  rate_limits: { default: { max_per_minute: 10, window_seconds: 60 } },
  risk_thresholds: { max_risk_score: 0.8 }
}

describe('demo scenarios (toolkit layer)', () => {
  beforeEach(() => {
    resetRateLimits()
    setPolicyConfig(demoPolicy)
  })

  it('scenario 1: read_data_record passes toolkit', () => {
    const result = evaluatePolicy({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:demo-agent',
      context: {}
    })
    expect(result.decision).toBe('PASS')
    expect(result.constraints_checked).toContain('capability_sandbox')
    expect(result.constraints_checked).toContain('rate_limit')
  })

  it('scenario 2: write_data_record passes toolkit (Nuggets will deny)', () => {
    const result = evaluatePolicy({
      tool: 'write_data_record',
      agent_id: 'did:nuggets:oidc:demo-agent',
      context: {}
    })
    expect(result.decision).toBe('PASS')
  })

  it('scenario 3: delete_data_records denied by toolkit (capability sandbox)', () => {
    const result = evaluatePolicy({
      tool: 'delete_data_records',
      agent_id: 'did:nuggets:oidc:demo-agent',
      context: {}
    })
    expect(result.decision).toBe('DENY')
    expect(result.reason).toContain('capability sandbox')
    expect(result.reason).toContain('explicitly denied')
  })

  it('scenario 4: rate limit triggers after burst', () => {
    const agentId = 'did:nuggets:oidc:burst-agent'
    for (let i = 0; i < 10; i++) {
      const r = evaluatePolicy({ tool: 'read_data_record', agent_id: agentId, context: {} })
      expect(r.decision).toBe('PASS')
    }
    const result = evaluatePolicy({ tool: 'read_data_record', agent_id: agentId, context: {} })
    expect(result.decision).toBe('DENY')
    expect(result.reason).toContain('rate limit')
  })

  it('rate limits are per-agent', () => {
    const agent1 = 'did:nuggets:oidc:agent-1'
    const agent2 = 'did:nuggets:oidc:agent-2'
    for (let i = 0; i < 10; i++) {
      evaluatePolicy({ tool: 'read_data_record', agent_id: agent1, context: {} })
    }
    expect(evaluatePolicy({ tool: 'read_data_record', agent_id: agent1, context: {} }).decision).toBe('DENY')
    expect(evaluatePolicy({ tool: 'read_data_record', agent_id: agent2, context: {} }).decision).toBe('PASS')
  })

  it('unknown tools are denied', () => {
    const result = evaluatePolicy({
      tool: 'some_random_tool',
      agent_id: 'did:nuggets:oidc:demo-agent',
      context: {}
    })
    expect(result.decision).toBe('DENY')
    expect(result.reason).toContain('not in allowed list')
  })
})
