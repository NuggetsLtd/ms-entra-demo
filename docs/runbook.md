# Entra + Nuggets Agent Governance Demo Runbook

Complete execution guide. No oral handover required.

## Prerequisites

- Node 20+
- Azure subscription with Entra ID (Azure AD)
- oauth-accounts running locally on port 3019
- MySQL database running
- An organisation account set up in oauth-accounts
- Nuggets authority service running (oauth-accounts provides the `/api/authority/evaluate` endpoint)

## Environment Setup

### 1. Entra App Registration

Follow `docs/entra-setup.md` to register an application in your Azure Entra tenant. You will need the client ID, tenant ID, and client secret.

### 2. Seed Demo Data

Run the seed script to create the demo agent DID, controller DID, delegation, and agent signing key:

```bash
npx tsx scripts/seed-demo.ts
```

This will output the values needed for `.env`.

#### Delegation settings (must match what the demo sends)

The demo's three buttons send the tools `read_data_record`, `write_data_record`,
and `delete_data_records` with **no target**. For the scenarios to play out as
designed, create the delegation (Nuggets portal → **AI → Delegations**) like this:

| Setting | Value | Why |
|---------|-------|-----|
| **Remote Agent** | the demo agent's DID (`DEMO_AGENT_DID`) | the agent that signs the proofs |
| **Allowed Capabilities** | `read_data_record` (± `query_data_status`, `validate_data_entry`) | makes **Read Data Record → ALLOW** |
| — exclude | `write_data_record` | makes **Write Data Record → DENY (Nuggets)** |
| **Allowed Targets** | **empty** | the demo sends no target; a non-empty list forces `TARGET_REQUIRED` denials on every action |
| **Invocation cap** | e.g. 1000 | demo headroom |

`delete_data_records` is denied by the local policy sandbox
(`src/lib/policies/demo-policy.yaml`), so it never reaches Nuggets — that's the
**Delete Data Records → DENY (Toolkit)** scenario.

> If an action you expect to ALLOW comes back DENY, the demo page shows a hint
> with the specific delegation setting to fix (it reads the Nuggets `reason_code`).

### 3. Configure `.env`

Copy `.env.example` to `.env` in the repo root and fill in:

```bash
# Entra OIDC (from Azure app registration)
AZURE_CLIENT_ID=<application (client) ID from Entra>
AZURE_TENANT_ID=<directory (tenant) ID from Entra>
AZURE_CLIENT_SECRET=<client secret value from Entra>

# Session signing (min 32 chars)
SESSION_SECRET=<random string, min 32 characters>

# Nuggets authority service (production default; use http://localhost:3019 for a local backend)
NUGGETS_AUTHORITY_URL=https://accounts.nuggets.life

# Nuggets OIDC issuer — mints the agent's authority access token (Bearer)
NUGGETS_OIDC_ISSUER_URL=https://auth.nuggets.life

# Demo agent identity (from seed script output)
DEMO_AGENT_DID=<did:nuggets:agent:... from seed>
DEMO_CONTROLLER_DID=<did:nuggets:controller:... from seed>
DEMO_DELEGATION_ID=<delegation UUID from seed>
DEMO_AGENT_JWK=<RS256 private key JWK JSON string from seed>
```

| Variable | Description |
|----------|-------------|
| `AZURE_CLIENT_ID` | Entra app registration client ID |
| `AZURE_TENANT_ID` | Entra directory tenant ID |
| `AZURE_CLIENT_SECRET` | Entra client secret (not the secret ID) |
| `SESSION_SECRET` | Random string (min 32 chars) used to sign session JWTs |
| `NUGGETS_AUTHORITY_URL` | Base URL of the Nuggets authority evaluation endpoint |
| `NUGGETS_OIDC_ISSUER_URL` | Nuggets OIDC issuer that mints the agent's authority access token (Bearer) |
| `DEMO_AGENT_DID` | DID of the demo AI agent — must be the delegation's **remote agent** |
| `DEMO_CONTROLLER_DID` | DID of the controller (organisation/user) who delegated authority |
| `DEMO_DELEGATION_ID` | ID of the delegation credential binding agent to controller |
| `DEMO_AGENT_JWK` | RS256 private key for the agent (signs both the access-token assertion and agent proofs) |

### 4. Start the App

```bash
npm run dev
```

App runs on http://localhost:3030.

## Demo Script

### OPENING (30 seconds)

> "This demo shows three layers of AI agent governance working together.
> Microsoft Entra authenticates the user.
> Microsoft's Agent Governance Toolkit enforces operational policy.
> Nuggets proves delegated authority with cryptographic evidence."

### STEP 1: Login (30 seconds)

1. Open http://localhost:3030
2. Click **"Sign in with Microsoft Entra"**
3. Complete Microsoft login (MFA if configured)
4. You land on the demo dashboard with your identity shown

> "Entra has verified who I am. That's the identity layer."

Point out the Identity Panel showing the Entra user context (name, tenant, object ID) and the agent DID.

### STEP 2: Successful Action (1 minute)

1. Click **"Read Data Record"**
2. Wait for the decision panel to populate

Point out the three layers in the decision panel:

> "Toolkit policy: **PASS** - this tool is in the capability sandbox."
>
> "Nuggets authority: **ALLOW** - the delegation scope includes this capability."
>
> "A cryptographic proof was generated - this is independently verifiable."

Open the Proof Viewer to show the proof ID and signature.

### STEP 3: Nuggets Denial (1 minute)

1. Click **"Write Data Record"**
2. Wait for the decision panel

Point out:

> "Toolkit policy: **PASS** - the toolkit allows this tool operationally."
>
> "Nuggets authority: **DENY** - the delegation does NOT include this capability."
>
> "This is the gap: the toolkit can't know about delegation scope. Nuggets can."

### STEP 4: Toolkit Denial (30 seconds)

1. Click **"Delete Data Records"**
2. Wait for the decision panel

Point out:

> "Toolkit policy: **DENY** - this tool is explicitly blocked in the capability sandbox."
>
> "Nuggets was never consulted - the operational layer caught it first."

### CLOSING (30 seconds)

> "Three layers, three different types of trust:
> - Entra proves identity
> - The toolkit enforces operational boundaries
> - Nuggets proves authority, intent, and produces verifiable evidence
>
> No single layer can deliver all three."

## Reset Between Demos

- **Restart the app** to clear in-memory rate limit counters: `Ctrl+C` then `npm run dev`
- **Delegation caps**: the seed script configures 100 max invocations, unlikely to need reset during a demo session
- **Browser**: sign out via the "Sign out" link or clear cookies for a fresh login flow

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| "Not authenticated" on action click | Session expired (1 hour TTL) | Sign out and sign back in |
| Entra login redirects to error | Redirect URI mismatch | Verify `http://localhost:3030/api/auth/callback` is registered in Entra |
| "Authority evaluation failed: 500" | oauth-accounts not running | Start oauth-accounts on port 3019 |
| "Authority evaluation failed: 404" | Missing delegation | Re-run `scripts/seed-demo.ts` |
| All three actions return DENY | Rate limit hit (10/min) | Restart the app to clear counters |
| `DEMO_AGENT_JWK` parse error | Malformed JSON in env | Ensure the JWK is a single-line JSON string (no newlines) |
| Next.js build errors | Missing env vars | Check all `.env` values are set |
| "MSAL" auth errors | Tenant/client mismatch | Verify `AZURE_TENANT_ID` and `AZURE_CLIENT_ID` match your Entra registration |
| Toolkit allows but Nuggets errors | Network issue to authority | Check `NUGGETS_AUTHORITY_URL` is reachable |

## Architecture Quick Reference

```
Browser
  |
  v
[Next.js App - port 3030]
  |
  +-- /api/auth/*          --> Microsoft Entra OIDC (MSAL)
  |
  +-- /api/agent/execute   --> Governed Runtime
        |
        +-- Layer 1: Agent OS policy engine (in-process, YAML config)
        |
        +-- Layer 2: Nuggets authority evaluation (HTTP to oauth-accounts)
        |
        +-- Response: decision + proof
```
