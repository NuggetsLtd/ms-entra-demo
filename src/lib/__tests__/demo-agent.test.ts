import { describe, it, expect } from 'vitest'
import { hashParameters } from '../demo-agent'

describe('hashParameters', () => {
  it('produces consistent SHA256 hash', () => {
    const hash1 = hashParameters({ user_id: '123' })
    const hash2 = hashParameters({ user_id: '123' })
    expect(hash1).toBe(hash2)
    expect(hash1).toMatch(/^[a-f0-9]{64}$/)
  })

  it('produces different hash for different params', () => {
    const hash1 = hashParameters({ user_id: '123' })
    const hash2 = hashParameters({ user_id: '456' })
    expect(hash1).not.toBe(hash2)
  })

  it('handles empty params', () => {
    const hash = hashParameters({})
    expect(hash).toMatch(/^[a-f0-9]{64}$/)
  })
})
