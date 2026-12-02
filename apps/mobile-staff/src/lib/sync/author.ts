/**
 * Sync queue authorship.
 *
 * Every offline queue item records who queued it (staff id + tenant id from the
 * signed-in session). The sync worker only sends items authored by the user who
 * is currently signed in, so after a shift change nurse B's session never
 * replays nurse A's vitals/notes under B's credentials. (End Shift also wipes
 * the local database; this is defence in depth for plain sign-out/sign-in.)
 */

import { readTrustedJwtClaim } from '@khanect/shared/auth';
import type { StoredTokens } from '../auth/token-storage';

export interface SyncItemAuthor {
  staffId: string;
  tenantId: string | null;
}

/**
 * Author identity for a token bundle: the `staff_id` claim when present,
 * otherwise the auth user id (`sub`), which every Supabase access token carries.
 */
export function syncAuthorFromTokens(tokens: StoredTokens | null | undefined): SyncItemAuthor | null {
  if (!tokens?.accessToken) return null;

  const staffId = tokens.staffId || readTrustedJwtClaim(tokens.accessToken, 'sub');
  if (!staffId) return null;

  return { staffId, tenantId: tokens.tenantId || null };
}

/** Author for the currently signed-in user, or `null` when signed out. */
export async function getCurrentSyncAuthor(): Promise<SyncItemAuthor | null> {
  try {
    // Imported lazily so this module stays free of native storage at import
    // time (the sync worker and its tests import isQueuedBy from here).
    const { getStoredTokens } = await import('../auth/token-storage');
    return syncAuthorFromTokens(await getStoredTokens());
  } catch {
    return null;
  }
}

/**
 * True only when the item was queued by `author`. Items without a recorded
 * author (queued before schema v5) never match, so they are never sent.
 */
export function isQueuedBy(
  item: { staffId?: string | null; tenantId?: string | null },
  author: SyncItemAuthor,
): boolean {
  if (!item.staffId) return false;
  return item.staffId === author.staffId && (item.tenantId ?? null) === author.tenantId;
}
