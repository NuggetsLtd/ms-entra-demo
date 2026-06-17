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

// When an action that should ALLOW comes back DENY, the cause is almost always
// a delegation that doesn't match what the demo sends. Map the reason code to a
// concrete fix so the operator doesn't have to guess.
function diagnoseUnexpectedDeny(result: GovernedResult, tool?: string): string {
  const t = tool ? `"${tool}"` : 'this capability'

  if (result.denied_by === 'toolkit-policy') {
    return `${t} was blocked by the local policy sandbox (src/lib/policies/demo-policy.yaml) — it must be listed under "allowed" and not "denied".`
  }

  const reason = result.nuggets_decision?.reason_code
  switch (reason) {
    case 'TOOL_NOT_IN_SCOPE':
    case 'ALLOWED_CAPABILITIES_INVALID':
      return `The agent's delegation doesn't grant ${t}. In the Nuggets portal, add ${t} to the delegation's Allowed Capabilities.`
    case 'TARGET_REQUIRED':
    case 'TARGET_NOT_IN_SCOPE':
    case 'ALLOWED_TARGETS_INVALID':
      return `The delegation has a non-empty Allowed Targets list, but the demo sends no target. Set the delegation's Allowed Targets to empty.`
    case 'DELEGATION_NOT_FOUND':
    case 'DELEGATION_RESOLUTION_FAILED':
      return `Delegation not found — check DEMO_DELEGATION_ID points at an active delegation.`
    case 'DELEGATION_AGENT_MISMATCH':
      return `This delegation belongs to a different agent — check DEMO_AGENT_DID matches the delegation's remote agent.`
    case 'DELEGATION_EXPIRED':
    case 'EXPIRY_DATE_INVALID':
      return `The delegation has expired — create a new one (or clear its expiry).`
    case 'DELEGATION_REVOKED':
      return `The delegation was revoked — create a new one.`
    default:
      if (reason?.startsWith('CAP_EXCEEDED')) {
        return `The delegation's invocation cap is exhausted — raise the cap or create a new delegation.`
      }
      return `Check the agent's delegation grants ${t} and leaves Allowed Targets empty.`
  }
}

const hintBox: React.CSSProperties = {
  marginTop: '1rem',
  padding: '0.75rem 0.9rem',
  borderRadius: 6,
  background: '#fffbeb',
  border: '1px solid #fde68a',
  fontSize: '0.82rem',
  color: '#92400e',
}

export function DecisionPanel({
  result,
  expected,
  tool,
}: {
  result: DisplayResult | null
  expected?: 'ALLOW' | 'DENY' | null
  tool?: string
}) {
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

      {expected === 'ALLOW' && result.outcome === 'DENY' && (
        <div style={hintBox}>
          <strong>Expected ALLOW, got DENY.</strong> {diagnoseUnexpectedDeny(result, tool)}
        </div>
      )}
    </div>
  )
}
