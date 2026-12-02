/**
 * Auth helpers shared by the patient and staff mobile apps.
 */

export {
  decodeJwtPayload,
  readAppMetadataString,
  readTrustedJwtClaim,
} from './jwt-claims.js';
export type { JwtPayload } from './jwt-claims.js';

export {
  TERMINAL_REFRESH_ERROR_CODES,
  isTerminalRefreshError,
} from './refresh-error.js';
export type { RefreshOutcome } from './refresh-error.js';

export { signOutWithLocalFallback } from './sign-out.js';
export type { SignOutCapableAuth } from './sign-out.js';
