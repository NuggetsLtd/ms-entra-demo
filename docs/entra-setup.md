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

1. Go to **Authentication** in the app registration
2. Under **Implicit grant and hybrid flows**, check **ID tokens**
3. Under **Allow public client flows**, select **No**
4. Click **Save**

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

## 6. Copy Values to .env.local

```env
AZURE_TENANT_ID=<Directory (tenant) ID from Overview page>
AZURE_CLIENT_ID=<Application (client) ID from Overview page>
AZURE_CLIENT_SECRET=<Client secret Value from step 3>
```

## 7. Verify Login

1. Start the demo: `cd apps/entra-demo && yarn dev`
2. Navigate to `http://localhost:3030`
3. Click **Sign in with Microsoft Entra**
4. Complete login
5. Verify redirect to `/demo` with user context displayed

## Production Redirect URIs

Add production URI in **Authentication** > **Platform configurations** > **Web**:
`https://<your-domain>/api/auth/callback`

## Troubleshooting

| Error | Fix |
|-------|-----|
| AADSTS50011: redirect URI mismatch | Ensure URI registered in Entra matches `http://localhost:3030/api/auth/callback` exactly |
| AADSTS7000218: request body must contain client_assertion | This app uses client secret, not client_assertion — check AZURE_CLIENT_SECRET |
| AADSTS65001: user has not consented | Click "Grant admin consent" in API permissions |
