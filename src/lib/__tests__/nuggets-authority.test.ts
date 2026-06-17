import { describe, it, expect } from 'vitest'
import { buildAuthorityRequest } from '../nuggets-authority'

describe('buildAuthorityRequest', () => {
  it('builds request with all fields', () => {
    const req = buildAuthorityRequest({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      delegation_id: '42',
      agent_proof: 'signed.jws.proof',
      parameters_hash: 'abc123',
      nonce: 'nonce-1',
      intent: 'Read a data record from the system',
    })

    expect(req.agent_id).toBe('did:nuggets:oidc:agent-1')
    expect(req.controller_id).toBe('did:nuggets:oidc:org-1')
    expect(req.delegation_id).toBe('42')
    expect(req.agent_proof).toBe('signed.jws.proof')
    expect(req.action?.tool).toBe('read_data_record')
    expect(req.action?.parameters_hash).toBe('abc123')
    expect(req.action?.intent).toBe('Read a data record from the system')
    expect(req.action?.timestamp).toBeDefined()
    // nonce must be carried into the action so it can match the agent_proof
    expect(req.action?.nonce).toBe('nonce-1')
  })

  it('handles optional fields', () => {
    const req = buildAuthorityRequest({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      agent_proof: 'proof',
      parameters_hash: 'hash',
      nonce: 'nonce-1',
    })

    expect(req.delegation_id).toBeUndefined()
    expect(req.delegation_token).toBeUndefined()
    expect(req.action?.intent).toBeUndefined()
    expect(req.action?.target).toBeUndefined()
  })

  it('supports delegation_token instead of delegation_id', () => {
    const req = buildAuthorityRequest({
      tool: 'read_data_record',
      agent_id: 'did:nuggets:oidc:agent-1',
      controller_id: 'did:nuggets:oidc:org-1',
      delegation_token: 'jwt.token.here',
      agent_proof: 'proof',
      parameters_hash: 'hash',
      nonce: 'nonce-1',
    })

    expect(req.delegation_token).toBe('jwt.token.here')
    expect(req.delegation_id).toBeUndefined()
  })
})
