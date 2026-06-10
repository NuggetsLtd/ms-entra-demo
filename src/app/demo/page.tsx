import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { DemoClient } from './client'

export default async function DemoPage() {
  const session = await getSession()
  if (!session) redirect('/')

  return (
    <DemoClient
      entra={session.entra}
      agentId={process.env.DEMO_AGENT_DID || 'not-configured'}
    />
  )
}
