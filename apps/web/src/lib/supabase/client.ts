import { createBrowserClient } from '@supabase/ssr'
import { env } from '@/lib/config/env'
import { withBrowserAuthRecovery } from '@/lib/supabase/browser-auth-recovery'

let cachedClient: ReturnType<typeof createBrowserClient> | null = null
let authRecoveryBootstrap: Promise<void> | null = null

function bootstrapBrowserAuthRecovery(client: ReturnType<typeof createBrowserClient>) {
  if (authRecoveryBootstrap) {
    return authRecoveryBootstrap
  }

  authRecoveryBootstrap = client.auth
    .getSession()
    .then(() => undefined)
    .catch(() => undefined)

  return authRecoveryBootstrap
}

export function createClient() {
  if (cachedClient) {
    return cachedClient
  }

  cachedClient = withBrowserAuthRecovery(createBrowserClient(env.supabaseUrl, env.supabaseAnonKey))
  void bootstrapBrowserAuthRecovery(cachedClient)

  return cachedClient
}
