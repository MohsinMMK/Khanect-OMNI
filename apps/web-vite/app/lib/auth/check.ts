/**
 * Core authorization check function.
 *
 * Performs OpenFGA check with fallback behavior based on enforcement mode.
 */

import { getFgaClient, isOpenFgaConfigured, getEffectiveMode } from "./openfga-client";
import { buildCheckTuple, buildContextualTuples } from "./tuples";
import { logAuthorizationDecision } from "./observability";
import { buildCacheKey, getCachedDecision, setCachedDecision } from "./cache";
import {
  isCircuitBreakerOpen,
  recordOpenFgaSuccess,
  recordOpenFgaFailure,
  getCircuitBreakerState,
} from "./circuit-breaker";
import type {
  AuthorizationAction,
  AuthorizationInput,
  AuthorizationDecision,
  AuthorizationResource,
  EnforcementMode,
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
  mode?: EnforcementMode;
}

const ALLOWED_TTL_MS = 60_000;
const DENIED_TTL_MS = 30_000;

const DEFAULT_ENFORCE_ROUTES = [
  "/admin/",
  "/patients",
  "/staff",
  "/documents",
  "/billing",
  "/compliance",
  "/ai-insights",
  "/ai-assistant",
  "/referrals",
  "/statistics",
  "/engagement/",
  "/voice",
];

/**
 * Parse the ENFORCE_CANARY_TENANTS env var into a Set of tenant IDs.
 * When a tenant is in this set, authorization checks use enforce mode
 * regardless of the global mode, enabling safe gradual rollouts.
 */
function getCanaryEnforceTenants(): Set<string> {
  const raw =
    typeof process !== "undefined" ? process.env?.OPENFGA_ENFORCE_CANARY_TENANTS : undefined;
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

/**
 * Determine the authorization mode for a given route pathname.
 * Defaults to shadow. Returns enforce for admin CRUD routes and any
 * paths listed in the ENFORCE_ROUTES env var.
 */
export function getAuthorizationModeForRoute(pathname: string): EnforcementMode {
  const envRoutes =
    typeof process !== "undefined" && process.env?.ENFORCE_ROUTES
      ? process.env.ENFORCE_ROUTES.split(",").map((s) => s.trim())
      : [];

  const enforceRoutes = [...DEFAULT_ENFORCE_ROUTES, ...envRoutes];

  for (const route of enforceRoutes) {
    if (route.endsWith("/")) {
      if (pathname.startsWith(route)) return "enforce";
    } else {
      if (pathname === route || pathname.startsWith(`${route}/`)) return "enforce";
    }
  }

  return "shadow";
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
  let mode = options.mode ?? getEffectiveMode();

  // Canary tenant override: if this tenant is in the canary list, force enforce
  // mode so we can validate behavior for specific tenants before global rollout.
  if (mode !== "enforce" && options.tenantId && getCanaryEnforceTenants().has(options.tenantId)) {
    mode = "enforce";
  }

  const startTime = Date.now();

  // Runtime alert: if user explicitly set enforce but OpenFGA is not configured,
  // getEffectiveMode() falls back to shadow. Log a warning so operators notice.
  if (
    process.env.OPENFGA_ENFORCEMENT_MODE === "enforce" &&
    !isOpenFgaConfigured() &&
    mode === "shadow"
  ) {
    console.warn(
      `[OPENFGA] ENFORCE mode requested but OpenFGA is not configured ` +
        `(missing OPENFGA_API_URL, OPENFGA_STORE_ID, or OPENFGA_AUTHORIZATION_MODEL_ID). ` +
        `Falling back to shadow mode.`,
    );
  }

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
  // Always include resolved mode so shadow (allowed:true after deny) never collides with enforce
  const cacheKey = buildCacheKey({ ...options, mode });
  const circuitBreakerState = getCircuitBreakerState();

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
      circuitBreakerState,
    });
    return decision;
  }

  // Check cache before anything else
  const cached = getCachedDecision(cacheKey);
  if (cached) {
    const decision: AuthorizationDecision = {
      ...cached,
      source: "cache",
    };
    await logAuthorizationDecision(input, decision, {
      durationMs: Date.now() - startTime,
      tupleKey,
      cacheHit: true,
      circuitBreakerState,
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
        cacheMiss: true,
        circuitBreakerState,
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
      cacheMiss: true,
      circuitBreakerState,
    });
    return decision;
  }

  // Circuit breaker check
  if (isCircuitBreakerOpen()) {
    const allowed = mode === "shadow";
    const decision: AuthorizationDecision = {
      allowed,
      mode,
      source: "circuit_breaker",
      reason: "circuit_breaker_open",
    };
    await logAuthorizationDecision(input, decision, {
      durationMs: Date.now() - startTime,
      tupleKey,
      cacheMiss: true,
      circuitBreakerState,
    });
    return decision;
  }

  try {
    // Perform OpenFGA check
    // Note: contextualTuples goes in the body, not options
    const result = await (await getFgaClient()).check({
      user: tupleKey.user,
      relation: tupleKey.relation,
      object: tupleKey.object,
      contextualTuples: contextualTuples.map((t) => ({
        user: t.user,
        relation: t.relation,
        object: t.object,
      })),
    });

    recordOpenFgaSuccess();
    const isAllowed = result.allowed ?? false;
    const ttlMs = isAllowed ? ALLOWED_TTL_MS : DENIED_TTL_MS;

    // Shadow mode: always allow but log what would have happened
    if (mode === "shadow" && !isAllowed) {
      const decision: AuthorizationDecision = {
        allowed: true,
        mode,
        source: "openfga",
        reason: "shadow_mode_denied",
      };
      setCachedDecision(cacheKey, decision, ttlMs);
      await logAuthorizationDecision(input, decision, {
        wouldDeny: true,
        durationMs: Date.now() - startTime,
        tupleKey,
        cacheMiss: true,
        circuitBreakerState,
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
    setCachedDecision(cacheKey, decision, ttlMs);
    await logAuthorizationDecision(input, decision, {
      durationMs: Date.now() - startTime,
      tupleKey,
      cacheMiss: true,
      circuitBreakerState,
    });
    return decision;
  } catch (error) {
    recordOpenFgaFailure();
    const currentStateAfterFailure = getCircuitBreakerState();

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
        cacheMiss: true,
        circuitBreakerState: currentStateAfterFailure,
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
      cacheMiss: true,
      circuitBreakerState: currentStateAfterFailure,
    });
    return decision;
  }
}
