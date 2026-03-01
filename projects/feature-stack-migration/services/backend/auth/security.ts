/**
 * Security Validation - Phase 11 Implementation
 * Audience, issuer, and replay protection validation
 */

import { RawJWTClaims } from "./verify";
import {
  TokenInvalidIssuerError,
  TokenInvalidAudienceError,
  TokenReplayError,
} from "./errors";
import { authConfig } from "./config";
import { checkReplay, recordTokenUse } from "./redis";

/**
 * Validate token issuer
 */
export function validateIssuer(
  claims: RawJWTClaims,
  expectedIssuer: string
): boolean {
  if (!authConfig.validation.issuer) {
    return true;
  }

  if (!claims.iss) {
    return false;
  }

  if (claims.iss !== expectedIssuer) {
    throw new TokenInvalidIssuerError(expectedIssuer, claims.iss);
  }

  return true;
}

/**
 * Validate token audience
 */
export function validateAudience(
  claims: RawJWTClaims,
  expectedAudiences: string[]
): boolean {
  if (!authConfig.validation.audience) {
    return true;
  }

  if (!claims.aud) {
    return false;
  }

  const tokenAudiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];

  // Check if any expected audience is in the token audiences
  const hasValidAudience = expectedAudiences.some((expected) =>
    tokenAudiences.includes(expected)
  );

  if (!hasValidAudience) {
    throw new TokenInvalidAudienceError(expectedAudiences, claims.aud);
  }

  return true;
}

/**
 * Check for token replay (reuse)
 * Returns true if token is valid (not replayed)
 */
export async function validateNoReplay(
  claims: RawJWTClaims
): Promise<boolean> {
  if (!authConfig.replayProtection) {
    return true;
  }

  if (!claims.jti) {
    // Without JTI, we can't detect replay
    // Log warning but don't block
    console.warn("Replay protection enabled but token has no jti claim");
    return true;
  }

  const isFirstUse = await checkReplay(claims.jti);
  
  if (!isFirstUse) {
    throw new TokenReplayError(claims.jti);
  }

  // Record token use for future replay detection
  const ttl = claims.exp ? claims.exp - Math.floor(Date.now() / 1000) : 3600;
  await recordTokenUse(claims.jti, ttl);

  return true;
}

/**
 * Clock skew tolerance in milliseconds
 */
export const CLOCK_SKEW_MS = (authConfig.clockSkewSeconds || 300) * 1000;

/**
 * Validate token timestamps with clock skew tolerance
 */
export function validateTimestamps(claims: RawJWTClaims): boolean {
  const now = Math.floor(Date.now() / 1000);

  // Check not-before (if present)
  if (claims.nbf && claims.nbf > now + authConfig.clockSkewSeconds) {
    return false;
  }

  // Check expiration (if present)
  if (claims.exp && claims.exp < now - authConfig.clockSkewSeconds) {
    return false;
  }

  return true;
}
