#!/usr/bin/env tsx
// Run: npx tsx scripts/reset-demo.ts

console.log(`=== Entra Demo Reset ===

1. RATE LIMITS (in-memory)
   Restart the entra-demo app: ctrl+c then yarn dev

2. DELEGATION CAPS
   If invocation cap is exhausted:
   - Go to the accounts portal > AI > Delegations
   - Revoke the current delegation
   - Create a new one with the same settings
   - Update DEMO_DELEGATION_ID in .env.local

3. ENTRA SESSION
   Sign out and sign back in, or clear browser cookies

4. QUICK RESET (for between demo sessions)
   Just restart the app - rate limits reset automatically
   Delegation caps rarely need resetting (100 invocations)
`)
