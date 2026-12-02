import { describe, it, expect } from 'vite-plus/test';
import { isTerminalRefreshError, TERMINAL_REFRESH_ERROR_CODES } from '../refresh-error.js';

describe('isTerminalRefreshError', () => {
  describe('genuine auth failures (session must be cleared)', () => {
    it.each([...TERMINAL_REFRESH_ERROR_CODES])('treats GoTrue code %s as terminal', (code) => {
      expect(isTerminalRefreshError({ name: 'AuthApiError', status: 400, code })).toBe(true);
    });

    it('treats a 400 invalid refresh token response without a code as terminal', () => {
      expect(
        isTerminalRefreshError({ name: 'AuthApiError', status: 400, message: 'Invalid Refresh Token: Refresh Token Not Found' }),
      ).toBe(true);
    });

    it('treats a 401 response as terminal', () => {
      expect(isTerminalRefreshError({ name: 'AuthApiError', status: 401 })).toBe(true);
    });

    it('treats a terminal code as terminal even with an unusual status', () => {
      expect(isTerminalRefreshError({ name: 'AuthApiError', status: 403, code: 'session_expired' })).toBe(true);
    });

    it('treats a missing session as terminal', () => {
      expect(isTerminalRefreshError({ name: 'AuthSessionMissingError', status: 400 })).toBe(true);
      expect(isTerminalRefreshError({ name: 'AuthSessionMissingError' })).toBe(true);
    });
  });

  describe('transient failures (session must be kept)', () => {
    it('keeps the session for supabase retryable fetch errors', () => {
      expect(isTerminalRefreshError({ name: 'AuthRetryableFetchError', status: 0 })).toBe(false);
      expect(isTerminalRefreshError({ name: 'AuthRetryableFetchError', status: 503 })).toBe(false);
    });

    it('keeps the session even if a retryable error carries a 400-ish status', () => {
      expect(isTerminalRefreshError({ name: 'AuthRetryableFetchError', status: 400 })).toBe(false);
    });

    it.each([0, 408, 429, 500, 502, 503, 504])('keeps the session for HTTP status %i', (status) => {
      expect(isTerminalRefreshError({ name: 'AuthApiError', status })).toBe(false);
    });

    it('keeps the session for thrown network errors', () => {
      expect(isTerminalRefreshError(new TypeError('Network request failed'))).toBe(false);
      expect(isTerminalRefreshError(new Error('boom'))).toBe(false);
    });

    it('keeps the session for unknown error shapes', () => {
      expect(isTerminalRefreshError({ message: 'network error' })).toBe(false);
      expect(isTerminalRefreshError({ status: '400' })).toBe(false);
      expect(isTerminalRefreshError({ code: 'over_request_rate_limit', status: 429 })).toBe(false);
    });

    it('returns false for non-objects', () => {
      expect(isTerminalRefreshError(null)).toBe(false);
      expect(isTerminalRefreshError(undefined)).toBe(false);
      expect(isTerminalRefreshError('invalid_grant')).toBe(false);
    });
  });
});
