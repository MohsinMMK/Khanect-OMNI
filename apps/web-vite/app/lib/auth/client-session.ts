/**
 * Browser-side session lifecycle.
 *
 * The app shares one QueryClient (lib/query-client.ts, 30 min gcTime) and many query keys carry
 * neither the user nor the tenant id. Anything still cached when a user signs out would be served
 * to the next person who signs in on this browser, so every sign-out path clears it through
 * `clearClientSession()`:
 *  - the explicit "Sign Out" action (`signOutAndClearClientSession`), and
 *  - any Supabase `SIGNED_OUT` event (another tab signed out, the refresh token was revoked or
 *    expired), wired once per browser client by `clearClientSessionOnSignOut`.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { queryClient } from "../query-client";

type SupabaseAuth = SupabaseClient["auth"];

/** Drops every cached query and mutation of the signed-out user. */
export function clearClientSession(): void {
  queryClient.clear();
}

/**
 * Signs out of Supabase and clears the client session. The cache is cleared even when the
 * sign-out request fails (the local session is dropped either way); the failure still propagates.
 */
export async function signOutAndClearClientSession(
  auth: Pick<SupabaseAuth, "signOut">,
): Promise<void> {
  try {
    await auth.signOut();
  } finally {
    clearClientSession();
  }
}

/**
 * Clears the client session whenever Supabase reports `SIGNED_OUT`.
 * Returns the unsubscribe function.
 */
export function clearClientSessionOnSignOut(
  auth: Pick<SupabaseAuth, "onAuthStateChange">,
): () => void {
  const { data } = auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") clearClientSession();
  });
  return () => data.subscription.unsubscribe();
}
