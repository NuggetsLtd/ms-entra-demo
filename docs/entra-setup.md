# Entra App Registration Setup

## Prerequisites

- Azure subscription with Microsoft Entra ID access
- Admin permissions to create app registrations

## 1. Create App Registration

1. Navigate to [Azure Portal](https://portal.azure.com) > Microsoft Entra ID > App registrations
2. Click **New registration**
3. Configure:
   - **Name:** Nuggets Agent Governance Demo
   - **Supported account types:** Accounts in this organizational directory only (Single tenant)
   - **Redirect URI:** Web — `http://localhost:3030/api/auth/callback`
4. Click **Register**

## 2. Configure Authentication

The demo uses the **authorization code flow** (the server exchanges the code for
tokens via the client secret), so you do **not** need to enable implicit/hybrid
"ID tokens".

1. Go to **Authentication** in the app registration
2. Confirm the **Web** platform has redirect URI `http://localhost:3030/api/auth/callback`
3. Under **Allow public client flows**, select **No** (this is a confidential client)
4. Leave **Implicit grant and hybrid flows** unchecked
5. Click **Save**

## 3. Create Client Secret

1. Go to **Certificates & secrets** > **Client secrets**
2. Click **New client secret**
3. Description: `demo`
4. Expiry: 6 months
5. Click **Add**
6. **Copy the Value immediately** (not the Secret ID)

## 4. API Permissions

1. Go to **API permissions**
2. Click **Add a permission** > **Microsoft Graph** > **Delegated permissions**
3. Add: `openid`, `profile`, `email`, `User.Read`
4. (Optional) Add: `GroupMember.Read.All` for group claims
5. Click **Grant admin consent** if you have admin access

## 5. Token Configuration (Optional)

To include group membership in tokens:

1. Go to **Token configuration**
2. Click **Add optional claim**
3. Token type: **ID**
4. Select: `groups`
5. Click **Add**

## 6. Copy Values to .env

Copy `.env.example` to `.env` and set the Entra values plus a session secret:

```env
AZURE_TENANT_ID=<Directory (tenant) ID from Overview page>
AZURE_CLIENT_ID=<Application (client) ID from Overview page>
AZURE_CLIENT_SECRET=<Client secret Value from step 3>
# Required — signs the session cookie. Login fails without it.
SESSION_SECRET=<random string, min 32 chars: `openssl rand -hex 32`>
```

The remaining variables (`NUGGETS_OIDC_ISSUER_URL`, `NUGGETS_AUTHORITY_URL`,
`DEMO_AGENT_*`, `DEMO_DELEGATION_ID`, `DEMO_CONTROLLER_DID`) configure the Nuggets
authority side — see [`../README.md`](../README.md) and [`runbook.md`](runbook.md).
They are only needed for the agent **action buttons**, not for sign-in itself.

## 7. Verify Login

1. Start the demo: `npm run dev`
2. Navigate to `http://localhost:3030`
3. Click **Sign in with Microsoft Entra**
4. Complete login
5. Verify redirect to `/demo` with user context displayed

> Sign-in only needs the `AZURE_*` + `SESSION_SECRET` values above. The three
> action buttons additionally require the Nuggets/agent vars and a delegation —
> without them, an action returns "Agent execution failed". See the runbook for
> provisioning the agent + delegation.

## Production Redirect URIs

Add production URI in **Authentication** > **Platform configurations** > **Web**:
`https://<your-domain>/api/auth/callback`

## Troubleshooting

| Error | Fix |
|-------|-----|
| AADSTS50011: redirect URI mismatch | Ensure URI registered in Entra matches `http://localhost:3030/api/auth/callback` exactly |
| AADSTS7000218: request body must contain client_assertion | This app uses client secret, not client_assertion — check AZURE_CLIENT_SECRET |
| AADSTS65001: user has not consented | Click "Grant admin consent" in API permissions |
