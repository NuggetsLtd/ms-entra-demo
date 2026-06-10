'use client'

import type { EntraUserContext } from '@/lib/entra'

const card: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e5e5',
  borderRadius: 8,
  padding: '1.25rem',
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '1.5rem',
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

const label: React.CSSProperties = {
  fontSize: '0.8rem',
  color: '#6b7280',
  marginTop: '0.35rem',
}

const value: React.CSSProperties = {
  fontSize: '0.95rem',
  fontWeight: 500,
}

export function IdentityPanel({ entra, agentId }: { entra: EntraUserContext; agentId: string }) {
  return (
    <div style={card}>
      <div>
        <div style={heading}>Authenticated User</div>
        <div style={value}>{entra.display_name || entra.username || entra.user_id}</div>
        {entra.username && <div style={label}>{entra.username}</div>}
        <div style={{ ...mono, marginTop: '0.35rem', color: '#6b7280' }}>
          Tenant: {entra.tenant_id}
        </div>
      </div>
      <div>
        <div style={heading}>Acting Agent</div>
        <div style={mono}>{agentId}</div>
        <div style={{ ...label, marginTop: '0.5rem' }}>Provider: {entra.provider}</div>
      </div>
    </div>
  )
}
