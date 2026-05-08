// @ts-ignore
(globalThis as any).__DEV__ = true;

process.env.EXPO_PUBLIC_SUPABASE_URL = 'http://localhost:54321';
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import {
  storeGatewayTokens,
  getGatewayTokens,
  getValidAccessToken,
  refreshAccessToken,
  decodeJwtTenantId,
  buildAuthHeaders,
  getTokenStatus,
  clearTokens,
  hasValidTokens,
  handleUnauthorizedError,
  initializeFromSession,
  getTenantId,
  isAuthError,
  TokenError,
} from '../token';
import { clearTokens as clearTokensStorage } from '../token-storage';

// --- Mocks ---

vi.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
    select: vi.fn(),
  },
}));

vi.mock('react-native-web', () => ({
  Platform: {
    OS: 'ios',
    select: vi.fn(),
  },
}));

vi.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    setItemAsync: vi.fn((key: string, value: string) => {
      store.set(key, value);
      return Promise.resolve();
    }),
    getItemAsync: vi.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
    deleteItemAsync: vi.fn((key: string) => {
      store.delete(key);
      return Promise.resolve();
    }),
  };
});

const mockRefreshSessionFn = vi.hoisted(() => vi.fn());
const mockGetSessionFn = vi.hoisted(() => vi.fn());

vi.mock('../../supabase', () => ({
  supabase: {
    auth: {
      refreshSession: mockRefreshSessionFn,
      getSession: mockGetSessionFn,
    },
  },
}));

// --- Helpers ---

const mockRefreshSession = () => mockRefreshSessionFn;
const mockGetSession = () => mockGetSessionFn;

function makeJwt(payload: object): string {
  const header = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0';
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${payloadB64}.`;
}

// --- Setup ---

beforeEach(async () => {
  vi.clearAllMocks();
  await clearTokensStorage();
  process.env.EXPO_PUBLIC_APP_VERSION = '2.0.0';
});

// --- Tests ---

describe('storeGatewayTokens + getGatewayTokens', () => {
  it('stores and retrieves tokens with tenantId', async () => {
    const tokens = {
      accessToken: 'acc-1',
      refreshToken: 'ref-1',
      expiresAt: 2000,
      issuedAt: 1000,
      tenantId: 'tenant-123',
    };
    await storeGatewayTokens(tokens);
    const retrieved = await getGatewayTokens();
    expect(retrieved).toEqual(tokens);
  });

  it('round-trips without tenantId as undefined', async () => {
    const tokens = {
      accessToken: 'acc-2',
      refreshToken: 'ref-2',
      expiresAt: 2000,
      issuedAt: 1000,
    };
    await storeGatewayTokens(tokens as any);
    const retrieved = await getGatewayTokens();
    expect(retrieved).toEqual({
      accessToken: 'acc-2',
      refreshToken: 'ref-2',
      expiresAt: 2000,
      issuedAt: 1000,
      tenantId: undefined,
    });
  });
});

describe('decodeJwtTenantId', () => {
  it('extracts tenant_id from top-level claim', () => {
    const token = makeJwt({ sub: 'u1', tenant_id: 'tenant-abc' });
    expect(decodeJwtTenantId(token)).toBe('tenant-abc');
  });

  it('extracts tenant_id from app_metadata', () => {
    const token = makeJwt({ sub: 'u1', app_metadata: { tenant_id: 'tenant-def' } });
    expect(decodeJwtTenantId(token)).toBe('tenant-def');
  });

  it('returns null when tenant_id is absent', () => {
    const token = makeJwt({ sub: 'u1' });
    expect(decodeJwtTenantId(token)).toBeNull();
  });

  it('returns null for non-3-part token', () => {
    expect(decodeJwtTenantId('invalid')).toBeNull();
    expect(decodeJwtTenantId('a.b')).toBeNull();
  });

  it('returns null for invalid base64 payload', () => {
    expect(decodeJwtTenantId('eyJhbGciOiJub25lIn0.!!!.sig')).toBeNull();
  });
});

describe('getValidAccessToken', () => {
  it('returns existing token when valid', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'valid-token',
      refreshToken: 'ref',
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: 't1',
    });
    const token = await getValidAccessToken();
    expect(token).toBe('valid-token');
    expect(mockRefreshSession()).not.toHaveBeenCalled();
  });

  it('refreshes and returns new token when about to expire', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'old-token',
      refreshToken: 'old-ref',
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: 't1',
    });
    mockRefreshSession().mockResolvedValue({
      data: {
        session: {
          access_token: 'new-token',
          refresh_token: 'new-ref',
          expires_in: 3600,
        },
      },
      error: null,
    });
    const token = await getValidAccessToken();
    expect(token).toBe('new-token');
    expect(mockRefreshSession()).toHaveBeenCalledTimes(1);
  });

  it('throws TOKEN_EXPIRED when refresh fails', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'old-token',
      refreshToken: 'old-ref',
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: 't1',
    });
    mockRefreshSession().mockResolvedValue({
      data: { session: null },
      error: { message: 'refresh failed' },
    });
    const err = await getValidAccessToken().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TokenError);
    expect((err as TokenError).message).toBe('Session expired. Please sign in again.');
    expect((err as TokenError).code).toBe('TOKEN_EXPIRED');
    expect((err as TokenError).statusCode).toBe(401);
  });

  it('throws UNAUTHORIZED when no tokens exist', async () => {
    const err = await getValidAccessToken().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TokenError);
    expect((err as TokenError).code).toBe('UNAUTHORIZED');
    expect((err as TokenError).statusCode).toBe(401);
  });
});

describe('refreshAccessToken', () => {
  it('stores new tokens and preserves tenantId', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'old-acc',
      refreshToken: 'old-ref',
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: 'preserve-me',
    });
    mockRefreshSession().mockResolvedValue({
      data: {
        session: {
          access_token: 'new-acc',
          refresh_token: 'new-ref',
          expires_in: 3600,
        },
      },
      error: null,
    });
    const result = await refreshAccessToken();
    expect(result).toBe(true);
    expect(mockRefreshSession()).toHaveBeenCalledTimes(1);
    const stored = await getGatewayTokens();
    expect(stored?.accessToken).toBe('new-acc');
    expect(stored?.refreshToken).toBe('new-ref');
    expect(stored?.tenantId).toBe('preserve-me');
  });

  it('singleton gate: 10 parallel calls result in 1 refresh', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'old-acc',
      refreshToken: 'old-ref',
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: 't1',
    });
    let callCount = 0;
    mockRefreshSession().mockImplementation(() => {
      callCount++;
      return Promise.resolve({
        data: {
          session: {
            access_token: 'parallel-acc',
            refresh_token: 'parallel-ref',
            expires_in: 3600,
          },
        },
        error: null,
      });
    });
    const results = await Promise.all(Array.from({ length: 10 }, () => refreshAccessToken()));
    expect(callCount).toBe(1);
    expect(results).toEqual(Array(10).fill(true));
    const stored = await getGatewayTokens();
    expect(stored?.accessToken).toBe('parallel-acc');
  });

  it('returns false and clears tokens on refresh error', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'old-acc',
      refreshToken: 'old-ref',
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: 't1',
    });
    mockRefreshSession().mockResolvedValue({
      data: { session: null },
      error: { message: 'network error' },
    });
    const result = await refreshAccessToken();
    expect(result).toBe(false);
    expect(await getGatewayTokens()).toBeNull();
  });

  it('returns false and clears tokens on exception', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'old-acc',
      refreshToken: 'old-ref',
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: 't1',
    });
    mockRefreshSession().mockRejectedValue(new Error('boom'));
    const result = await refreshAccessToken();
    expect(result).toBe(false);
    expect(await getGatewayTokens()).toBeNull();
  });
});

describe('buildAuthHeaders', () => {
  it('returns Authorization header and client context, no X-Tenant-ID', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'hdr-token',
      refreshToken: 'ref',
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: 't1',
    });
    const headers = await buildAuthHeaders();
    expect(headers).toEqual({
      Authorization: 'Bearer hdr-token',
      'X-Client-Platform': 'ios',
      'X-Client-Version': '2.0.0',
    });
    expect(headers).not.toHaveProperty('X-Tenant-ID');
  });
});

describe('getTokenStatus', () => {
  it('returns no-token state when empty', async () => {
    const status = await getTokenStatus();
    expect(status).toEqual({
      hasTokens: false,
      isExpired: true,
      expiresInSeconds: null,
      tenantId: null,
    });
  });

  it('returns valid state for future expiry', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: 'tenant-x',
    });
    const status = await getTokenStatus();
    expect(status.hasTokens).toBe(true);
    expect(status.isExpired).toBe(false);
    expect(status.expiresInSeconds).toBeGreaterThanOrEqual(3598);
    expect(status.expiresInSeconds).toBeLessThanOrEqual(3600);
    expect(status.tenantId).toBe('tenant-x');
  });

  it('returns expired state for past expiry', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: now - 100,
      issuedAt: now - 200,
      tenantId: 'tenant-y',
    });
    const status = await getTokenStatus();
    expect(status.hasTokens).toBe(true);
    expect(status.isExpired).toBe(true);
    expect(status.expiresInSeconds).toBeLessThan(0);
    expect(status.tenantId).toBe('tenant-y');
  });
});

describe('clearTokens', () => {
  it('removes all stored tokens', async () => {
    await storeGatewayTokens({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: 2000,
      issuedAt: 1000,
      tenantId: 't1',
    });
    await clearTokens();
    expect(await getGatewayTokens()).toBeNull();
  });
});

describe('hasValidTokens', () => {
  it('returns true for tokens with comfortable expiry', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: 't1',
    });
    expect(await hasValidTokens()).toBe(true);
  });

  it('returns false for tokens expiring within 60s', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: now + 30,
      issuedAt: now,
      tenantId: 't1',
    });
    expect(await hasValidTokens()).toBe(false);
  });

  it('returns false when no tokens', async () => {
    expect(await hasValidTokens()).toBe(false);
  });
});

describe('handleUnauthorizedError', () => {
  it('delegates to refreshAccessToken', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: 't1',
    });
    mockRefreshSession().mockResolvedValue({
      data: {
        session: {
          access_token: 'refreshed',
          refresh_token: 'refreshed-ref',
          expires_in: 3600,
        },
      },
      error: null,
    });
    const result = await handleUnauthorizedError();
    expect(result).toBe(true);
    expect(mockRefreshSession()).toHaveBeenCalledTimes(1);
  });
});

describe('getTenantId', () => {
  it('returns stored tenantId', async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: 'tenant-zz',
    });
    expect(await getTenantId()).toBe('tenant-zz');
  });

  it('returns null when no tokens', async () => {
    expect(await getTenantId()).toBeNull();
  });
});

describe('initializeFromSession', () => {
  it('stores tokens from supabase session including tenantId', async () => {
    const now = Math.floor(Date.now() / 1000);
    mockGetSession().mockResolvedValue({
      data: {
        session: {
          access_token: 'sess-acc',
          refresh_token: 'sess-ref',
          expires_in: 7200,
          user: {
            user_metadata: { tenant_id: 'sess-tenant' },
          },
        },
      },
    });
    await initializeFromSession();
    const stored = await getGatewayTokens();
    expect(stored?.accessToken).toBe('sess-acc');
    expect(stored?.refreshToken).toBe('sess-ref');
    expect(stored?.tenantId).toBe('sess-tenant');
    expect(stored?.expiresAt).toBeGreaterThanOrEqual(now + 7190);
    expect(stored?.expiresAt).toBeLessThanOrEqual(now + 7200);
  });

  it('does nothing when session is missing', async () => {
    mockGetSession().mockResolvedValue({
      data: { session: null },
    });
    await initializeFromSession();
    expect(await getGatewayTokens()).toBeNull();
  });
});

describe('isAuthError', () => {
  it('returns true for TOKEN_EXPIRED', () => {
    expect(isAuthError(new TokenError('x', 'TOKEN_EXPIRED'))).toBe(true);
  });
  it('returns true for UNAUTHORIZED', () => {
    expect(isAuthError(new TokenError('x', 'UNAUTHORIZED'))).toBe(true);
  });
  it('returns true for REFRESH_FAILED', () => {
    expect(isAuthError(new TokenError('x', 'REFRESH_FAILED'))).toBe(true);
  });
  it('returns false for other TokenError codes', () => {
    expect(isAuthError(new TokenError('x', 'NETWORK_ERROR'))).toBe(false);
  });
  it('returns false for non-TokenError', () => {
    expect(isAuthError(new Error('random'))).toBe(false);
  });
});
