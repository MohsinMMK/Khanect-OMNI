/**
 * Authorization observability for shadow mode and auditing.
 */

import type { AuthorizationInput, AuthorizationDecision, AuthorizationLogEntry } from "./types";

/**
 * Log authorization decision for observability.
 *
 * In shadow mode: Logs what would happen in enforce mode.
 * In enforce mode: Logs actual denials for security review.
 *
 * Errors are caught and suppressed - logging must not affect authorization.
 */
export async function logAuthorizationDecision(
  input: AuthorizationInput,
  decision: AuthorizationDecision,
  options?: {
    wouldDeny?: boolean;
    mismatch?: boolean;
    durationMs?: number;
  },
): Promise<void> {
  try {
    const entry: AuthorizationLogEntry = {
      timestamp: new Date().toISOString(),
      userId: input.userId,
      tenantId: input.tenantId,
      action: input.action,
      resource: input.resource,
      decision: decision.allowed ? "allowed" : "denied",
      mode: decision.mode,
      source: decision.source,
      wouldDeny: options?.wouldDeny,
      mismatch: options?.mismatch,
      durationMs: options?.durationMs,
    };

    // In development: log to console
    if (process.env.NODE_ENV === "development") {
      console.log("[OpenFGA]", JSON.stringify(entry));
      return;
    }

    // In production: could send to audit endpoint, analytics, etc.
    // For now, console.log with structured format for log aggregation
    console.log(JSON.stringify({ type: "openfga_authorization", ...entry }));
  } catch (err) {
    // Logging must never affect authorization decisions
    console.error("[OpenFGA] Failed to log authorization decision:", err);
  }
}
