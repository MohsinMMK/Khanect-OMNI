/**
 * API Client Integration Tests - Phase 22
 * 
 * Tests for API client integration including:
 * - Request/response handling
 * - Token refresh on 401
 * - Error handling
 * - Query parameter building
 * - Retry logic
 * 
 * @module test/integration/api
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createApiClient, createServerApiClient, AuthFetchError } from '@/lib/api/client';
import type { SupabaseClient } from '@supabase/supabase-js';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Create mock Supabase client
const createMockSupabase = (session: { access_token: string; refresh_token: string } | null = null): SupabaseClient => {
  return {
    auth: {
      refreshSession: vi.fn().mockResolvedValue({ 
        data: { session: session ? { ...session, expires_at: Date.now() / 1000 + 3600 } : null }, 
        error: null 
      }),
      getSession: vi.fn().mockResolvedValue({ 
        data: { session: session ? { ...session, expires_at: Date.now() / 1000 + 3600 } : null }, 
        error: null 
      }),
    },
  } as unknown as SupabaseClient;
};

// Create a mock JWT token
function createMockToken(payload: Record<string, unknown> = {}, exp: number = Math.floor(Date.now() / 1000) + 3600): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({ 
    sub: 'user_123', 
    exp,
    ...payload,
  }));
  const signature = btoa('mock-signature');
  return `${header}.${body}.${signature}`;
}

describe('API Client Integration', () => {
  const mockToken = createMockToken();
  
  beforeEach(() => {
    mockFetch.mockReset();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Basic HTTP Methods', () => {
    it('should make GET request with auth header', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ data: 'test' }),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.get('/test');

      expect(response.data).toEqual({ data: 'test' });
      expect(response.error).toBeNull();
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/v1/test',
        expect.objectContaining({
          method: 'GET',
          headers: expect.any(Headers),
        })
      );
      
      const callArgs = mockFetch.mock.calls[0];
      const headers = callArgs[1].headers as Headers;
      expect(headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
    });

    it('should make POST request with body', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ id: '123', name: 'Test' }),
      });

      const api = createApiClient(mockSupabase);
      const requestBody = { name: 'Test' };
      const response = await api.post('/items', requestBody);

      expect(response.data).toEqual({ id: '123', name: 'Test' });
      
      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].body).toBe(JSON.stringify(requestBody));
      expect(callArgs[1].headers.get('Content-Type')).toBe('application/json');
    });

    it('should make PUT request with body', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ updated: true }),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.put('/items/123', { name: 'Updated' });

      expect(response.data).toEqual({ updated: true });
      expect(mockFetch.mock.calls[0][1].method).toBe('PUT');
    });

    it('should make PATCH request with body', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ patched: true }),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.patch('/items/123', { status: 'active' });

      expect(response.data).toEqual({ patched: true });
      expect(mockFetch.mock.calls[0][1].method).toBe('PATCH');
    });

    it('should make DELETE request', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.delete('/items/123');

      expect(response.error).toBeNull();
      expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
    });
  });

  describe('Query Parameters', () => {
    it('should build URL with query parameters', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({}),
      });

      const api = createApiClient(mockSupabase);
      await api.get('/items', {
        params: {
          page: 1,
          limit: 20,
          search: 'test',
          active: true,
          tags: ['a', 'b', 'c'],
        }
      });

      const url = mockFetch.mock.calls[0][0] as string;
      expect(url).toContain('page=1');
      expect(url).toContain('limit=20');
      expect(url).toContain('search=test');
      expect(url).toContain('active=true');
      expect(url).toContain('tags=a');
      expect(url).toContain('tags=b');
      expect(url).toContain('tags=c');
    });

    it('should skip undefined and null parameters', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({}),
      });

      const api = createApiClient(mockSupabase);
      await api.get('/items', {
        params: {
          search: 'test',
          undefined: undefined,
          null: null,
        }
      });

      const url = mockFetch.mock.calls[0][0] as string;
      expect(url).toContain('search=test');
      expect(url).not.toContain('undefined');
      expect(url).not.toContain('null=');
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 error', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ code: 'NOT_FOUND', message: 'Item not found' }),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.get('/items/999');

      expect(response.data).toBeNull();
      expect(response.error).not.toBeNull();
      expect(response.error?.code).toBe('NOT_FOUND');
      expect(response.meta.status).toBe(404);
    });

    it('should handle 500 error', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ code: 'INTERNAL_ERROR', message: 'Server error' }),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.get('/items');

      expect(response.data).toBeNull();
      expect(response.error?.code).toBe('INTERNAL_ERROR');
    });

    it('should handle network error', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const api = createApiClient(mockSupabase);
      const response = await api.get('/items');

      expect(response.data).toBeNull();
      expect(response.error?.code).toBe('NETWORK_ERROR');
    });

    it('should handle validation error (422)', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 422,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ 
          code: 'VALIDATION_ERROR', 
          message: 'Invalid input',
          details: { name: 'Required field' }
        }),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.post('/items', { name: '' });

      expect(response.error?.code).toBe('VALIDATION_ERROR');
      expect(response.error?.details).toEqual({ name: 'Required field' });
    });
  });

  describe('Token Refresh on 401', () => {
    it('should refresh token on 401 and retry', async () => {
      const newToken = createMockToken({ sub: 'user_123' });
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      // Mock refreshSession to return new token
      mockSupabase.auth.refreshSession = vi.fn().mockResolvedValue({
        data: { 
          session: { 
            access_token: newToken, 
            refresh_token: 'new_refresh',
            expires_at: Math.floor(Date.now() / 1000) + 3600,
          } 
        },
        error: null,
      });
      
      // First call returns 401, second succeeds
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          headers: new Headers(),
          json: async () => ({ code: 'UNAUTHORIZED' }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ 'content-type': 'application/json' }),
          json: async () => ({ data: 'success' }),
        });

      const api = createApiClient(mockSupabase);
      const response = await api.get('/items');

      expect(mockSupabase.auth.refreshSession).toHaveBeenCalled();
      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(response.data).toEqual({ data: 'success' });
    });

    it('should redirect to login when refresh fails', async () => {
      // Mock window.location
      const originalLocation = window.location;
      Object.defineProperty(window, 'location', {
        value: { href: '' },
        writable: true,
      });
      
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockSupabase.auth.refreshSession = vi.fn().mockResolvedValue({
        data: { session: null },
        error: new Error('Refresh failed'),
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        headers: new Headers(),
        json: async () => ({ code: 'UNAUTHORIZED' }),
      });

      const api = createApiClient(mockSupabase);
      await api.get('/items');

      expect(window.location.href).toBe('/login');
      
      // Restore location
      Object.defineProperty(window, 'location', {
        value: originalLocation,
        writable: true,
      });
    });
  });

  describe('Server API Client', () => {
    it('should make request with server session', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ server: 'data' }),
      });

      const serverSession = {
        access_token: mockToken,
        refresh_token: 'refresh_123',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'user_123' },
      };

      const api = createServerApiClient(serverSession as any);
      const response = await api.get('/server-data');

      expect(response.data).toEqual({ server: 'data' });
      
      const callArgs = mockFetch.mock.calls[0];
      const headers = callArgs[1].headers as Headers;
      expect(headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
    });

    it('should handle missing session', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ code: 'UNAUTHORIZED' }),
      });

      const api = createServerApiClient(null);
      const response = await api.get('/data');

      // Server client should not have auth header but make the request
      expect(response.error?.code).toBe('UNAUTHORIZED');
    });
  });

  describe('Request Metadata', () => {
    it('should include request ID from response headers', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 
          'content-type': 'application/json',
          'x-request-id': 'req_123'
        }),
        json: async () => ({ data: 'test' }),
      });

      const api = createApiClient(mockSupabase);
      const response = await api.get('/test');

      expect(response.meta.requestId).toBe('req_123');
    });

    it('should include timestamp in response meta', async () => {
      const mockSupabase = createMockSupabase({ 
        access_token: mockToken, 
        refresh_token: 'refresh_123' 
      });
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ data: 'test' }),
      });

      const before = Date.now();
      const api = createApiClient(mockSupabase);
      const response = await api.get('/test');
      const after = Date.now();

      expect(response.meta.timestamp).toBeGreaterThanOrEqual(before);
      expect(response.meta.timestamp).toBeLessThanOrEqual(after);
    });
  });
});
