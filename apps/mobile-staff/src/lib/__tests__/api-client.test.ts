/**
 * API Client Tests
 * 
 * Tests for the authenticated API client with JWT handling,
 * token refresh, and 401 logout behavior.
 */

import { api, apiRequest, TokenError } from '../api/client';
import * as tokenModule from '../auth/token';

// Mock the token module
jest.mock('../auth/token', () => ({
  getValidAccessToken: jest.fn(),
  refreshAccessToken: jest.fn(),
  getTenantId: jest.fn(),
  isAuthError: jest.fn(),
  handleUnauthorizedError: jest.fn(),
  TokenError: class TokenError extends Error {
    constructor(
      message: string,
      public readonly code: string,
      public readonly statusCode?: number
    ) {
      super(message);
      this.name = 'TokenError';
    }
  },
}));

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(),
  addEventListener: jest.fn(),
}));

import NetInfo from '@react-native-community/netinfo';

// Mock Platform
jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

describe('API Client', () => {
  const mockAccessToken = 'test-access-token';
  const mockTenantId = 'tenant-123';

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default network state (online)
    (NetInfo.fetch as jest.Mock).mockResolvedValue({ isConnected: true });
    
    // Default token state
    (tokenModule.getValidAccessToken as jest.Mock).mockResolvedValue(mockAccessToken);
    (tokenModule.getTenantId as jest.Mock).mockResolvedValue(mockTenantId);
    (tokenModule.handleUnauthorizedError as jest.Mock).mockResolvedValue(false);
    
    // Reset fetch mock
    global.fetch = jest.fn();
  });

  describe('apiRequest', () => {
    it('should include Authorization header with Bearer token', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: 'success' }),
      });

      await apiRequest('GET', '/test');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: `Bearer ${mockAccessToken}`,
          }),
        })
      );
    });

    it('should include X-Tenant-ID header when tenant is set', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: 'success' }),
      });

      await apiRequest('GET', '/test');

      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].headers['X-Tenant-ID']).toBe(mockTenantId);
    });

    it('should handle successful response', async () => {
      const mockData = { id: '1', name: 'Test' };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: mockData }),
      });

      const result = await apiRequest('GET', '/test');
      expect(result.data).toEqual(mockData);
    });

    it('should retry with new token on 401 and refresh succeeds', async () => {
      // First call returns 401
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: async () => ({ error: { message: 'Unauthorized' } }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ data: 'success' }),
        });

      // Token refresh succeeds
      (tokenModule.handleUnauthorizedError as jest.Mock).mockResolvedValueOnce(true);
      (tokenModule.getValidAccessToken as jest.Mock)
        .mockResolvedValueOnce(mockAccessToken)
        .mockResolvedValueOnce('new-refreshed-token');

      const result = await apiRequest('GET', '/test');

      expect(tokenModule.handleUnauthorizedError).toHaveBeenCalled();
      expect(global.fetch).toHaveBeenCalledTimes(2);
      expect(result.data).toBe('success');
    });

    it('should throw TokenError on 401 when refresh fails', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ error: { message: 'Unauthorized' } }),
      });

      (tokenModule.handleUnauthorizedError as jest.Mock).mockResolvedValueOnce(false);

      await expect(apiRequest('GET', '/test')).rejects.toThrow(TokenError);
    });

    it('should throw TokenError on 403 Forbidden', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ error: { message: 'Access denied' } }),
      });

      await expect(apiRequest('GET', '/test')).rejects.toThrow(TokenError);
    });

    it('should throw error when offline', async () => {
      (NetInfo.fetch as jest.Mock).mockResolvedValueOnce({ isConnected: false });

      await expect(apiRequest('GET', '/test')).rejects.toThrow(TokenError);
    });

    it('should handle network timeout', async () => {
      (global.fetch as jest.Mock).mockImplementationOnce(() => 
        new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Network request failed')), 100);
        })
      );

      await expect(apiRequest('GET', '/test', undefined, { timeout: 50 })).rejects.toThrow();
    });

    it('should support skipAuth option', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: 'public' }),
      });

      await apiRequest('GET', '/public', undefined, { skipAuth: true });

      expect(tokenModule.getValidAccessToken).not.toHaveBeenCalled();
    });

    it('should send JSON body for POST requests', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: 'created' }),
      });

      const body = { name: 'Test', value: 123 };
      await apiRequest('POST', '/test', body);

      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].body).toBe(JSON.stringify(body));
      expect(callArgs[1].headers['Content-Type']).toBe('application/json');
    });

    it('should handle FormData without setting Content-Type', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: 'uploaded' }),
      });

      const formData = new FormData();
      formData.append('file', 'test');

      await apiRequest('POST', '/upload', formData);

      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].body).toBe(formData);
      expect(callArgs[1].headers['Content-Type']).toBeUndefined();
    });
  });

  describe('api helper methods', () => {
    it('api.get should make GET request', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: [] }),
      });

      await api.get('/items');
      
      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].method).toBe('GET');
    });

    it('api.post should make POST request', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: {} }),
      });

      await api.post('/items', { name: 'test' });
      
      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].method).toBe('POST');
    });

    it('api.patch should make PATCH request', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: {} }),
      });

      await api.patch('/items/1', { name: 'updated' });
      
      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].method).toBe('PATCH');
    });

    it('api.put should make PUT request', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: {} }),
      });

      await api.put('/items/1', { name: 'replaced' });
      
      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].method).toBe('PUT');
    });

    it('api.delete should make DELETE request', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: null }),
      });

      await api.delete('/items/1');
      
      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      expect(callArgs[1].method).toBe('DELETE');
    });
  });

  describe('error handling', () => {
    it('should parse API error response', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          error: {
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
            details: { field: 'email' },
          },
        }),
      });

      try {
        await apiRequest('POST', '/test', {});
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(TokenError);
        expect((error as TokenError).message).toBe('Invalid input');
      }
    });

    it('should handle non-JSON error responses', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: async () => 'Internal Server Error',
        json: async () => { throw new Error('Invalid JSON'); },
      });

      try {
        await apiRequest('GET', '/test');
        fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(TokenError);
      }
    });
  });

  describe('requiresReAuthentication', () => {
    it('should return true for auth errors', () => {
      const authError = new TokenError('Session expired', 'TOKEN_EXPIRED', 401);
      (tokenModule.isAuthError as jest.Mock).mockReturnValue(true);

      const { requiresReAuthentication } = require('../api/client');
      expect(requiresReAuthentication(authError)).toBe(true);
    });
  });
});
