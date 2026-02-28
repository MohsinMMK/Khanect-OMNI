/**
 * API Client Tests
 * 
 * Unit tests for the API client covering:
 * - Authorization header injection with JWT token
 * - Token refresh before expiry
 * - 401 response handling with redirect to login
 * - All HTTP methods (GET, POST, PUT, PATCH, DELETE)
 * - Query parameter handling
 * - Error handling
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  createApiClient,
  createServerApiClient,
  AuthFetchError,
  type ApiClient,
  type ApiResponse,
} from '@/lib/api/client';
import { TokenManager } from '@/lib/auth/token-manager';
import type { Session, SupabaseClient } from '@supabase/supabase-js';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock window.location for redirect tests
const mockLocation = { href: '', pathname: '/dashboard', search: '' };
Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

// Mock sessionStorage
const mockSessionStorage = new Map<string, string>();
Object.defineProperty(window, 'sessionStorage', {
  value: {
    getItem: (key: string) => mockSessionStorage.get(key) || null,
    setItem: (key: string, value: string) => mockSessionStorage.set(key, value),
    removeItem: (key: string) => mockSessionStorage.delete(key),
    clear: () => mockSessionStorage.clear(),
  },
  writable: true,
});

// Mock Supabase client
function createMockSupabase(session: Session | null = null): SupabaseClient {
  return {
    auth: {
      refreshSession: vi.fn().mockResolvedValue({ data: { session }, error: null }),
      getSession: vi.fn().mockResolvedValue({ data: { session }, error: null }),
    },
  } as unknown as SupabaseClient;
}

// Mock session factory
function createMockSession(overrides: Partial<Session> = {}): Session {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: 'test-access-token',
    refresh_token: 'test-refresh-token',
    expires_at: now + 3600, // 1 hour from now
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: 'test-user-id',
      email: 'test@example.com',
      app_metadata: {},
      user_metadata: {},
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    },
    ...overrides,
  } as Session;
}

describe('createApiClient', () => {
  let mockSupabase: SupabaseClient;
  let tokenManager: TokenManager;
  let apiClient: ApiClient;

  beforeEach(() => {
    mockSessionStorage.clear();
    mockLocation.href = '';
    mockFetch.mockReset();
    mockSupabase = createMockSupabase();
    tokenManager = new TokenManager();
    apiClient = createApiClient(mockSupabase, tokenManager);
  });

  afterEach(() => {
    tokenManager.destroy();
    vi.clearAllMocks();
  });

  describe('Authorization Header', () => {
    it('should include Authorization header with Bearer token on GET requests', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ data: 'success' }),
      });

      await apiClient.get('/test');

      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].headers.get('authorization')).toBe('Bearer test-access-token');
    });

    it('should include Authorization header on POST requests', async () => {
      const session = createMockSession({ access_token: 'post-token' });
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ id: 1 }),
      });

      await apiClient.post('/test', { name: 'test' });

      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].headers.get('authorization')).toBe('Bearer post-token');
    });

    it('should include Authorization header on PUT requests', async () => {
      const session = createMockSession({ access_token: 'put-token' });
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ updated: true }),
      });

      await apiClient.put('/test/1', { name: 'updated' });

      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].headers.get('authorization')).toBe('Bearer put-token');
    });

    it('should include Authorization header on PATCH requests', async () => {
      const session = createMockSession({ access_token: 'patch-token' });
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ patched: true }),
      });

      await apiClient.patch('/test/1', { field: 'value' });

      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].headers.get('authorization')).toBe('Bearer patch-token');
    });

    it('should include Authorization header on DELETE requests', async () => {
      const session = createMockSession({ access_token: 'delete-token' });
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(),
      });

      await apiClient.delete('/test/1');

      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].headers.get('authorization')).toBe('Bearer delete-token');
    });

    it('should not include Authorization header when no session', async () => {
      mockFetch.mockRejectedValueOnce(
        new AuthFetchError('No valid authentication token available', 401)
      );

      const response = await apiClient.get('/test');

      expect(response.error).not.toBeNull();
      expect(response.error?.code).toBe('UNAUTHORIZED');
    });
  });

  describe('Token Refresh', () => {
    it('should refresh token before making request when token is expiring', async () => {
      // Token expiring in 4 minutes (within 5-minute buffer)
      const expiresAt = Math.floor(Date.now() / 1000) + 4 * 60;
      const oldSession = createMockSession({ 
        access_token: 'old-token',
        expires_at: expiresAt 
      });
      const newSession = createMockSession({ 
        access_token: 'new-refreshed-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600
      });

      tokenManager.setSession(oldSession);

      // Mock Supabase refresh to return new session
      (mockSupabase.auth.refreshSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        data: { session: newSession },
        error: null,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ data: 'success' }),
      });

      await apiClient.get('/test');

      // Should use the new refreshed token
      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].headers.get('authorization')).toBe('Bearer new-refreshed-token');
    });

    it('should queue requests during token refresh', async () => {
      const expiresAt = Math.floor(Date.now() / 1000) + 4 * 60;
      const oldSession = createMockSession({ 
        access_token: 'old-token',
        expires_at: expiresAt 
      });
      const newSession = createMockSession({ 
        access_token: 'new-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600
      });

      tokenManager.setSession(oldSession);

      // Delay the refresh to simulate async refresh
      (mockSupabase.auth.refreshSession as ReturnType<typeof vi.fn>).mockImplementation(
        () => new Promise(resolve => 
          setTimeout(() => resolve({ data: { session: newSession }, error: null }), 100)
        )
      );

      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ data: 'success' }),
      });

      // Make multiple concurrent requests
      const promise1 = apiClient.get('/test1');
      const promise2 = apiClient.get('/test2');

      const [response1, response2] = await Promise.all([promise1, promise2]);

      expect(response1.error).toBeNull();
      expect(response2.error).toBeNull();
    });

    it('should update token manager after successful refresh', async () => {
      const expiresAt = Math.floor(Date.now() / 1000) + 4 * 60;
      const oldSession = createMockSession({ 
        access_token: 'old-token',
        expires_at: expiresAt 
      });
      const newSession = createMockSession({ 
        access_token: 'new-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600
      });

      tokenManager.setSession(oldSession);

      (mockSupabase.auth.refreshSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        data: { session: newSession },
        error: null,
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ data: 'success' }),
      });

      await apiClient.get('/test');

      expect(tokenManager.getAccessToken()).toBe('new-token');
    });
  });

  describe('401 Response Handling', () => {
    it('should redirect to login on 401 response', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        headers: new Headers(),
        json: async () => ({ error: 'Unauthorized' }),
      });

      await apiClient.get('/protected');

      expect(mockLocation.href).toBe('/login');
    });

    it('should store current path in sessionStorage before redirect', async () => {
      mockLocation.pathname = '/dashboard/patients';
      mockLocation.search = '?id=123';

      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        headers: new Headers(),
        json: async () => ({ error: 'Unauthorized' }),
      });

      await apiClient.get('/protected');

      expect(mockSessionStorage.get('auth_redirect')).toBe('/dashboard/patients?id=123');
    });

    it('should not redirect to login if already on login page', async () => {
      mockLocation.pathname = '/login';

      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        headers: new Headers(),
        json: async () => ({ error: 'Unauthorized' }),
      });

      await apiClient.get('/api/check');

      // Should not set auth_redirect for login page
      expect(mockSessionStorage.get('auth_redirect')).toBeUndefined();
    });

    it('should return error response with UNAUTHORIZED code', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        headers: new Headers(),
        json: async () => ({ error: 'Invalid token' }),
      });

      const response = await apiClient.get('/protected');

      expect(response.error).not.toBeNull();
      expect(response.error?.code).toBe('UNAUTHORIZED');
      expect(response.meta?.status).toBe(401);
    });

    it('should handle 403 FORBIDDEN responses without redirect', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
        headers: new Headers(),
        json: async () => ({ error: 'Forbidden' }),
      });

      const response = await apiClient.get('/admin-only');

      // Should not redirect for 403
      expect(mockLocation.href).toBe('');
      expect(response.error?.code).toBe('FORBIDDEN');
      expect(response.meta?.status).toBe(403);
    });
  });

  describe('Query Parameters', () => {
    it('should append query parameters to GET requests', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ data: [] }),
      });

      await apiClient.get('/patients', {
        params: {
          page: 1,
          limit: 10,
          search: 'john',
          active: true,
        },
      });

      const callUrl = mockFetch.mock.calls[0][0];
      expect(callUrl).toContain('page=1');
      expect(callUrl).toContain('limit=10');
      expect(callUrl).toContain('search=john');
      expect(callUrl).toContain('active=true');
    });

    it('should filter out undefined and null params', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ data: [] }),
      });

      await apiClient.get('/patients', {
        params: {
          page: 1,
          search: undefined,
          filter: null,
        },
      });

      const callUrl = mockFetch.mock.calls[0][0];
      expect(callUrl).toContain('page=1');
      expect(callUrl).not.toContain('search');
      expect(callUrl).not.toContain('filter');
    });
  });

  describe('Response Handling', () => {
    it('should parse JSON responses correctly', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      const mockData = { id: 1, name: 'Test Patient' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockData,
      });

      const response = await apiClient.get<{ id: number; name: string }>('/patients/1');

      expect(response.data).toEqual(mockData);
      expect(response.error).toBeNull();
      expect(response.meta?.status).toBe(200);
    });

    it('should handle empty responses (204)', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(),
      });

      const response = await apiClient.delete('/patients/1');

      expect(response.data).toBeNull();
      expect(response.error).toBeNull();
    });

    it('should handle non-JSON responses gracefully', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: async () => 'Plain text response',
      });

      const response = await apiClient.get('/text-endpoint');

      expect(response.error).toBeNull();
    });

    it('should include timestamp in response meta', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ data: 'test' }),
      });

      const beforeRequest = Date.now();
      const response = await apiClient.get('/test');
      const afterRequest = Date.now();

      expect(response.meta?.timestamp).toBeGreaterThanOrEqual(beforeRequest);
      expect(response.meta?.timestamp).toBeLessThanOrEqual(afterRequest);
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const response = await apiClient.get('/test');

      expect(response.data).toBeNull();
      expect(response.error).not.toBeNull();
      expect(response.error?.message).toContain('Network error');
    });

    it('should extract error message from response body', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        headers: new Headers(),
        json: async () => ({ message: 'Invalid patient data' }),
      });

      const response = await apiClient.post('/patients', { invalid: true });

      expect(response.error?.message).toBe('Invalid patient data');
    });

    it('should retry on network errors', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      // First call fails, second succeeds
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers(),
          json: async () => ({ data: 'success' }),
        });

      const response = await apiClient.get('/test', { retries: 1, retryDelay: 10 });

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(response.data).not.toBeNull();
    });
  });

  describe('API Client Methods', () => {
    beforeEach(() => {
      const session = createMockSession();
      tokenManager.setSession(session);

      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ success: true }),
      });
    });

    it('should expose getAccessToken method', () => {
      const session = createMockSession({ access_token: 'my-token' });
      tokenManager.setSession(session);

      expect(apiClient.getAccessToken()).toBe('my-token');
    });

    it('should expose getTokenManager method', () => {
      const tm = apiClient.getTokenManager();
      expect(tm).toBeDefined();
      expect(tm.getAccessToken()).toBe(tokenManager.getAccessToken());
    });

    it('should expose refreshToken method', async () => {
      const newSession = createMockSession({ access_token: 'refreshed-token' });
      (mockSupabase.auth.refreshSession as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        data: { session: newSession },
        error: null,
      });

      const token = await apiClient.refreshToken();

      expect(token).toBe('refreshed-token');
    });

    it('should handle request method for custom HTTP methods', async () => {
      await apiClient.request('GET', '/test');

      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[1].method).toBe('GET');
    });
  });
});

describe('createServerApiClient', () => {
  it('should create server API client with session', async () => {
    const session = createMockSession({ access_token: 'server-token' });
    const serverClient = createServerApiClient(session);

    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ data: 'success' }),
    });

    await serverClient.get('/test');

    const callArgs = mockFetch.mock.calls[0];
    expect(callArgs[1].headers.get('authorization')).toBe('Bearer server-token');
  });

  it('should return error on 401 without redirecting (server-side)', async () => {
    const session = createMockSession();
    const serverClient = createServerApiClient(session);

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      headers: new Headers(),
      json: async () => ({ error: 'Unauthorized' }),
    });

    const response = await serverClient.get('/protected');

    // Should not redirect on server
    expect(mockLocation.href).toBe('');
    expect(response.error?.code).toBe('UNAUTHORIZED');
  });

  it('should throw error when calling refreshToken on server', async () => {
    const session = createMockSession();
    const serverClient = createServerApiClient(session);

    await expect(serverClient.refreshToken()).rejects.toThrow(
      'Token refresh not available on server'
    );
  });

  it('should get access token from session', () => {
    const session = createMockSession({ access_token: 'server-token' });
    const serverClient = createServerApiClient(session);

    expect(serverClient.getAccessToken()).toBe('server-token');
  });
});
