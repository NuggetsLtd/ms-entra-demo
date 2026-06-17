'use client'

import { useState } from 'react'
import type { EntraUserContext } from '@/lib/entra'
import type { GovernedResult } from '@/lib/governed-runtime'
import { IdentityPanel } from '@/components/identity-panel'
import { ActionButtons } from '@/components/action-buttons'
import { DecisionPanel } from '@/components/decision-panel'
import { ProofViewer } from '@/components/proof-viewer'

type ApiResult = GovernedResult & { entra_user: EntraUserContext; agent_id: string }
type ErrorResult = { error: true; explanation: string; entra_user: EntraUserContext; agent_id: string }
type DisplayResult = ApiResult | ErrorResult

export function DemoClient({ entra, agentId }: { entra: EntraUserContext; agentId: string }) {
  const [result, setResult] = useState<DisplayResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [context, setContext] = useState<{ tool: string; expected: 'ALLOW' | 'DENY' } | null>(null)

  async function handleExecute(tool: string, intent: string, expectedDecision: 'ALLOW' | 'DENY') {
    setLoading(true)
    setResult(null)
    setContext({ tool, expected: expectedDecision })
    try {
      const res = await fetch('/api/agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool, intent, parameters: {} }),
      })
      const data = await res.json()
      if (!res.ok) {
        setResult({
          error: true,
          explanation: data.error ?? `Request failed (${res.status})`,
          entra_user: entra,
          agent_id: agentId,
        })
        return
      }
      setResult(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
          Agent Governance Demo
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>
          Three-layer decision flow: Entra identity, MS Agent Governance Toolkit, Nuggets authority
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <IdentityPanel entra={entra} agentId={agentId} />
        <ActionButtons loading={loading} onExecute={handleExecute} />
        <DecisionPanel result={result} expected={context?.expected} tool={context?.tool} />
        <ProofViewer nuggets={result && 'nuggets_decision' in result ? result.nuggets_decision ?? null : null} />
      </div>

      <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
        <a
          href="/api/auth/logout"
          style={{ fontSize: '0.85rem', color: '#6b7280', textDecoration: 'underline' }}
        >
          Sign out
        </a>
      </div>
    </div>
  )
}
