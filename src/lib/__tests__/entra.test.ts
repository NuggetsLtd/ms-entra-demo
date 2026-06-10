import { describe, it, expect } from 'vitest'
import { extractEntraContext } from '../entra'

describe('extractEntraContext', () => {
  it('maps minimum Entra claims to user context', () => {
    const claims = {
      sub: 'user-sub-123',
      tid: 'tenant-id-456',
      oid: 'object-id-789',
      preferred_username: 'alice@contoso.com',
      name: 'Alice Smith',
      groups: ['finance-team'],
    }
    const ctx = extractEntraContext(claims)
    expect(ctx).toEqual({
      user_id: 'user-sub-123',
      tenant_id: 'tenant-id-456',
      object_id: 'object-id-789',
      username: 'alice@contoso.com',
      display_name: 'Alice Smith',
      groups: ['finance-team'],
      provider: 'microsoft-entra',
    })
  })

  it('handles missing optional fields', () => {
    const claims = { sub: 'user-sub-123', tid: 'tenant-id-456', oid: 'object-id-789' }
    const ctx = extractEntraContext(claims)
    expect(ctx.username).toBeUndefined()
    expect(ctx.display_name).toBeUndefined()
    expect(ctx.groups).toEqual([])
    expect(ctx.provider).toBe('microsoft-entra')
  })
})
