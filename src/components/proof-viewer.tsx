'use client'

import type { AuthorityResponse } from '@/lib/nuggets-authority'

const card: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e5e5',
  borderRadius: 8,
  padding: '1.25rem',
}

const heading: React.CSSProperties = {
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
  wordBreak: 'break-all',
}

function truncateJws(jws: string, maxLen = 64): string {
  if (jws.length <= maxLen) return jws
  return jws.slice(0, maxLen) + '...'
}

const bindings = [
  'Agent identity (DID)',
  'Delegation authority',
  'Action context (tool + parameters)',
  'Stated intent',
  'Evaluated constraints',
  'Final decision',
]

export function ProofViewer({ nuggets }: { nuggets: AuthorityResponse | null }) {
  if (!nuggets || nuggets.decision !== 'ALLOW') return null

  return (
    <div style={card}>
      <div style={heading}>Cryptographic Proof</div>

      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Proof ID</div>
        <div style={mono}>{nuggets.proof_id}</div>
      </div>

      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Signed Proof (JWS)</div>
        <div
          style={{
            ...mono,
            fontSize: '0.75rem',
            background: '#f3f4f6',
            padding: '0.5rem',
            borderRadius: 4,
            color: '#4b5563',
          }}
        >
          {truncateJws(nuggets.signature)}
        </div>
      </div>

      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.35rem' }}>
          This proof binds:
        </div>
        <ul style={{ listStyle: 'disc', paddingLeft: '1.25rem' }}>
          {bindings.map((b) => (
            <li key={b} style={{ fontSize: '0.8rem', color: '#374151', marginBottom: '0.15rem' }}>
              {b}
            </li>
          ))}
        </ul>
      </div>

      <div
        style={{
          fontSize: '0.8rem',
          fontStyle: 'italic',
          color: '#6b7280',
          borderTop: '1px solid #e5e5e5',
          paddingTop: '0.75rem',
        }}
      >
        Toolkit logs reconstruct. Nuggets proofs verify.
      </div>
    </div>
  )
}
