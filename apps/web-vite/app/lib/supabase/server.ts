/// <reference types="vite/client" />
/**
 * Supabase server-side client factory for web-vite (TanStack Start).
 *
 * Uses environment variables for Supabase URL + anon key.
 * Server functions call this to get an auth-cookie-aware client.
 */

import { createClient } from '@supabase/supabase-js'
import { getRequestHeader } from '@tanstack/react-start/server'

function getEnvVar(name: string): string {
  const value = (import.meta.env as Record<string, string | undefined>)[name]
  if (!value) {
    throw new Error(`Missing required env var: ${name}`)
  }
  return value
}

export type SupabaseServerClient = ReturnType<typeof createClient>

/**
 * Creates a Supabase client on the server side.
 * Passes the incoming Cookie header so GoTrue can resolve the session.
 */
export function createSupabaseServerClient(): SupabaseServerClient {
  const supabaseUrl = getEnvVar('VITE_SUPABASE_URL')
  const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY')

  // Retrieve the cookie header from the incoming HTTP request
  // (available because we are inside a server function or SSR context)
  let cookieHeader: string | undefined
  try {
    cookieHeader = getRequestHeader('cookie')
  } catch {
    // Not inside a request context (e.g., during unit tests)
    cookieHeader = undefined
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: cookieHeader ? { cookie: cookieHeader } : {},
    },
  })
}
