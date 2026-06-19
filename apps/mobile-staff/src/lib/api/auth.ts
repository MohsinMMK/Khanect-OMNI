import { TokenError } from '../auth/token';

export function isAuthError(error: unknown): boolean {
  return (
    error instanceof TokenError &&
    (error.code === 'TOKEN_EXPIRED' ||
      error.code === 'UNAUTHORIZED' ||
      error.code === 'REFRESH_FAILED')
  );
}

export { TokenError } from '../auth/token';