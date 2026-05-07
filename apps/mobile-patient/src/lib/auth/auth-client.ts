/**
 * Authenticated API Client (Deprecated)
 *
 * This module is deprecated. The mobile app now uses tRPC via `mobilePatientTrpcClient`.
 * This file exists as a thin re-export wrapper to avoid breaking existing imports.
 * It delegates to the consolidated `token.ts` module.
 *
 * TODO: Remove in Phase 02 after verifying no consumers remain.
 */

import {
  TokenError,
  type GatewayTokens,
  type AuthHeaders,
  storeGatewayTokens,
  getGatewayTokens,
  getValidAccessToken,
  getTenantId,
  buildAuthHeaders,
  refreshAccessToken,
  initializeFromSession,
  clearTokens,
  hasValidTokens,
  handleUnauthorizedError,
  isAuthError,
  getTokenStatus,
  decodeJwtTenantId,
} from './token';

export {
  TokenError,
  type GatewayTokens,
  type AuthHeaders,
  storeGatewayTokens,
  getGatewayTokens,
  getValidAccessToken,
  getTenantId,
  buildAuthHeaders,
  refreshAccessToken,
  initializeFromSession,
  clearTokens,
  hasValidTokens,
  handleUnauthorizedError,
  isAuthError,
  getTokenStatus,
  decodeJwtTenantId,
};

export { type StoredTokens, TokenStorageError } from './token-storage';

// Legacy AuthClient class — no longer functional, throws on instantiation
export class AuthClient {
  constructor() {
    throw new Error(
      'AuthClient is deprecated. Use tRPC via mobilePatientTrpcClient or token.ts directly.'
    );
  }
}

// Legacy singleton — delegates to token.ts
export const authClient = {
  request: () => {
    throw new Error('authClient is deprecated. Use tRPC or token.ts directly.');
  },
  getValidAccessToken: () => getValidAccessToken(),
  refreshAccessToken: () => refreshAccessToken(),
  initializeFromSession: () => initializeFromSession(),
  signOut: () => clearTokens(),
  validateSessionOnForeground: () => hasValidTokens(),
} as const;

// Legacy convenience functions — delegate to token.ts where possible
export async function authRequest(): Promise<never> {
  throw new Error('authRequest is deprecated. Use tRPC or token.ts directly.');
}

export async function authGet(): Promise<never> {
  throw new Error('authGet is deprecated. Use tRPC or token.ts directly.');
}

export async function authPost(): Promise<never> {
  throw new Error('authPost is deprecated. Use tRPC or token.ts directly.');
}

export async function authPatch(): Promise<never> {
  throw new Error('authPatch is deprecated. Use tRPC or token.ts directly.');
}

export async function authDelete(): Promise<never> {
  throw new Error('authDelete is deprecated. Use tRPC or token.ts directly.');
}
