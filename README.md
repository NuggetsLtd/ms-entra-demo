<p align="center">
  <a href="https://nuggets.life"><img src="./docs/assets/nuggets-logo.svg" alt="Nuggets" height="104"></a>
</p>

# MS Entra × Nuggets — Agent Governance Demo

[![CI](https://github.com/NuggetsLtd/ms-entra-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/NuggetsLtd/ms-entra-demo/actions/workflows/ci.yml)
[![CodeQL](https://github.com/NuggetsLtd/ms-entra-demo/actions/workflows/codeql.yml/badge.svg)](https://github.com/NuggetsLtd/ms-entra-demo/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

A self-contained Next.js demo that governs an AI agent's actions across **three layers of trust**:
**Microsoft Entra ID** for identity, an **operational policy** layer (a Microsoft Agent Governance
Toolkit–style capability sandbox), and **Nuggets** for delegated authority with cryptographic proof.

An authenticated user delegates scoped authority to an agent. When the agent tries to act, each
action is checked — first against operational policy, then against the Nuggets delegation — and the
decision is backed by a signed, independently verifiable proof. Actions outside the delegation never
run: the runtime **fails closed**.

> Extracted from the `NuggetsLtd/nuggets` monorepo into its own repo. No internal `@nuggetslife/*`
> dependencies — `npm install` and go.

## What it demonstrates

Three checks run on every agent action, each catching what the others can't:

1. **Entra sign-in (identity)** — OIDC login via `@azure/msal-node`, ID-token claims extracted into
   a signed session. Proves *who* is driving the agent.
2. **Operational policy (capability sandbox)** — an in-process YAML policy (`src/lib/policies/`,
   evaluated by `src/lib/agent-os.ts`) that checks whether a tool is in the allowed set and within
   rate limits. Catches *operational* violations (e.g. a destructive `delete_data_records` is never
   even forwarded).
3. **Nuggets delegated authority (proof)** — a server-side call to the Nuggets Authority
   (`src/lib/nuggets-authority.ts`) that verifies a scoped, non-expired, non-revoked delegation and
   returns an `ALLOW`/`DENY` plus a **signed proof**. Catches *authority* violations — an action the
   toolkit allows operationally but that the agent was never delegated (e.g. `write_data_record`).

The UI surfaces both decisions and the cryptographic proof (decision panel + proof viewer), and the
proof can be verified by any third party against the Nuggets public JWKS — no callback to Nuggets
required. See [`docs/demo-recording-script.md`](docs/demo-recording-script.md) for the full
ALLOW / authority-DENY / policy-DENY walkthrough.

## Why Nuggets adds the missing layer

Enterprise identity (SSO) proves *who* an agent is. Operational policy and guardrail layers
constrain *what* it may do and emit logs. Neither answers the question that matters for accountable
agent actions: **who authorised this agent to take this specific action — and can anyone prove it
afterwards?**

| Question | Identity / SSO (Entra) | Policy / sandbox | Nuggets Authority |
|----------|:-:|:-:|:-:|
| Who is the user / agent? | ✅ | — | ✅ |
| What may the agent access? | — | ✅ | ✅ |
| **Who authorised this action?** | — | — | ✅ |
| **Was it within the delegated scope?** | — | — | ✅ |
| Evidence it produces | — | internal logs | cryptographic proof |
| Independently verifiable? | — | — | ✅ |
| Reveals only hashes, not raw data? | — | — | ✅ |

- **Pre-execution enforcement, not after-the-fact logging.** Every action is checked against a
  scoped delegation *before* it runs. Unauthorised actions never execute — the runtime fails closed.
- **Cryptographic accountability.** Each decision is a signed, independently verifiable proof
  artifact — who acted, what they did, when, and under whose authority.
- **Authority you can scope and revoke.** Delegations are bound by capability, target, invocation
  cap, and expiry — issued and revoked in the Nuggets portal, enforced live by the backend.
- **Verified identity, not just a login.** Organisations in the Nuggets portal go through KYC/KYB
  checks — verified identity backed by real-world checks, not only an authentication credential.
- **Integrates with your existing SSO** rather than forcing a rip-and-replace — here, Microsoft
  Entra sits in front and Nuggets adds the authority layer on top.

Built on [Nuggets](https://nuggets.life), the universal trust infrastructure for autonomous AI.
The same Authority enforcement is available as drop-in middleware for LangChain / LangGraph —
see [`NuggetsLtd/langchain-nuggets`](https://github.com/NuggetsLtd/langchain-nuggets).

## Prerequisites

- Node.js ≥ 20.9 (required by `next@16.2`)
- A Microsoft Entra ID app registration — see [`docs/entra-setup.md`](docs/entra-setup.md)
- Access to a Nuggets Authority endpoint (production default `https://accounts.nuggets.life`)

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values — never commit .env
```

Required env (`.env`):

| Var | Purpose |
|-----|---------|
| `AZURE_TENANT_ID` / `AZURE_CLIENT_ID` / `AZURE_CLIENT_SECRET` | Entra app registration |
| `SESSION_SECRET` | ≥32 chars, signs the session JWT |
| `NUGGETS_AUTHORITY_URL` | Nuggets Authority endpoint (e.g. `https://accounts.nuggets.life`) |
| `NUGGETS_OIDC_ISSUER_URL` | Nuggets OIDC issuer (e.g. `https://auth.nuggets.life`) — mints the agent's authority access token |
| `DEMO_AGENT_DID` / `DEMO_AGENT_JWK` / `DEMO_DELEGATION_ID` / `DEMO_CONTROLLER_DID` | Demo agent identity + delegation |

The agent authenticates to the Authority with **two** credentials per call: an OIDC
client-credentials **access token** (fetched from `NUGGETS_OIDC_ISSUER_URL` using the agent's
key, scope `authority.evaluate`) sent as a `Bearer` token, plus a per-request **`agent_proof`**
JWS signed by the same key. `DEMO_AGENT_DID` must be the delegation's **remote agent** DID — the
agent the delegation was issued to — and `DEMO_AGENT_JWK` its private key. `DEMO_CONTROLLER_DID`
is the controller (the delegating organisation/user).

The Entra redirect URI must be `http://localhost:3030/api/auth/callback` — see
[`docs/entra-setup.md`](docs/entra-setup.md) for the full app-registration walkthrough.

## Run

```bash
npm run dev        # http://localhost:3030
npm run build      # production build
npm start          # serve the production build on :3030
npm run typecheck  # tsc --noEmit
npm run test:ci    # vitest (run once)
```

## Demo helpers

```bash
npx tsx scripts/seed-demo.ts    # seed demo data
npx tsx scripts/reset-demo.ts   # reset to a clean state
```

## Docs

- [`docs/entra-setup.md`](docs/entra-setup.md) — Entra app registration, step by step
- [`docs/runbook.md`](docs/runbook.md) — running the demo end to end
- [`docs/demo-recording-script.md`](docs/demo-recording-script.md) — presenter script (ALLOW + DENY)
- [`docs/architecture-leave-behind.md`](docs/architecture-leave-behind.md) — architecture overview

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup and
conventions, and [SECURITY.md](SECURITY.md) to report a vulnerability (please don't open public
issues for security).

## About Nuggets

Nuggets is the universal trust infrastructure for autonomous AI. Nuggets governs at the point of
execution. Learn more at [nuggets.life](https://nuggets.life).

## License

[MIT](./LICENSE)
