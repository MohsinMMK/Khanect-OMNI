import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Password reset by a 6-digit code (Supabase recovery OTP), behind fixed safe messages.
 *
 * - Requesting a code answers the same way whether or not the email has an account, so the
 *   page never reveals who is registered. Only a failure to reach the auth server at all is
 *   reported, because then no email was sent to anyone.
 * - Raw Supabase errors never reach the page (SafeMessage pattern).
 */

export type RecoveryAuthClient = {
  auth: Pick<
    SupabaseClient["auth"],
    "resetPasswordForEmail" | "verifyOtp" | "updateUser" | "signOut"
  >;
};

export type RecoveryResult = { ok: true } | { ok: false; message: string };

export const RECOVERY_MESSAGES = {
  codeSent: "If an account exists for that email, we sent it a 6-digit code.",
  unreachable: "We couldn't reach the sign-in service. Check your connection and try again.",
  invalidCode: "That code is invalid or has expired. Check it, or request a new code.",
  weakPassword: "Choose a stronger password: longer, and not a common one.",
  samePassword: "Choose a password that is different from your current one.",
  updateFailed: "We couldn't update your password. Request a new code and try again.",
} as const;

/** True when the request never got an answer from the auth server (offline, DNS, CORS, missing config). */
function isUnreachable(error: unknown): boolean {
  if (!error || typeof error !== "object") return true;
  const { name, status } = error as { name?: string; status?: number };
  if (name === "AuthRetryableFetchError") return true;
  return typeof status !== "number" || status === 0;
}

function errorCode(error: unknown): string | undefined {
  return error && typeof error === "object" ? (error as { code?: string }).code : undefined;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function requestRecoveryCode(
  client: RecoveryAuthClient,
  email: string,
): Promise<RecoveryResult> {
  try {
    const { error } = await client.auth.resetPasswordForEmail(normalizeEmail(email));
    // Any answer from the server (sent, unknown user, rate limited) looks the same to the user.
    if (error && isUnreachable(error)) return { ok: false, message: RECOVERY_MESSAGES.unreachable };
    return { ok: true };
  } catch {
    return { ok: false, message: RECOVERY_MESSAGES.unreachable };
  }
}

export async function verifyRecoveryCode(
  client: RecoveryAuthClient,
  email: string,
  code: string,
): Promise<RecoveryResult> {
  try {
    const { error } = await client.auth.verifyOtp({
      email: normalizeEmail(email),
      token: code,
      type: "recovery",
    });
    if (!error) return { ok: true };
    return {
      ok: false,
      message: isUnreachable(error) ? RECOVERY_MESSAGES.unreachable : RECOVERY_MESSAGES.invalidCode,
    };
  } catch {
    return { ok: false, message: RECOVERY_MESSAGES.unreachable };
  }
}

/**
 * Sets the new password on the recovery session, then signs out everywhere, so the user signs
 * in again with the new password and any session opened with the old one ends.
 */
export async function setNewPassword(
  client: RecoveryAuthClient,
  password: string,
): Promise<RecoveryResult> {
  try {
    const { error } = await client.auth.updateUser({ password });
    if (error) {
      const code = errorCode(error);
      if (code === "weak_password") return { ok: false, message: RECOVERY_MESSAGES.weakPassword };
      if (code === "same_password") return { ok: false, message: RECOVERY_MESSAGES.samePassword };
      return {
        ok: false,
        message: isUnreachable(error)
          ? RECOVERY_MESSAGES.unreachable
          : RECOVERY_MESSAGES.updateFailed,
      };
    }
  } catch {
    return { ok: false, message: RECOVERY_MESSAGES.unreachable };
  }
  await endRecoverySession(client, "global");
  return { ok: true };
}

/**
 * Ends the recovery session. supabase-js clears the local session even when the server call
 * fails, so a failure here is not surfaced.
 */
export async function endRecoverySession(
  client: RecoveryAuthClient,
  scope: "global" | "local" = "local",
): Promise<void> {
  try {
    await client.auth.signOut({ scope });
  } catch {
    // The local session is already cleared; nothing to tell the user.
  }
}
