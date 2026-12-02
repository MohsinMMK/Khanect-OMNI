import { createBrowserClient } from "@supabase/ssr";
import { clearClientSessionOnSignOut } from "../auth/client-session";

let cachedClient: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Creates a browser-side Supabase client.
 *
 * Rely on @supabase/ssr's built-in browser cookie handling so auth cookie
 * chunking and stale-cookie cleanup stay consistent with the package logic.
 */
export function createSupabaseBrowserClient() {
  if (cachedClient) {
    return cachedClient;
  }

  let supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase configuration missing. Set the local public Supabase env values before signing in.",
    );
  }

  // Ensure URL doesn't have trailing slash (can cause routing issues)
  supabaseUrl = supabaseUrl.replace(/\/$/, "");

  if (import.meta.env.DEV)
    console.log("[supabase-client] Creating browser client for:", supabaseUrl);

  cachedClient = createBrowserClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  // One listener per browser client: a SIGNED_OUT from any source (this tab, another tab, a
  // revoked refresh token) must drop the previous user's cached data.
  clearClientSessionOnSignOut(cachedClient.auth);

  return cachedClient;
}

export function resetSupabaseBrowserClientForTests() {
  cachedClient = null;
}
