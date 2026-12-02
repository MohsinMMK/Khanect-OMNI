import type { Session, User } from '@supabase/supabase-js';
import { readAppMetadataString } from '@khanect/shared/auth';
import { decodeJwtPatientId } from './token';

/**
 * Resolve the patient record id for a Supabase user.
 *
 * Reads ONLY `app_metadata` (server-controlled). `user_metadata` is editable by
 * the signed-in user via `supabase.auth.updateUser()` and must never decide
 * whose records the app requests or caches.
 */
export function resolvePatientRecordId(
  user: Pick<User, 'app_metadata'> | null | undefined,
): string | null {
  if (!user) {
    return null;
  }

  const patientId =
    readAppMetadataString(user.app_metadata, 'patient_id') ??
    readAppMetadataString(user.app_metadata, 'patientId');

  return patientId?.trim() ?? null;
}

/**
 * Resolve the patient id for a session: trusted access-token claims first,
 * then the user's `app_metadata`.
 */
export function resolveSessionPatientId(
  session: Pick<Session, 'access_token' | 'user'> | null | undefined,
): string | null {
  if (!session) {
    return null;
  }

  return decodeJwtPatientId(session.access_token) ?? resolvePatientRecordId(session.user);
}
