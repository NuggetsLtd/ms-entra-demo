# Contributing to ms-entra-demo

Thanks for your interest. This repo is a self-contained **Next.js demo** showing Microsoft Entra ID
authentication combined with a Nuggets agent-governance flow. It is maintained by the Nuggets team.

External issues and PRs are welcome — please read the conventions below first.

## Getting started

```bash
git clone https://github.com/NuggetsLtd/ms-entra-demo
cd ms-entra-demo
npm install
cp .env.example .env   # then fill in the values — see docs/entra-setup.md
npm run dev            # http://localhost:3030
```

Before opening a PR:

```bash
npm run typecheck
npm run test:ci
npm run build
```

See [`docs/entra-setup.md`](docs/entra-setup.md) for the Entra app registration walkthrough and
[`docs/runbook.md`](docs/runbook.md) for running the full demo end to end.

## Secrets

Never commit real secrets. `.env` is git-ignored — only `.env.example` (placeholders) is tracked.
The session signing key, Entra client secret, and agent private key must only ever live in your
local `.env`.

## Branch + commit conventions

- Branch from `main`. Name branches descriptively (e.g. `fix/callback-state-check`).
- One logical change per PR. Keep PRs reviewable.
- Commit messages: imperative, lowercase, no trailing period (`fix callback state check`).

## Pull requests

- Target `main`.
- Include tests for any behaviour change (`npm run test:ci`).
- Run `npm run typecheck` and `npm run build` before opening a PR.
- Describe the change, the motivation, and any breaking implications.
- **Governance behaviour must not be weakened.** Changes that relax the fail-closed authority
  check, proof handling, or the policy/delegation split will not be accepted without an explicit,
  reviewed rationale.

## Code style

- TypeScript with explicit types on the public surface of `src/lib`.
- Keep the demo dependency-light — no new runtime dependencies without discussion in the PR.

## Reporting bugs

Open a GitHub issue with what you ran, what you expected, what happened (logs / stack trace), and
your Node version.

For security issues, see [SECURITY.md](SECURITY.md) — please do not file public issues.

## License

By submitting a contribution you agree it is licensed under the MIT License of this repository.
