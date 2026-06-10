import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { executeGovernedAction } from '@/lib/governed-runtime'
import { signAgentProof, hashParameters } from '@/lib/demo-agent'

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { tool, parameters, intent } = body as {
    tool?: string
    parameters?: Record<string, unknown>
    intent?: string
  }

  if (!tool) {
    return NextResponse.json({ error: 'tool is required' }, { status: 400 })
  }

  const agentId = process.env.DEMO_AGENT_DID!
  const controllerId = process.env.DEMO_CONTROLLER_DID!
  const delegationId = process.env.DEMO_DELEGATION_ID!

  try {
    const parametersHash = hashParameters(parameters ?? {})
    const agentProof = await signAgentProof({
      agent_id: agentId,
      tool,
      parameters_hash: parametersHash,
      timestamp: new Date().toISOString(),
    })

    const result = await executeGovernedAction({
      tool,
      agent_id: agentId,
      controller_id: controllerId,
      delegation_id: delegationId,
      agent_proof: agentProof,
      parameters_hash: parametersHash,
      intent,
    })

    return NextResponse.json({
      ...result,
      entra_user: session.entra,
      agent_id: agentId,
    })
  } catch (err) {
    console.error('Agent execute error:', err)
    return NextResponse.json({ error: 'Agent execution failed' }, { status: 500 })
  }
}
