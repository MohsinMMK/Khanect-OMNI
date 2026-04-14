/**
 * Authorization observability for shadow mode and auditing.
 */

import type {
  AuthorizationInput,
  AuthorizationDecision,
  AuthorizationLogEntry,
} from "./types";
import type { TupleKey } from "./tuples";

interface AuthorizationMetrics {
  totalChecks: number;
  allowed: number;
  denied: number;
  shadowDenied: number;
  fallback: number;
}

const metrics: AuthorizationMetrics = {
  totalChecks: 0,
  allowed: 0,
  denied: 0,
  shadowDenied: 0,
  fallback: 0,
};

export function getAuthorizationMetrics(): AuthorizationMetrics {
  return { ...metrics };
}

export function resetAuthorizationMetrics(): void {
  metrics.totalChecks = 0;
  metrics.allowed = 0;
  metrics.denied = 0;
  metrics.shadowDenied = 0;
  metrics.fallback = 0;
}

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
    tupleKey?: TupleKey;
  },
): Promise<void> {
  try {
    metrics.totalChecks++;

    if (decision.source === "fallback") {
      metrics.fallback++;
    } else if (options?.wouldDeny) {
      metrics.shadowDenied++;
    } else if (decision.allowed) {
      metrics.allowed++;
    } else {
      metrics.denied++;
    }

    const entry: AuthorizationLogEntry = {
      timestamp: new Date().toISOString(),
      userId: input.userId,
      tenantId: input.tenantId,
      action: input.action,
      resource: input.resource,
      relation: options?.tupleKey?.relation,
      object: options?.tupleKey?.object,
      decision: decision.allowed ? "allowed" : "denied",
      mode: decision.mode,
      source: decision.source,
      wouldDeny: options?.wouldDeny,
      mismatch: options?.mismatch,
      durationMs: options?.durationMs,
    };

    const isShadowDeny = decision.mode === "shadow" && options?.wouldDeny;
    const isEnforceDeny = decision.mode === "enforce" && !decision.allowed && decision.source === "openfga";

    // In development: log to console
    if (process.env.NODE_ENV === "development") {
      if (isShadowDeny || isEnforceDeny) {
        console.warn("[OpenFGA]", JSON.stringify(entry));
      } else {
        console.log("[OpenFGA]", JSON.stringify(entry));
      }
      return;
    }

    // In production: structured log for aggregation
    if (isShadowDeny || isEnforceDeny) {
      console.warn(JSON.stringify({ type: "openfga_authorization", ...entry }));
    } else {
      console.log(JSON.stringify({ type: "openfga_authorization", ...entry }));
    }
  } catch (err) {
    // Logging must never affect authorization decisions
    console.error("[OpenFGA] Failed to log authorization decision:", err);
  }
}
