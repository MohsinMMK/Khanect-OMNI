/**
 * Sign-out helper that always removes the local session.
 *
 * `supabase.auth.signOut()` (global scope) revokes the session server-side first.
 * When that request fails (offline, 5xx) supabase-js returns `{ error }` WITHOUT
 * removing the locally persisted session — on a shared ward device the next user
 * would inherit it. Falling back to `scope: 'local'` guarantees the local session
 * is gone; the server-side refresh token then simply expires.
 */

export interface SignOutCapableAuth {
  signOut(options?: { scope?: 'global' | 'local' | 'others' }): Promise<{ error: unknown }>;
}

export async function signOutWithLocalFallback(auth: SignOutCapableAuth): Promise<void> {
  let error: unknown = null;
  try {
    ({ error } = await auth.signOut());
  } catch (thrown) {
    error = thrown;
  }

  if (!error) return;

  try {
    await auth.signOut({ scope: 'local' });
  } catch {
    // Local sign-out only touches device storage; callers clear their own token
    // bundle and caches afterwards, so there is nothing more to do here.
  }
}
