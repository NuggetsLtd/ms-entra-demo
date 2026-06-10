import { ConfidentialClientApplication } from '@azure/msal-node'

export type EntraUserContext = {
  user_id: string
  tenant_id: string
  object_id: string
  username?: string
  display_name?: string
  groups: string[]
  provider: 'microsoft-entra'
}

export function extractEntraContext(claims: Record<string, unknown>): EntraUserContext {
  return {
    user_id: claims.sub as string,
    tenant_id: claims.tid as string,
    object_id: claims.oid as string,
    username: claims.preferred_username as string | undefined,
    display_name: claims.name as string | undefined,
    groups: Array.isArray(claims.groups) ? (claims.groups as string[]) : [],
    provider: 'microsoft-entra',
  }
}

export function createEntraClient() {
  return new ConfidentialClientApplication({
    auth: {
      clientId: process.env.AZURE_CLIENT_ID!,
      authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
      clientSecret: process.env.AZURE_CLIENT_SECRET!,
    },
  })
}
