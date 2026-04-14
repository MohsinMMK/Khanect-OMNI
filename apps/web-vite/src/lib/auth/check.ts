/**
 * Core authorization check function.
 *
 * Performs OpenFGA check with fallback behavior based on enforcement mode.
 */

import { getFgaClient, isOpenFgaConfigured, getEffectiveMode } from "./openfga-client";
import { buildCheckTuple, buildContextualTuples } from "./tuples";
import { logAuthorizationDecision } from "./observability";
import type {
  AuthorizationAction,
  AuthorizationInput,
  AuthorizationDecision,
  AuthorizationResource,
} from "./types";

export interface CheckAuthorizationOptions {
  userId: string;
  tenantId: string;
  action: AuthorizationAction;
  resource: AuthorizationResource;
  patientId?: string;
  appointmentId?: string;
  isPatientSelf?: boolean;
  isAssignedProvider?: boolean;
}

/**
 * Check if a user is authorized to perform an action on a resource.
 *
 * Behavior by mode:
 * - disabled: Always returns allowed=true (no OpenFGA call)
 * - shadow: Calls OpenFGA but always allows, logs would-deny
 * - enforce: Denies if OpenFGA returns false
 */
export async function checkAuthorization(
  options: CheckAuthorizationOptions,
): Promise<AuthorizationDecision> {
  const mode = getEffectiveMode();
  const startTime = Date.now();

  const input: AuthorizationInput = {
    userId: options.userId,
    tenantId: options.tenantId,
    action: options.action,
    resource: options.resource,
    patientId: options.patientId,
    appointmentId: options.appointmentId,
    isPatientSelf: options.isPatientSelf,
    isAssignedProvider: options.isAssignedProvider,
  };

  // Build tuples upfront so they can be logged even on fallback paths
  const tupleKey = buildCheckTuple(input.action, input);
  const contextualTuples = buildContextualTuples(input);

  // Disabled mode: skip all checks
  if (mode === "disabled") {
    const decision: AuthorizationDecision = {
      allowed: true,
      mode,
      source: "fallback",
      reason: "openfga_disabled",
    };
    await logAuthorizationDecision(input, decision, {
      durationMs: Date.now() - startTime,
      tupleKey,
    });
    return decision;
  }

  // Not configured: fallback based on mode
  if (!isOpenFgaConfigured()) {
    if (mode === "enforce") {
      const decision: AuthorizationDecision = {
        allowed: false,
        mode,
        source: "fallback",
        reason: "openfga_not_configured",
      };
      await logAuthorizationDecision(input, decision, {
        durationMs: Date.now() - startTime,
        tupleKey,
      });
      return decision;
    }

    const decision: AuthorizationDecision = {
      allowed: true,
      mode,
      source: "fallback",
      reason: "openfga_not_configured",
    };
    await logAuthorizationDecision(input, decision, {
      durationMs: Date.now() - startTime,
      tupleKey,
    });
    return decision;
  }

  try {
    // Perform OpenFGA check
    // Note: contextualTuples goes in the body, not options
    const result = await getFgaClient().check({
      user: tupleKey.user,
      relation: tupleKey.relation,
      object: tupleKey.object,
      contextualTuples: contextualTuples.map((t) => ({
        user: t.user,
        relation: t.relation,
        object: t.object,
      })),
    });

    const isAllowed = result.allowed ?? false;

    // Shadow mode: always allow but log what would have happened
    if (mode === "shadow" && !isAllowed) {
      const decision: AuthorizationDecision = {
        allowed: true,
        mode,
        source: "openfga",
        reason: "shadow_mode_denied",
      };
      await logAuthorizationDecision(input, decision, {
        wouldDeny: true,
        durationMs: Date.now() - startTime,
        tupleKey,
      });
      return decision;
    }

    // Enforce mode or shadow mode with allowed=true
    const decision: AuthorizationDecision = {
      allowed: isAllowed,
      mode,
      source: "openfga",
      ...(isAllowed ? {} : { reason: "openfga_denied" }),
    };
    await logAuthorizationDecision(input, decision, {
      durationMs: Date.now() - startTime,
      tupleKey,
    });
    return decision;
  } catch (error) {
    // Error handling based on mode
    const errorMessage = error instanceof Error ? error.message : "openfga_error";

    if (mode === "enforce") {
      const decision: AuthorizationDecision = {
        allowed: false,
        mode,
        source: "openfga",
        reason: errorMessage,
      };
      await logAuthorizationDecision(input, decision, {
        durationMs: Date.now() - startTime,
        tupleKey,
      });
      return decision;
    }

    // Shadow mode: allow on error
    const decision: AuthorizationDecision = {
      allowed: true,
      mode,
      source: "fallback",
      reason: errorMessage,
    };
    await logAuthorizationDecision(input, decision, {
      durationMs: Date.now() - startTime,
      tupleKey,
    });
    return decision;
  }
}
