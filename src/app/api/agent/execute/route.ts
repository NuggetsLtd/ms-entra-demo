import crypto from 'node:crypto'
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
    // One nonce per request, bound into both the agent_proof and the action
    // so the backend can verify the proof belongs to this exact call.
    const nonce = crypto.randomUUID()
    const parametersHash = hashParameters(parameters ?? {})
    const agentProof = await signAgentProof({ agent_id: agentId, nonce })

    const result = await executeGovernedAction({
      tool,
      agent_id: agentId,
      controller_id: controllerId,
      delegation_id: delegationId,
      agent_proof: agentProof,
      parameters_hash: parametersHash,
      nonce,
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
