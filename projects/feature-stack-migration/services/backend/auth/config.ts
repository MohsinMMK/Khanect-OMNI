/**
 * Auth Configuration - Phase 11 Implementation
 * Centralized configuration for auth middleware
 */

/**
 * Auth configuration interface
 */
export interface AuthConfig {
  /** Supabase JWT secret for verification */
  jwtSecret: string;
  
  /** Expected issuer (Supabase URL) */
  issuer: string;
  
  /** Expected audiences */
  audience: string[];
  
  /** Clock skew tolerance in seconds (default: 300 = 5 minutes) */
  clockSkewSeconds: number;
  
  /** Enable replay protection using Redis */
  replayProtection: boolean;
  
  /** Redis URL for replay protection storage */
  redisUrl?: string;
  
  /** Token validation settings */
  validation: {
    /** Validate issuer */
    issuer: boolean;
    /** Validate audience */
    audience: boolean;
    /** Validate expiration */
    expiration: boolean;
    /** Validate not-before */
    notBefore: boolean;
  };
}

/**
 * Load auth configuration from environment
 */
function loadAuthConfig(): AuthConfig {
  const jwtSecret = process.env.SUPABASE_JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("SUPABASE_JWT_SECRET environment variable is required");
  }

  const issuer = process.env.SUPABASE_URL || "https://supabase.blr1.khanect.internal";
  
  const audience = process.env.AUTH_AUDIENCE 
    ? process.env.AUTH_AUDIENCE.split(",")
    : ["khanect-api", "authenticated"];

  const clockSkewSeconds = parseInt(
    process.env.AUTH_CLOCK_SKEW_SECONDS || "300",
    10
  );

  const replayProtection = process.env.AUTH_REPLAY_PROTECTION === "true";

  return {
    jwtSecret,
    issuer,
    audience,
    clockSkewSeconds,
    replayProtection,
    redisUrl: process.env.REDIS_URL,
    validation: {
      issuer: process.env.AUTH_VALIDATE_ISSUER !== "false",
      audience: process.env.AUTH_VALIDATE_AUDIENCE !== "false",
      expiration: process.env.AUTH_VALIDATE_EXPIRATION !== "false",
      notBefore: process.env.AUTH_VALIDATE_NOT_BEFORE !== "false",
    },
  };
}

/**
 * Global auth configuration instance
 */
export const authConfig = loadAuthConfig();

/**
 * Public routes that bypass authentication
 */
export const PUBLIC_ROUTES: string[] = [
  "/api/v1/health",
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/refresh",
  "/api/v1/auth/reset-password",
  "/api/v1/auth/forgot-password",
  "/api/v1/abdm/.well-known/*",
];

/**
 * Check if a route is public (no auth required)
 */
export function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some((route) => {
    if (route.endsWith("/*")) {
      const prefix = route.slice(0, -1);
      return path.startsWith(prefix);
    }
    return path === route;
  });
}
