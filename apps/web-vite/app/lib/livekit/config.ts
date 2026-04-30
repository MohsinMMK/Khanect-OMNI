/**
 * LiveKit configuration for web-vite.
 *
 * Client-side config uses VITE_ prefix.
 * Server-side config uses non-prefixed env vars.
 */

export interface LiveKitConfig {
  wsUrl: string;
  apiUrl: string;
}

// Client-side config (build time)
export const liveKitClientConfig: LiveKitConfig = {
  wsUrl: import.meta.env.VITE_LIVEKIT_WS_URL ?? "wss://livekit.example.com",
  apiUrl: "", // Not used client-side
};

function requireEnv(name: string, value: string | undefined): string {
  if (value) return value;
  if (import.meta.env.PROD) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return "http://localhost:7880";
}

// Server-side config (runtime)
export const liveKitServerConfig = {
  apiUrl: requireEnv("LIVEKIT_API_URL", process.env.LIVEKIT_API_URL),
  apiKey: process.env.LIVEKIT_API_KEY ?? "",
  apiSecret: process.env.LIVEKIT_API_SECRET ?? "",
};
