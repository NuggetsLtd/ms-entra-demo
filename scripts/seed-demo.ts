#!/usr/bin/env tsx
// Run: npx tsx scripts/seed-demo.ts

const AUTHORITY_URL = process.env.NUGGETS_AUTHORITY_URL || 'http://localhost:3019'
const ACCOUNT_ID = process.env.DEMO_ACCOUNT_ID

console.log('=== Entra Demo Setup ===\n')

if (!ACCOUNT_ID) {
  console.log('Set DEMO_ACCOUNT_ID to your oauth-accounts account ID first.')
  console.log('Find it by logging into the accounts portal and checking the URL.\n')
}

const portalUrl = ACCOUNT_ID ? `${AUTHORITY_URL}/${ACCOUNT_ID}` : `${AUTHORITY_URL}/<your-account-id>`

console.log(`1. CREATE AGENT
   Go to: ${portalUrl}/ai/agents
   Click "Create Agent"
   Name: "Entra Demo Agent"
   Download the JWK private key file

   Save to .env:
     DEMO_AGENT_DID=<the agent DID shown after creation>
     DEMO_AGENT_JWK=<paste the JWK JSON from the downloaded file>

2. CREATE DELEGATION
   Go to: ${portalUrl}/ai/delegations
   Click "Create Delegation"
   Remote Agent DID: <the agent DID from step 1>
   Local Agent ID: entra-demo-agent
   Allowed Capabilities: read_data_record, query_data_status, validate_data_entry
   (Note: do NOT include write_data_record - this is the Nuggets deny scenario)
   Allowed Targets: LEAVE EMPTY
   (The demo UI sends no target; a non-empty target list makes every action
    DENY with TARGET_REQUIRED.)
   Invocation Cap: 100
   Expires: 30 days from now

   Save to .env:
     DEMO_DELEGATION_ID=<the delegation ID>
     DEMO_CONTROLLER_DID=<the organisation's DID>

3. VERIFY
   Start the demo app: npm run dev
   Navigate to http://localhost:3030
   Sign in with Entra
   Test each of the three actions
`)
