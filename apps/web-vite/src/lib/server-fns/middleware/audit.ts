/**
 * Audit mutation middleware for protected server functions (web-vite / TanStack Start).
 *
 * Records best-effort DPDP audit entries for mutation-style server functions.
 * Preserves the rule established in openfga.ts: audit sink failures MUST NOT
 * change the underlying authorization or mutation outcome.
 *
 * Usage: attach `auditMutationMiddleware` to any server function that mutates
 * tenant-scoped data. The context supplied by `tenantFunctionMiddleware` is
 * required to be present upstream.
 */

import { createMiddleware } from "@tanstack/react-start";
import { createSupabaseServerClient } from "../../supabase/server";

// ---------------------------------------------------------------------------
// Local lightweight audit event types
// (mirrors AuditLogEntry from apps/web for forward-compatibility)
// ---------------------------------------------------------------------------

export type AuditEventType =
  | "data_access"
  | "data_write"
  | "consent_granted"
  | "consent_revoked"
  | "data_export"
  | "data_deletion"
  | "login"
  | "logout"
  | "failed_auth";

export type ActorType = "user" | "system" | "external";

export interface AuditLogEntry {
  event_type: AuditEventType;
  actor_id: string;
  actor_type: ActorType;
  tenant_id: string;
  patient_id?: string;
  resource_type?: string;
  resource_id?: string;
  action: string;
  reason?: string;
  data_categories?: string[];
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Write an audit log entry to the database.
 *
 * Errors are caught and logged but never rethrown — audit failures must not
 * affect the calling operation's outcome (DPDP compliance principle).
 */
export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("audit_log").insert({
      ...entry,
      timestamp: new Date().toISOString(),
    });
    if (error) {
      console.error("[audit] Failed to write audit log entry:", error);
      // Do not rethrow — audit failures must not affect operation results
    }
  } catch (err) {
    console.error("[audit] Unexpected error writing audit log:", err);
    // Do not rethrow — audit failures must not affect operation results
  }
}

// ---------------------------------------------------------------------------
// Audit mutation middleware
// ---------------------------------------------------------------------------

/**
 * Middleware that wraps a mutation server function with best-effort audit
 * logging. Audit failures are silently suppressed so that the mutation
 * always completes regardless of audit sink availability.
 *
 * Attach this middleware AFTER `tenantFunctionMiddleware` so that the
 * tenant context (userId, tenantId) is available in context.
 */
export const auditMutationMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next, context }) => {
    // Run the actual mutation first
    const result = await next();

    // Best-effort audit — never rethrow
    try {
      const ctx = context as unknown as { userId?: string; tenantId?: string } | undefined;
      if (ctx?.userId && ctx?.tenantId) {
        await logAuditEvent({
          event_type: "data_access",
          actor_id: ctx.userId,
          actor_type: "user",
          tenant_id: ctx.tenantId,
          action: "mutation",
        });
      }
    } catch (err) {
      console.error("[audit] Middleware: audit write failed (suppressed):", err);
      // Do not rethrow — audit failures must not affect operation results
    }

    return result;
  },
);
