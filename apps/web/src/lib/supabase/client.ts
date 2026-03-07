import { createBrowserClient } from '@supabase/ssr'
import { env } from '@/lib/config/env'
import { withBrowserAuthRecovery } from '@/lib/supabase/browser-auth-recovery'

export function createClient() {
  const client = createBrowserClient(env.supabaseUrl, env.supabaseAnonKey)
  return withBrowserAuthRecovery(client)
}
