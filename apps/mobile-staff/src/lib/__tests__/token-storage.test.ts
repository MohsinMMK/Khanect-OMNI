/**
 * Token Storage Tests
 * 
 * Tests for secure token storage using Expo SecureStore.
 * Mocks the native module for testing in Node environment.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Mock expo-secure-store
vi.mock('expo-secure-store', () => ({
  setItemAsync: vi.fn(),
  getItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

import * as SecureStore from 'expo-secure-store';
import {
  storeTokens,
  getStoredTokens,
  getAccessToken,
  getRefreshToken,
  clearTokens,
  hasValidTokens,
  shouldRefreshToken,
  getTokenExpiry,
  storeSessionData,
  getSessionData,
  type StoredTokens,
  TokenStorageError,
} from '../auth/token-storage';

describe('Token Storage', () => {
  const mockTokens: StoredTokens = {
    accessToken: 'test-access-token',
    refreshToken: 'test-refresh-token',
    expiresAt: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
    issuedAt: Math.floor(Date.now() / 1000),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('storeTokens', () => {
    it('should store all tokens securely', async () => {
      await storeTokens(mockTokens);

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('auth.access_token', mockTokens.accessToken);
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('auth.refresh_token', mockTokens.refreshToken);
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('auth.token_expiry', String(mockTokens.expiresAt));
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('auth.token_issued_at', String(mockTokens.issuedAt));
    });

    it('should throw TokenStorageError on failure', async () => {
      (SecureStore.setItemAsync as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('Storage full'));

      await expect(storeTokens(mockTokens)).rejects.toThrow(TokenStorageError);
    });
  });

  describe('getStoredTokens', () => {
    it('should return null when no tokens exist', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getStoredTokens();
      expect(result).toBeNull();
    });

    it('should return stored tokens', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken)
        .mockResolvedValueOnce(String(mockTokens.expiresAt))
        .mockResolvedValueOnce(String(mockTokens.issuedAt));

      const result = await getStoredTokens();
      expect(result).toEqual(mockTokens);
    });

    it('should return null if access token is missing', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(null) // accessToken
        .mockResolvedValueOnce(mockTokens.refreshToken)
        .mockResolvedValueOnce(String(mockTokens.expiresAt));

      const result = await getStoredTokens();
      expect(result).toBeNull();
    });

    it('should handle invalid expiry values', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken)
        .mockResolvedValueOnce('invalid'); // invalid expiry

      const result = await getStoredTokens();
      expect(result).toBeNull();
    });
  });

  describe('getAccessToken', () => {
    it('should return access token', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(mockTokens.accessToken);

      const result = await getAccessToken();
      expect(result).toBe(mockTokens.accessToken);
    });

    it('should return null when not found', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getAccessToken();
      expect(result).toBeNull();
    });
  });

  describe('getRefreshToken', () => {
    it('should return refresh token', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(mockTokens.refreshToken);

      const result = await getRefreshToken();
      expect(result).toBe(mockTokens.refreshToken);
    });
  });

  describe('clearTokens', () => {
    it('should delete all token keys', async () => {
      await clearTokens();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth.access_token');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth.refresh_token');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth.token_expiry');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth.token_issued_at');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth.session_data');
    });
  });

  describe('hasValidTokens', () => {
    it('should return true for valid non-expired tokens', async () => {
      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce('token')
        .mockResolvedValueOnce('refresh')
        .mockResolvedValueOnce(String(futureExpiry));

      const result = await hasValidTokens();
      expect(result).toBe(true);
    });

    it('should return false for expired tokens', async () => {
      const pastExpiry = Math.floor(Date.now() / 1000) - 3600;
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce('token')
        .mockResolvedValueOnce('refresh')
        .mockResolvedValueOnce(String(pastExpiry));

      const result = await hasValidTokens();
      expect(result).toBe(false);
    });

    it('should return false when no tokens exist', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await hasValidTokens();
      expect(result).toBe(false);
    });

    it('should use 60-second buffer for expiry check', async () => {
      // Token expires in 30 seconds (within 60s buffer)
      const nearExpiry = Math.floor(Date.now() / 1000) + 30;
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce('token')
        .mockResolvedValueOnce('refresh')
        .mockResolvedValueOnce(String(nearExpiry));

      const result = await hasValidTokens();
      expect(result).toBe(false);
    });
  });

  describe('shouldRefreshToken', () => {
    it('should return true when token expires within 5 minutes', async () => {
      const expiresIn4Minutes = Math.floor(Date.now() / 1000) + 240;
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce('token')
        .mockResolvedValueOnce('refresh')
        .mockResolvedValueOnce(String(expiresIn4Minutes));

      const result = await shouldRefreshToken();
      expect(result).toBe(true);
    });

    it('should return false when token expires after 5 minutes', async () => {
      const expiresIn10Minutes = Math.floor(Date.now() / 1000) + 600;
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce('token')
        .mockResolvedValueOnce('refresh')
        .mockResolvedValueOnce(String(expiresIn10Minutes));

      const result = await shouldRefreshToken();
      expect(result).toBe(false);
    });

    it('should return false when no tokens exist', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await shouldRefreshToken();
      expect(result).toBe(false);
    });
  });

  describe('getTokenExpiry', () => {
    it('should return expiry timestamp', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(String(mockTokens.expiresAt));

      const result = await getTokenExpiry();
      expect(result).toBe(mockTokens.expiresAt);
    });

    it('should return null when not found', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getTokenExpiry();
      expect(result).toBeNull();
    });

    it('should return null for invalid value', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue('invalid');

      const result = await getTokenExpiry();
      expect(result).toBeNull();
    });
  });

  describe('storeSessionData / getSessionData', () => {
    it('should store and retrieve session data', async () => {
      const sessionData = { tenantId: 'tenant-123', role: 'admin' };

      await storeSessionData(sessionData);

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'auth.session_data',
        JSON.stringify(sessionData)
      );
    });

    it('should retrieve parsed session data', async () => {
      const sessionData = { tenantId: 'tenant-123', role: 'admin' };
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(JSON.stringify(sessionData));

      const result = await getSessionData<typeof sessionData>();
      expect(result).toEqual(sessionData);
    });

    it('should return null when no session data exists', async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getSessionData();
      expect(result).toBeNull();
    });
  });
});
