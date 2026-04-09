import { defineEventHandler } from "h3";
import { getRuntimeEnvValue } from "../../../src/lib/config/runtime-shared";

interface HealthCheck {
  status: "ok" | "error" | "warning";
  error?: string;
  latencyMs?: number;
}

interface ReadinessResponse {
  status: "ok" | "error";
  service: string;
  timestamp: string;
  checks: Record<string, HealthCheck>;
}

export default defineEventHandler(async (event): Promise<ReadinessResponse> => {
  const checks: Record<string, HealthCheck> = {};
  let overallStatus: "ok" | "error" = "ok";
  const supabaseUrl = getRuntimeEnvValue(process.env, [
    "SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_URL",
    "VITE_SUPABASE_URL",
  ]);
  const supabaseAnonKey = getRuntimeEnvValue(process.env, [
    "SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "VITE_SUPABASE_ANON_KEY",
  ]);
  const apiUrl = getRuntimeEnvValue(process.env, [
    "API_URL",
    "NEXT_PUBLIC_API_URL",
    "VITE_API_URL",
  ]);
  const siteUrl = getRuntimeEnvValue(process.env, [
    "SITE_URL",
    "NEXT_PUBLIC_SITE_URL",
    "VITE_SITE_URL",
  ]);
  const livekitUrl = getRuntimeEnvValue(process.env, [
    "LIVEKIT_URL",
    "NEXT_PUBLIC_LIVEKIT_URL",
    "VITE_LIVEKIT_URL",
    "VITE_LIVEKIT_WS_URL",
  ]);

  // Check 1: Required environment variables present
  checks["SUPABASE_URL"] = supabaseUrl
    ? { status: "ok" }
    : { status: "error", error: "Missing environment variable" };
  checks["SUPABASE_ANON_KEY"] = supabaseAnonKey
    ? { status: "ok" }
    : { status: "error", error: "Missing environment variable" };
  if (!supabaseUrl || !supabaseAnonKey) {
    overallStatus = "error";
  }

  // Check 2: Supabase connectivity (lightweight health check)
  if (supabaseUrl) {
    const startTime = Date.now();
    try {
      // Lightweight health check to Supabase REST API
      const healthUrl = `${supabaseUrl}/rest/v1/`;
      const response = await fetch(healthUrl, {
        method: "HEAD",
        headers: {
          apikey: supabaseAnonKey || "",
        },
        // Short timeout to fail fast
        signal: AbortSignal.timeout(3000),
      });

      const latencyMs = Date.now() - startTime;

      if (response.status === 401) {
        // 401 is expected for HEAD request without auth
        // It means Supabase is reachable and responding
        checks["supabase_connectivity"] = {
          status: "ok",
          latencyMs,
        };
      } else if (response.ok || response.status === 405) {
        // 405 Method Not Allowed is also acceptable (HEAD not supported)
        checks["supabase_connectivity"] = {
          status: "ok",
          latencyMs,
        };
      } else {
        checks["supabase_connectivity"] = {
          status: "error",
          error: `Unexpected status: ${response.status}`,
          latencyMs,
        };
        overallStatus = "error";
      }
    } catch (error) {
      checks["supabase_connectivity"] = {
        status: "error",
        error: error instanceof Error ? error.message : "Connection failed",
      };
      overallStatus = "error";
    }
  }

  // Check 3: Backend API connectivity (if configured)
  if (apiUrl) {
    const startTime = Date.now();
    try {
      const response = await fetch(`${apiUrl}/health`, {
        method: "GET",
        signal: AbortSignal.timeout(3000),
      });

      const latencyMs = Date.now() - startTime;

      if (response.ok) {
        checks["backend_connectivity"] = {
          status: "ok",
          latencyMs,
        };
      } else {
        checks["backend_connectivity"] = {
          status: "warning", // Warning, not error - app can function without backend temporarily
          error: `Status: ${response.status}`,
          latencyMs,
        };
      }
    } catch (error) {
      checks["backend_connectivity"] = {
        status: "warning",
        error: error instanceof Error ? error.message : "Connection failed",
      };
      // Don't fail readiness for backend - it's a warning only
    }
  } else {
    checks["backend_connectivity"] = {
      status: "warning",
      error: "API_URL not configured",
    };
  }

  // Check 4: Optional environment variables
  checks["SITE_URL"] = {
    status: siteUrl ? "ok" : "warning",
    error: siteUrl ? undefined : "Optional variable not set",
  };
  checks["LIVEKIT_URL"] = {
    status: livekitUrl ? "ok" : "warning",
    error: livekitUrl ? undefined : "Optional variable not set",
  };

  const response: ReadinessResponse = {
    status: overallStatus,
    service: "web-vite",
    timestamp: new Date().toISOString(),
    checks,
  };

  event.node.res.statusCode = overallStatus === "ok" ? 200 : 503;
  return response;
});
