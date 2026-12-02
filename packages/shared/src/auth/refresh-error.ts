/**
 * Classification of Supabase token-refresh failures.
 *
 * A refresh can fail for two very different reasons:
 *   - the refresh token is no longer valid (revoked, reused, expired, user gone)
 *     → the saved session is dead and must be cleared so the user signs in again;
 *   - the request never reached a healthy auth server (offline, timeout, 5xx, 429)
 *     → the session is still valid and MUST be kept, otherwise every flaky network
 *       moment would sign the user out (and drop their offline queue context).
 *
 * The checks are structural (name / status / code) rather than `instanceof` so
 * they keep working when apps and this package resolve different supabase-js copies.
 */

/** Result of a refresh attempt, as seen by token managers. */
export type RefreshOutcome = 'refreshed' | 'transient_failure' | 'session_invalid';

/** GoTrue error codes that mean the refresh token / session can never succeed again. */
export const TERMINAL_REFRESH_ERROR_CODES: ReadonlySet<string> = new Set([
  'invalid_grant',
  'refresh_token_not_found',
  'refresh_token_already_used',
  'session_not_found',
  'session_expired',
  'bad_jwt',
  'user_not_found',
  'user_banned',
]);

/** HTTP statuses GoTrue uses for an invalid/expired refresh token. */
const TERMINAL_REFRESH_STATUSES: ReadonlySet<number> = new Set([400, 401]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * True only for genuine auth failures where the saved session must be discarded.
 * Network failures, timeouts, rate limits, 5xx responses and unknown errors return false.
 */
export function isTerminalRefreshError(error: unknown): boolean {
  if (!isRecord(error)) return false;

  // supabase-js marks network failures / 5xx / 0-status responses as retryable.
  if (error.name === 'AuthRetryableFetchError') return false;

  const code = typeof error.code === 'string' ? error.code : undefined;
  if (code !== undefined && TERMINAL_REFRESH_ERROR_CODES.has(code)) return true;

  // No session to refresh at all — nothing worth keeping.
  if (error.name === 'AuthSessionMissingError') return true;

  const status = typeof error.status === 'number' ? error.status : undefined;
  return status !== undefined && TERMINAL_REFRESH_STATUSES.has(status);
}
