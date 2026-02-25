import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from '@/lib/config/env'

let cachedServiceRoleClient: SupabaseClient | null | undefined

export function createServiceRoleClient(): SupabaseClient | null {
  if (cachedServiceRoleClient !== undefined) {
    return cachedServiceRoleClient
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey) {
    cachedServiceRoleClient = null
    return null
  }

  cachedServiceRoleClient = createClient(env.supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return cachedServiceRoleClient
}
