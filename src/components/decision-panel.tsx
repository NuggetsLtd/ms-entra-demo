'use client'

import type { GovernedResult } from '@/lib/governed-runtime'

const card: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e5e5',
  borderRadius: 8,
  padding: '1.25rem',
}

const sectionHeading: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#6b7280',
  marginBottom: '0.5rem',
}

const mono: React.CSSProperties = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.8rem',
}

function OutcomeBadge({ outcome }: { outcome: 'ALLOW' | 'DENY' }) {
  const isAllow = outcome === 'ALLOW'
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        borderRadius: 999,
        fontWeight: 700,
        fontSize: '0.85rem',
        background: isAllow ? '#f0fdf4' : '#fef2f2',
        color: isAllow ? '#22c55e' : '#ef4444',
        border: `1px solid ${isAllow ? '#bbf7d0' : '#fecaca'}`,
      }}
    >
      {outcome}
    </span>
  )
}

function LayerBadge({ decision, color }: { decision: string; color: string }) {
  const bg = color === 'green' ? '#f0fdf4' : color === 'red' ? '#fef2f2' : '#f9fafb'
  const fg = color === 'green' ? '#22c55e' : color === 'red' ? '#ef4444' : '#9ca3af'
  const border = color === 'green' ? '#bbf7d0' : color === 'red' ? '#fecaca' : '#e5e5e5'
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.15rem 0.5rem',
        borderRadius: 4,
        fontSize: '0.75rem',
        fontWeight: 600,
        background: bg,
        color: fg,
        border: `1px solid ${border}`,
      }}
    >
      {decision}
    </span>
  )
}

function ConstraintList({ items }: { items: string[] }) {
  return (
    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
      {items.map((c) => (
        <span
          key={c}
          style={{
            ...mono,
            fontSize: '0.7rem',
            padding: '0.1rem 0.4rem',
            borderRadius: 4,
            background: '#f3f4f6',
            color: '#4b5563',
          }}
        >
          {c}
        </span>
      ))}
    </div>
  )
}

type ErrorResult = { error: true; explanation: string }
type DisplayResult = GovernedResult | ErrorResult

function isError(r: DisplayResult): r is ErrorResult {
  return 'error' in r
}

export function DecisionPanel({ result }: { result: DisplayResult | null }) {
  if (!result) {
    return (
      <div style={{ ...card, textAlign: 'center', color: '#9ca3af', padding: '2.5rem' }}>
        Select an action above to see the governance decision flow
      </div>
    )
  }

  if (isError(result)) {
    return (
      <div style={card}>
        <OutcomeBadge outcome="DENY" />
        <div style={{ fontSize: '0.9rem', marginTop: '0.75rem', color: '#374151' }}>
          {result.explanation || 'Request failed'}
        </div>
      </div>
    )
  }

  const toolkitColor = result.toolkit_decision.decision === 'PASS' ? 'green' : 'red'
  const nuggetsColor = !result.nuggets_decision
    ? 'gray'
    : result.nuggets_decision.decision === 'ALLOW'
      ? 'green'
      : 'red'

  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <OutcomeBadge outcome={result.outcome} />
        <span style={{ ...mono, color: '#6b7280' }}>
          {result.total_latency_ms.toFixed(1)}ms
        </span>
      </div>

      <div style={{ fontSize: '0.9rem', marginBottom: '1.25rem', color: '#374151' }}>
        {result.explanation}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Layer 1: MS Agent Governance Toolkit */}
        <div
          style={{
            padding: '0.75rem',
            borderRadius: 6,
            border: '1px solid #e5e5e5',
            background: '#fafafa',
          }}
        >
          <div style={sectionHeading}>Layer 1: MS Agent Governance Toolkit</div>
          <LayerBadge decision={result.toolkit_decision.decision} color={toolkitColor} />
          {result.toolkit_decision.reason && (
            <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.35rem' }}>
              {result.toolkit_decision.reason}
            </div>
          )}
          <ConstraintList items={result.toolkit_decision.constraints_checked} />
          <div style={{ ...mono, fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.35rem' }}>
            {result.toolkit_decision.latency_ms.toFixed(1)}ms
          </div>
        </div>

        {/* Layer 2: Nuggets Authority */}
        <div
          style={{
            padding: '0.75rem',
            borderRadius: 6,
            border: '1px solid #e5e5e5',
            background: '#fafafa',
          }}
        >
          <div style={sectionHeading}>Layer 2: Nuggets Authority</div>
          {result.nuggets_decision ? (
            <>
              <LayerBadge decision={result.nuggets_decision.decision} color={nuggetsColor} />
              {result.nuggets_decision.reason_code && (
                <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.35rem' }}>
                  {result.nuggets_decision.reason_code}
                </div>
              )}
              <ConstraintList items={result.nuggets_decision.constraints_evaluated} />
            </>
          ) : (
            <LayerBadge decision="Not reached" color="gray" />
          )}
        </div>
      </div>
    </div>
  )
}
