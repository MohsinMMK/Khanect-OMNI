/**
 * Runtime Configuration Loader
 *
 * Fetches configuration from server at runtime.
 * This ensures env vars are not bundled at build time.
 */

import { buildRuntimeConfigFromEnv, type RuntimeConfig } from "./runtime-shared";

export type { RuntimeConfig } from "./runtime-shared";

let cachedConfig: RuntimeConfig | null = null;
let configPromise: Promise<RuntimeConfig> | null = null;

function buildRuntimeConfigFromViteEnv(env: Record<string, string | undefined> = {}): RuntimeConfig {
  return buildRuntimeConfigFromEnv({
    ...env,
    NODE_ENV: env.NODE_ENV || import.meta.env.MODE,
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
    VITE_API_URL: import.meta.env.VITE_API_URL,
    VITE_SITE_URL: import.meta.env.VITE_SITE_URL,
    VITE_LIVEKIT_URL: import.meta.env.VITE_LIVEKIT_URL,
    VITE_LIVEKIT_WS_URL: import.meta.env.VITE_LIVEKIT_WS_URL,
  });
}

/**
 * Get runtime configuration (cached)
 * Call this once at app startup
 */
export async function getRuntimeConfig(): Promise<RuntimeConfig> {
  // Return cached if available
  if (cachedConfig) {
    return cachedConfig;
  }

  if (typeof window === "undefined") {
    cachedConfig = buildRuntimeConfigFromViteEnv(process.env);
    return cachedConfig;
  }

  // Return existing promise if in-flight
  if (configPromise) {
    return configPromise;
  }

  configPromise = Promise.resolve(buildRuntimeConfigFromViteEnv()).then((config) => {
    cachedConfig = config;
    return config;
  });

  return configPromise;
}

/**
 * Get cached config (throws if not loaded)
 * Use after getRuntimeConfig() has been called
 */
export function getCachedConfig(): RuntimeConfig {
  if (!cachedConfig) {
    throw new Error("Runtime config not loaded. Call getRuntimeConfig() first.");
  }
  return cachedConfig;
}
