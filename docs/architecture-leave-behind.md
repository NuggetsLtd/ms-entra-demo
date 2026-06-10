# Entra + Agent Governance Toolkit + Nuggets

## Complete AI Agent Governance

### The Problem

AI agents need to act on behalf of users and organisations. Current systems can authenticate agents and control what they access, but cannot prove:

- Who authorised the agent to act
- Under what scope and conditions
- That the action was legitimate and compliant
- Without exposing unnecessary data

### The Solution: Three Layers

**Layer 1: Microsoft Entra -- Identity**

- Authenticates users and agents
- Establishes who is requesting access
- Enterprise identity infrastructure you already use

**Layer 2: Agent Governance Toolkit -- Operational Policy**

- Enforces what agents can do at runtime
- Capability sandboxing, rate limiting, risk scoring
- Sub-millisecond policy evaluation
- Open source (MIT), framework-agnostic

**Layer 3: Nuggets -- Delegated Authority and Proof**

- Proves who authorised the agent and under what conditions
- Binds identity, authority, intent, and policy to each action
- Produces cryptographic proof that is independently verifiable
- Privacy-preserving: proves only what is needed (selective disclosure, ZKPs)

### What Each Layer Proves

| Question | Entra | Toolkit | Nuggets |
|----------|-------|---------|---------|
| Who is the user? | Yes | -- | -- |
| What can the agent access? | -- | Yes | -- |
| Who authorised the agent? | -- | -- | Yes |
| Was the action within scope? | -- | -- | Yes |
| Is there verifiable evidence? | -- | Logs | Cryptographic proof |
| Is privacy preserved? | -- | -- | Yes |

### Why All Three Layers Matter

**Entra alone**: knows who, but not whether the action was authorised.

**Toolkit alone**: knows what is operationally allowed, but not by whose authority.

**Nuggets alone**: knows the authority chain, but needs the identity and operational layers.

**Together**: complete, end-to-end trust for AI agent actions.

### How It Works

1. The user authenticates via Microsoft Entra (standard enterprise SSO)
2. The AI agent requests to perform an action
3. The Agent Governance Toolkit checks operational policy -- is this action allowed at all?
4. Nuggets checks delegated authority -- did a specific person authorise this agent for this action?
5. If both pass, Nuggets produces a cryptographic proof of the decision
6. The proof is independently verifiable by any party, without contacting Nuggets

### Regulatory Alignment

- **EU AI Act** (Articles 14, 17): traceability, accountability, human oversight
- **GDPR**: data subject consent, privacy-preserving verification
- **Financial services**: clear delegation chain, auditable decisions
- **SOX / audit requirements**: cryptographic evidence trail, non-repudiation

### Next Steps

1. **Technical deep-dive**: map this architecture to your specific use cases
2. **Integration proof of concept** with your Entra tenant
3. **Production deployment planning**
