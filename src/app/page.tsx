import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'

export default async function Home() {
  const session = await getSession()
  if (session) redirect('/demo')

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Entra + Nuggets Agent Governance</h1>
        <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>Three-layer AI agent security demo</p>
        <a
          href="/api/auth/login"
          style={{
            display: 'inline-block',
            marginTop: '1.5rem',
            padding: '0.75rem 1.5rem',
            backgroundColor: '#2563eb',
            color: 'white',
            borderRadius: '0.5rem',
            textDecoration: 'none',
          }}
        >
          Sign in with Microsoft Entra
        </a>
      </div>
    </div>
  )
}
