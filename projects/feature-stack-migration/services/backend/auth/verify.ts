/**
 * JWT Verification - Phase 11 Implementation
 * JWT signature verification and token extraction
 */

import * as jwt from "jsonwebtoken";
import { authConfig } from "./config";
import {
  AuthError,
  TokenMalformedError,
  TokenExpiredError,
  TokenInvalidSignatureError,
} from "./errors";

/**
 * Raw JWT claims from Supabase
 */
export interface RawJWTClaims {
  /** Subject (user ID) */
  sub: string;
  /** Email */
  email?: string;
  /** Issuer */
  iss?: string;
  /** Audience */
  aud?: string | string[];
  /** Issued at (Unix timestamp) */
  iat?: number;
  /** Expiration (Unix timestamp) */
  exp?: number;
  /** JWT ID */
  jti?: string;
  /** Custom: Tenant ID */
  tenant_id?: string;
  /** Custom: Tenant slug */
  tenant_slug?: string;
  /** Custom: User role */
  role?: string;
  /** Custom claims */
  [key: string]: any;
}

/**
 * Extract JWT from Authorization header
 * Format: "Bearer <token>"
 */
export function extractTokenFromHeader(
  authHeader: string | null
): string | null {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.trim().split(" ");
  
  if (parts.length !== 2) {
    return null;
  }

  if (parts[0].toLowerCase() !== "bearer") {
    return null;
  }

  const token = parts[1];
  
  // Basic format validation
  if (!token || token.split(".").length !== 3) {
    return null;
  }

  return token;
}

/**
 * Verify JWT signature and extract claims
 */
export async function verifyJWT(token: string): Promise<RawJWTClaims> {
  try {
    const decoded = jwt.verify(token, authConfig.jwtSecret, {
      algorithms: ["HS256"],
      clockTolerance: authConfig.clockSkewSeconds,
      issuer: authConfig.validation.issuer ? authConfig.issuer : undefined,
      audience: authConfig.validation.audience ? authConfig.audience : undefined,
    }) as RawJWTClaims;

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new TokenExpiredError(new Date(error.expiredAt));
    }

    if (error instanceof jwt.JsonWebTokenError) {
      if (error.message.includes("invalid signature")) {
        throw new TokenInvalidSignatureError();
      }
      if (error.message.includes("jwt malformed")) {
        throw new TokenMalformedError(error.message);
      }
      if (error.message.includes("jwt signature is required")) {
        throw new TokenMalformedError("Missing signature");
      }
      throw new TokenMalformedError(error.message);
    }

    throw new AuthError(`Token verification failed: ${error.message}`);
  }
}

/**
 * Decode JWT without verification (for inspection only)
 */
export function decodeJWT(token: string): RawJWTClaims | null {
  try {
    const decoded = jwt.decode(token) as RawJWTClaims | null;
    return decoded;
  } catch {
    return null;
  }
}
