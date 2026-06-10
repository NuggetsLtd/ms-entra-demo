# MS Entra × Nuggets — Agent Governance Demo

A Next.js demo showing **Microsoft Entra ID** (Azure AD) authentication combined with a
**Nuggets agent-governance** flow: an authenticated user delegates authority to an AI agent,
and the agent's actions are governed and proven against a policy at runtime.

> Extracted from the `NuggetsLtd/nuggets` monorepo into its own repo. Self-contained — no
> internal `@nuggetslife/*` dependencies.

## What it demonstrates

- **Entra sign-in** — OIDC login via `@azure/msal-node`, ID-token verification, signed session.
- **Nuggets authority** — resolves the user/agent identity and a delegation from a Nuggets
  Authority service.
- **Governed agent runtime** — an agent executes actions through a policy-checked runtime
  (`src/lib/governed-runtime.ts`, `src/lib/agent-os.ts`); decisions and cryptographic proofs
  are surfaced in the UI (decision panel + proof viewer).

## Prerequisites

- Node.js ≥ 18 (developed on 24.x)
- A Microsoft Entra ID app registration (see [`docs/entra-setup.md`](docs/entra-setup.md))
- A running Nuggets Authority service (defaults to `http://localhost:3019`)

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values
```

Required env (`.env`):

| Var | Purpose |
|-----|---------|
| `AZURE_TENANT_ID` / `AZURE_CLIENT_ID` / `AZURE_CLIENT_SECRET` | Entra app registration |
| `SESSION_SECRET` | ≥32 chars, signs the session JWT |
| `NUGGETS_AUTHORITY_URL` | Nuggets Authority endpoint (default `http://localhost:3019`) |
| `DEMO_AGENT_DID` / `DEMO_AGENT_JWK` / `DEMO_DELEGATION_ID` / `DEMO_CONTROLLER_DID` | Demo agent identity + delegation |

The Entra redirect URI must be `http://localhost:3030/api/auth/callback` — see
[`docs/entra-setup.md`](docs/entra-setup.md) for the full app-registration walkthrough.

## Run

```bash
npm run dev      # http://localhost:3030
npm run build    # production build
npm start        # serve the production build on :3030
npm run test:ci  # vitest (run once)
```

## Demo helpers

```bash
npx tsx scripts/seed-demo.ts    # seed demo data
npx tsx scripts/reset-demo.ts   # reset to a clean state
```

## Docs

- [`docs/entra-setup.md`](docs/entra-setup.md) — Entra app registration step-by-step
- [`docs/runbook.md`](docs/runbook.md) — running the demo
- [`docs/demo-recording-script.md`](docs/demo-recording-script.md) — presenter script
- [`docs/architecture-leave-behind.md`](docs/architecture-leave-behind.md) — architecture overview
