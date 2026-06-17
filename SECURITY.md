# Security Policy

## Reporting a vulnerability

If you believe you have found a security vulnerability in this demo, please report it privately.

**Email:** security@nuggets.life

Please include:

- A description of the issue and its impact
- Steps to reproduce, ideally with a minimal proof of concept
- The affected component and commit
- Any suggested mitigation

Do not open public GitHub issues for security reports.

## What to expect

- We will acknowledge your report within 3 business days.
- We will keep you informed of progress while we investigate.
- Once a fix is available, we will coordinate disclosure timing with you.

## Scope

This repository is a **demonstration application**. It is intended to show how Microsoft Entra ID
identity, an operational policy layer, and Nuggets delegated authority fit together — it is not a
production deployment.

In scope:

- Vulnerabilities in this demo's own code (`src/`, `scripts/`).
- The demo's interaction with the Nuggets Authority backend.

Out of scope:

- Vulnerabilities in third-party dependencies — please report those upstream. We track advisories
  via Dependabot and update on release.
- Issues that require committing real secrets to a local `.env` (never commit secrets — `.env` is
  git-ignored).
- Self-XSS, missing security headers, or other non-exploitable findings in a localhost demo.

Vulnerabilities in the Nuggets platform itself, or in the `langchain-nuggets` Authority middleware,
should be reported against their respective repositories.
