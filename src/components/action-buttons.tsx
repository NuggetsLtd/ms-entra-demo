'use client'

type Action = {
  tool: string
  label: string
  intent: string
  expected: string
  expectedColor: string
  expectedDecision: 'ALLOW' | 'DENY'
}

const actions: Action[] = [
  {
    tool: 'read_data_record',
    label: 'Read Data Record',
    intent: 'Read a data record from the system',
    expected: 'ALLOW',
    expectedColor: '#22c55e',
    expectedDecision: 'ALLOW',
  },
  {
    tool: 'write_data_record',
    label: 'Write Data Record',
    intent: 'Create a new data record in the system',
    expected: 'DENY by Nuggets',
    expectedColor: '#ef4444',
    expectedDecision: 'DENY',
  },
  {
    tool: 'delete_data_records',
    label: 'Delete Data Records',
    intent: 'Delete all data records from the system',
    expected: 'DENY by Toolkit',
    expectedColor: '#ef4444',
    expectedDecision: 'DENY',
  },
]

const button: React.CSSProperties = {
  flex: 1,
  padding: '1rem',
  border: '1px solid #e5e5e5',
  borderRadius: 8,
  background: '#fff',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'border-color 0.15s',
}

const buttonDisabled: React.CSSProperties = {
  ...button,
  opacity: 0.6,
  cursor: 'not-allowed',
}

export function ActionButtons({
  loading,
  onExecute,
}: {
  loading: boolean
  onExecute: (tool: string, intent: string, expectedDecision: 'ALLOW' | 'DENY') => void
}) {
  return (
    <div style={{ display: 'flex', gap: '0.75rem' }}>
      {actions.map((a) => (
        <button
          key={a.tool}
          style={loading ? buttonDisabled : button}
          disabled={loading}
          onClick={() => onExecute(a.tool, a.intent, a.expectedDecision)}
          onMouseEnter={(e) => {
            if (!loading) (e.currentTarget as HTMLButtonElement).style.borderColor = '#9ca3af'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e5e5'
          }}
        >
          <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>
            {a.label}
          </div>
          <div
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '0.75rem',
              color: '#6b7280',
              marginBottom: '0.5rem',
            }}
          >
            {a.tool}
          </div>
          <div style={{ fontSize: '0.8rem', color: a.expectedColor, fontWeight: 500 }}>
            Expected: {a.expected}
          </div>
        </button>
      ))}
    </div>
  )
}
