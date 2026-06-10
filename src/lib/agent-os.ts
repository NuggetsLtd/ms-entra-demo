import { readFileSync } from 'fs'
import { join } from 'path'
import yaml from 'yaml'

export type PolicyDecision = {
  decision: 'PASS' | 'DENY'
  reason?: string
  layer: 'toolkit-policy'
  constraints_checked: string[]
  latency_ms: number
}

type PolicyConfig = {
  capabilities: { allowed: string[]; denied: string[] }
  rate_limits: { default: { max_per_minute: number; window_seconds: number } }
  risk_thresholds: { max_risk_score: number }
}

// In-memory rate tracking (demo only)
const rateCounts = new Map<string, { count: number; window_start: number }>()

let policyConfig: PolicyConfig | null = null

function loadPolicy(): PolicyConfig {
  if (policyConfig) return policyConfig
  const raw = readFileSync(join(process.cwd(), 'src/lib/policies/demo-policy.yaml'), 'utf8')
  policyConfig = yaml.parse(raw) as PolicyConfig
  return policyConfig
}

// For testing: inject policy config directly
export function setPolicyConfig(config: PolicyConfig) {
  policyConfig = config
}

export function evaluatePolicy(input: {
  tool: string
  agent_id: string
  context: Record<string, unknown>
}): PolicyDecision {
  const start = performance.now()
  const policy = loadPolicy()
  const constraintsChecked: string[] = []

  // Check capability sandbox
  constraintsChecked.push('capability_sandbox')
  if (policy.capabilities.denied.includes(input.tool)) {
    return {
      decision: 'DENY',
      reason: `${input.tool} not in capability sandbox (explicitly denied)`,
      layer: 'toolkit-policy',
      constraints_checked: constraintsChecked,
      latency_ms: performance.now() - start
    }
  }
  if (!policy.capabilities.allowed.includes(input.tool)) {
    return {
      decision: 'DENY',
      reason: `${input.tool} not in capability sandbox (not in allowed list)`,
      layer: 'toolkit-policy',
      constraints_checked: constraintsChecked,
      latency_ms: performance.now() - start
    }
  }

  // Check rate limit
  constraintsChecked.push('rate_limit')
  const now = Date.now() / 1000
  const key = `${input.agent_id}:${input.tool}`
  const rateEntry = rateCounts.get(key)
  const windowSec = policy.rate_limits.default.window_seconds

  if (rateEntry && (now - rateEntry.window_start) < windowSec) {
    if (rateEntry.count >= policy.rate_limits.default.max_per_minute) {
      return {
        decision: 'DENY',
        reason: `rate limit exceeded (${rateEntry.count}/${policy.rate_limits.default.max_per_minute} per ${windowSec}s)`,
        layer: 'toolkit-policy',
        constraints_checked: constraintsChecked,
        latency_ms: performance.now() - start
      }
    }
    rateEntry.count++
  } else {
    rateCounts.set(key, { count: 1, window_start: now })
  }

  return {
    decision: 'PASS',
    layer: 'toolkit-policy',
    constraints_checked: constraintsChecked,
    latency_ms: performance.now() - start
  }
}

// For testing: reset rate counters
export function resetRateLimits() {
  rateCounts.clear()
}
