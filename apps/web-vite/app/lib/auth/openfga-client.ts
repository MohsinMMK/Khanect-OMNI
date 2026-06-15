/**
 * OpenFGA client singleton for web-vite.
 *
 * Follows TanStack Start server-only pattern:
 * - Server-only lazy initialization on first use
 * - Environment-based configuration
 * - Never created when OpenFGA is not configured
 */

import { createServerOnlyFn } from "@tanstack/react-start";
import type { OpenFgaClient as OpenFgaClientInstance } from "@openfga/sdk";
import { requireEnv } from "@/lib/env";

export type EnforcementMode = "disabled" | "shadow" | "enforce";

interface OpenFgaConfig {
  apiUrl: string | null;
  storeId: string | null;
  authorizationModelId: string | null;
  apiToken: string | null;
  requestTimeoutMs: number;
  mode: EnforcementMode;
}

const DEFAULT_TIMEOUT_MS = 2500;
const OPENFGA_API_URL_FALLBACK = "http://localhost:8080";

function resolveApiUrl(): string {
  return requireEnv("OPENFGA_API_URL", process.env.OPENFGA_API_URL, OPENFGA_API_URL_FALLBACK);
}

function trimToUndefined(value: string | null | undefined): string | undefined {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

function getConfig(): OpenFgaConfig {
  const mode = (process.env.OPENFGA_ENFORCEMENT_MODE ?? "shadow").toLowerCase();
  const normalizedMode: EnforcementMode =
    mode === "disabled" || mode === "enforce" || mode === "shadow" ? mode : "shadow";

  return {
    apiUrl: trimToUndefined(process.env.OPENFGA_API_URL) ?? null,
    storeId: trimToUndefined(process.env.OPENFGA_STORE_ID) ?? null,
    authorizationModelId: trimToUndefined(process.env.OPENFGA_AUTHORIZATION_MODEL_ID) ?? null,
    apiToken: trimToUndefined(process.env.OPENFGA_API_TOKEN) ?? null,
    requestTimeoutMs:
      parseInt(process.env.OPENFGA_REQUEST_TIMEOUT_MS ?? String(DEFAULT_TIMEOUT_MS), 10) ||
      DEFAULT_TIMEOUT_MS,
    mode: normalizedMode,
  };
}

export const openFgaConfig = getConfig();

export function isOpenFgaConfigured(): boolean {
  return Boolean(
    openFgaConfig.apiUrl && openFgaConfig.storeId && openFgaConfig.authorizationModelId,
  );
}

let _fgaClient: OpenFgaClientInstance | null = null;

export const getFgaClient = createServerOnlyFn(async (): Promise<OpenFgaClientInstance> => {
  if (!_fgaClient) {
    const { OpenFgaClient, CredentialsMethod } = await import("@openfga/sdk");

    _fgaClient = new OpenFgaClient({
      apiUrl: resolveApiUrl(),
      storeId: openFgaConfig.storeId ?? "",
      authorizationModelId: openFgaConfig.authorizationModelId ?? undefined,
      credentials: openFgaConfig.apiToken
        ? {
            method: CredentialsMethod.ApiToken,
            config: { token: openFgaConfig.apiToken },
          }
        : undefined,
      retryParams: {
        maxRetry: 3,
        minWaitInMs: 250,
      },
    });
  }
  return _fgaClient;
});

/**
 * Validate OpenFGA configuration and report missing variables.
 */
export function validateOpenFGAConfig(): { ok: boolean; missing: string[] } {
  const required = ["OPENFGA_API_URL", "OPENFGA_STORE_ID", "OPENFGA_AUTHORIZATION_MODEL_ID"];
  const missing = required.filter((k) => !process.env[k]?.trim());
  return { ok: missing.length === 0, missing };
}

/**
 * Get effective enforcement mode considering configuration state.
 *
 * Safety rules:
 * - "disabled" → always disabled
 * - "enforce" + configured → enforce
 * - "enforce" + NOT configured → shadow (log warnings, don't silently allow)
 * - "shadow" → shadow (regardless of config)
 * - default → shadow
 */
export function getEffectiveMode(): EnforcementMode {
  if (openFgaConfig.mode === "disabled") return "disabled";

  const configured = isOpenFgaConfigured();
  if (openFgaConfig.mode === "enforce") {
    if (configured) return "enforce";
    // FALLBACK: enforce requested but unconfigured → shadow so denials are logged
    // rather than silently disabling all checks.
    return "shadow";
  }

  // shadow (default)
  return "shadow";
}
