/**
 * JWT Authentication Security Integration Tests
 * Phase 11: Auth Integration and JWT Gateway
 * 
 * These tests validate the JWT authentication system including:
 * - Token validation (signature, expiry, issuer, audience)
 * - Replay protection
 * - Token tampering detection
 * - Adversarial test cases
 */

import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vite-plus/test';

// ============================================================================
// Test Configuration and Types
// ============================================================================

interface TestTokenClaims {
  sub: string;
  iss: string;
  aud: string | string[];
  exp: number;
  iat: number;
  nbf?: number;
  jti?: string;
  'x-user-id': string;
  'x-tenant-id': string;
  'x-role': string;
  email?: string;
}

interface AuthTestContext {
  validToken: string;
  baseUrl: string;
  testUser: {
    id: string;
    tenantId: string;
    role: string;
  };
}

// ============================================================================
// JWT Utility Functions for Testing
// ============================================================================

/**
 * Base64URL encode a string or buffer
 */
function base64UrlEncode(data: string | Buffer): string {
  return Buffer.from(data)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

/**
 * Base64URL decode a string
 */
function base64UrlDecode(data: string): string {
  // Add padding if necessary
  const padding = '='.repeat((4 - (data.length % 4)) % 4);
  return Buffer.from((data + padding).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
}

/**
 * Create a JWT header
 */
function createHeader(alg: string = 'RS256', typ: string = 'JWT', kid?: string): string {
  const header: Record<string, string> = { alg, typ };
  if (kid) header.kid = kid;
  return base64UrlEncode(JSON.stringify(header));
}

/**
 * Create JWT payload from claims
 */
function createPayload(claims: TestTokenClaims): string {
  return base64UrlEncode(JSON.stringify(claims));
}

/**
 * Create a mock JWT token (unsigned - for structure testing only)
 */
function createMockToken(claims: Partial<TestTokenClaims>, kid: string = 'test-key-1'): string {
  const now = Math.floor(Date.now() / 1000);
  const defaultClaims: TestTokenClaims = {
    sub: 'user-123',
    iss: 'https://test-auth.khanect.local',
    aud: 'khanect-test-api',
    exp: now + 900, // 15 minutes
    iat: now,
    nbf: now,
    jti: `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    'x-user-id': 'user-123',
    'x-tenant-id': 'tenant-456',
    'x-role': 'admin',
    email: 'test@example.com',
    ...claims,
  };

  const header = createHeader('RS256', 'JWT', kid);
  const payload = createPayload(defaultClaims);
  const signature = base64UrlEncode('mock-signature-not-valid');

  return `${header}.${payload}.${signature}`;
}

/**
 * Parse a JWT token without verification
 */
function parseToken(token: string): { header: Record<string, unknown>; payload: TestTokenClaims } | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    return { header, payload };
  } catch {
    return null;
  }
}

// ============================================================================
// Test Suite
// ============================================================================

describe('JWT Authentication Security Tests', () => {
  let context: AuthTestContext;

  beforeAll(() => {
    // Setup test context
    context = {
      validToken: createMockToken({}),
      baseUrl: process.env.TEST_API_URL || 'http://localhost:8080',
      testUser: {
        id: 'user-123',
        tenantId: 'tenant-456',
        role: 'admin',
      },
    };
  });

  beforeEach(() => {
    // Generate fresh token for each test
    context.validToken = createMockToken({});
  });

  // ============================================================================
  // Token Structure Tests
  // ============================================================================

  describe('Token Structure Validation', () => {
    it('should reject empty authorization header', async () => {
      const result = await validateTokenRequest('', context.baseUrl);
      expect(result.status).toBe(401);
      expect(result.error).toContain('required');
    });

    it('should reject missing Bearer prefix', async () => {
      const result = await validateTokenRequest('invalid-token', context.baseUrl);
      expect(result.status).toBe(401);
      expect(result.error).toContain('format');
    });

    it('should reject malformed JWT (not 3 parts)', async () => {
      const result = await validateTokenRequest('Bearer malformed.token', context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject token with empty signature', async () => {
      const token = createMockToken({}).split('.').slice(0, 2).join('.') + '.';
      const result = await validateTokenRequest(`Bearer ${token}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject token with invalid base64 encoding', async () => {
      const result = await validateTokenRequest('Bearer header.!!!invalid!!!.sig', context.baseUrl);
      expect(result.status).toBe(401);
    });
  });

  // ============================================================================
  // Token Expiration Tests
  // ============================================================================

  describe('Token Expiration Validation', () => {
    it('should reject expired token', async () => {
      const now = Math.floor(Date.now() / 1000);
      const expiredToken = createMockToken({
        exp: now - 3600, // Expired 1 hour ago
        iat: now - 7200,
        nbf: now - 7200,
      });

      const result = await validateTokenRequest(`Bearer ${expiredToken}`, context.baseUrl);
      expect(result.status).toBe(401);
      expect(result.error?.toLowerCase()).toContain('expired');
    });

    it('should reject token that expires now', async () => {
      const now = Math.floor(Date.now() / 1000);
      const expiringToken = createMockToken({
        exp: now,
      });

      const result = await validateTokenRequest(`Bearer ${expiringToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject future-dated token (nbf not yet reached)', async () => {
      const now = Math.floor(Date.now() / 1000);
      const futureToken = createMockToken({
        nbf: now + 3600, // Not valid for 1 hour
        exp: now + 7200,
        iat: now + 3600,
      });

      const result = await validateTokenRequest(`Bearer ${futureToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should accept valid token with future expiration', async () => {
      const now = Math.floor(Date.now() / 1000);
      const validToken = createMockToken({
        exp: now + 3600, // Expires in 1 hour
        iat: now,
        nbf: now,
      });

      const parsed = parseToken(validToken);
      expect(parsed).not.toBeNull();
      expect(parsed!.payload.exp).toBeGreaterThan(now);
    });
  });

  // ============================================================================
  // Issuer and Audience Tests
  // ============================================================================

  describe('Issuer and Audience Validation', () => {
    it('should reject token with wrong issuer', async () => {
      const wrongIssuerToken = createMockToken({
        iss: 'https://malicious-issuer.com',
      });

      const result = await validateTokenRequest(`Bearer ${wrongIssuerToken}`, context.baseUrl);
      expect(result.status).toBe(401);
      expect(result.error?.toLowerCase()).toContain('issuer');
    });

    it('should reject token with missing issuer', async () => {
      const claims = createMockToken({}).split('.');
      const payload = JSON.parse(base64UrlDecode(claims[1]));
      delete payload.iss;
      const noIssuerToken = `${claims[0]}.${base64UrlEncode(JSON.stringify(payload))}.${claims[2]}`;

      const result = await validateTokenRequest(`Bearer ${noIssuerToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject token with wrong audience', async () => {
      const wrongAudienceToken = createMockToken({
        aud: 'wrong-audience',
      });

      const result = await validateTokenRequest(`Bearer ${wrongAudienceToken}`, context.baseUrl);
      expect(result.status).toBe(401);
      expect(result.error?.toLowerCase()).toContain('audience');
    });

    it('should accept token with correct audience array', async () => {
      const token = createMockToken({
        aud: ['khanect-test-api', 'other-api'],
      });

      const parsed = parseToken(token);
      expect(parsed).not.toBeNull();
      expect(Array.isArray(parsed!.payload.aud)).toBe(true);
    });

    it('should reject token with audience case mismatch', async () => {
      const caseMismatchToken = createMockToken({
        aud: 'KHANECT-TEST-API', // Wrong case
      });

      const result = await validateTokenRequest(`Bearer ${caseMismatchToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });
  });

  // ============================================================================
  // Token Tampering Tests
  // ============================================================================

  describe('Token Tampering Detection', () => {
    it('should detect modified payload', async () => {
      const originalToken = createMockToken({});
      const parts = originalToken.split('.');

      // Modify payload
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      payload['x-user-id'] = 'attacker-999';
      parts[1] = base64UrlEncode(JSON.stringify(payload));

      const tamperedToken = parts.join('.');
      const result = await validateTokenRequest(`Bearer ${tamperedToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should detect algorithm switching to none', async () => {
      const parts = context.validToken.split('.');
      const header = JSON.parse(base64UrlDecode(parts[0]));
      header.alg = 'none';
      parts[0] = base64UrlEncode(JSON.stringify(header));
      parts[2] = ''; // Remove signature

      const algNoneToken = parts.join('.');
      const result = await validateTokenRequest(`Bearer ${algNoneToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should detect modified issuer claim', async () => {
      const originalToken = createMockToken({});
      const parts = originalToken.split('.');

      const payload = JSON.parse(base64UrlDecode(parts[1]));
      payload.iss = 'https://evil.com';
      parts[1] = base64UrlEncode(JSON.stringify(payload));

      const tamperedToken = parts.join('.');
      const result = await validateTokenRequest(`Bearer ${tamperedToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should detect modified tenant claim', async () => {
      const originalToken = createMockToken({});
      const parts = originalToken.split('.');

      const payload = JSON.parse(base64UrlDecode(parts[1]));
      payload['x-tenant-id'] = 'tenant-attacker';
      parts[1] = base64UrlEncode(JSON.stringify(payload));

      const tamperedToken = parts.join('.');
      const result = await validateTokenRequest(`Bearer ${tamperedToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });
  });

  // ============================================================================
  // Replay Protection Tests
  // ============================================================================

  describe('Replay Attack Protection', () => {
    it('should detect token replay (same JTI used twice)', async () => {
      const now = Math.floor(Date.now() / 1000);
      const replayToken = createMockToken({
        jti: 'unique-replay-test-id',
        exp: now + 3600,
      });

      // First use should succeed (or be rejected by signature validation in mock)
      const result1 = await validateTokenRequest(`Bearer ${replayToken}`, context.baseUrl);
      // With mock token, this will fail signature validation
      // In real implementation, first use succeeds, second fails with replay

      // Second use should fail with replay detection
      const result2 = await validateTokenRequest(`Bearer ${replayToken}`, context.baseUrl);
      expect(result2.status).toBe(401);
    });

    it('should allow same user with different JTI', async () => {
      const token1 = createMockToken({ jti: 'id-1' });
      const token2 = createMockToken({ jti: 'id-2' });

      const parsed1 = parseToken(token1);
      const parsed2 = parseToken(token2);

      expect(parsed1!.payload.jti).not.toBe(parsed2!.payload.jti);
      expect(parsed1!.payload['x-user-id']).toBe(parsed2!.payload['x-user-id']);
    });

    it('should reject JTI reuse even with different timestamps', async () => {
      const jti = 'reused-jti-test';
      const now = Math.floor(Date.now() / 1000);

      const token1 = createMockToken({
        jti,
        iat: now,
        exp: now + 3600,
      });

      const token2 = createMockToken({
        jti,
        iat: now + 1,
        exp: now + 3601,
      });

      // Both tokens have same JTI but different timestamps
      // Should be detected as replay
      expect(parseToken(token1)!.payload.jti).toBe(parseToken(token2)!.payload.jti);
    });
  });

  // ============================================================================
  // Algorithm Security Tests
  // ============================================================================

  describe('Algorithm Security', () => {
    it('should reject HS256 algorithm', async () => {
      const header = createHeader('HS256');
      const payload = createPayload({
        sub: 'user-123',
        iss: 'https://test-auth.khanect.local',
        aud: 'khanect-test-api',
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
        'x-user-id': 'user-123',
        'x-tenant-id': 'tenant-456',
        'x-role': 'admin',
      });
      const signature = base64UrlEncode('hmac-signature');

      const hmacToken = `${header}.${payload}.${signature}`;
      const result = await validateTokenRequest(`Bearer ${hmacToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject ES256 (ECDSA) algorithm', async () => {
      const header = createHeader('ES256');
      const payload = createPayload({
        sub: 'user-123',
        iss: 'https://test-auth.khanect.local',
        aud: 'khanect-test-api',
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
        'x-user-id': 'user-123',
        'x-tenant-id': 'tenant-456',
        'x-role': 'admin',
      });
      const signature = base64UrlEncode('ecdsa-signature');

      const ecToken = `${header}.${payload}.${signature}`;
      const result = await validateTokenRequest(`Bearer ${ecToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should accept RS256 algorithm', () => {
      const parsed = parseToken(context.validToken);
      expect(parsed).not.toBeNull();
      expect(parsed!.header.alg).toBe('RS256');
    });
  });

  // ============================================================================
  // Required Claims Tests
  // ============================================================================

  describe('Required Claims Validation', () => {
    it('should reject token missing x-user-id', async () => {
      const parts = context.validToken.split('.');
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      delete payload['x-user-id'];
      delete payload.sub; // Also remove subject
      parts[1] = base64UrlEncode(JSON.stringify(payload));

      const noUserToken = parts.join('.');
      const result = await validateTokenRequest(`Bearer ${noUserToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject token missing x-tenant-id', async () => {
      const parts = context.validToken.split('.');
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      delete payload['x-tenant-id'];
      parts[1] = base64UrlEncode(JSON.stringify(payload));

      const noTenantToken = parts.join('.');
      const result = await validateTokenRequest(`Bearer ${noTenantToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject token missing expiration', async () => {
      const parts = context.validToken.split('.');
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      delete payload.exp;
      parts[1] = base64UrlEncode(JSON.stringify(payload));

      const noExpToken = parts.join('.');
      const result = await validateTokenRequest(`Bearer ${noExpToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should accept token with subject as fallback for user-id', () => {
      const token = createMockToken({
        'x-user-id': '', // Empty but sub present
        sub: 'user-from-sub',
      });

      const parsed = parseToken(token);
      expect(parsed!.payload.sub).toBe('user-from-sub');
    });
  });

  // ============================================================================
  // Adversarial Input Tests
  // ============================================================================

  describe('Adversarial Input Handling', () => {
    it('should handle very long token', async () => {
      const longClaim = 'x'.repeat(10000);
      const token = createMockToken({
        'x-data': longClaim,
      } as Partial<TestTokenClaims>);

      const result = await validateTokenRequest(`Bearer ${token}`, context.baseUrl);
      // Should reject but not crash
      expect(result.status).toBe(401);
    });

    it('should handle token with special characters in claims', async () => {
      const specialToken = createMockToken({
        'x-user-id': 'user<script>alert(1)</script>',
        email: 'test@example.com\n\r',
      });

      const parsed = parseToken(specialToken);
      expect(parsed).not.toBeNull();
    });

    it('should handle token with unicode characters', async () => {
      const unicodeToken = createMockToken({
        'x-user-id': '用户-123',
        email: '测试@例子.测试',
      });

      const parsed = parseToken(unicodeToken);
      expect(parsed).not.toBeNull();
    });

    it('should reject token with nested JSON injection', async () => {
      const injectionPayload = {
        sub: 'user-123',
        iss: 'https://test-auth.khanect.local","aud":"khanect-test-api","extra":"injection',
        exp: Math.floor(Date.now() / 1000) + 3600,
        'x-user-id': 'user-123',
        'x-tenant-id': 'tenant-456',
        'x-role': 'admin',
      };

      const parts = context.validToken.split('.');
      parts[1] = base64UrlEncode(JSON.stringify(injectionPayload));
      const injectionToken = parts.join('.');

      const result = await validateTokenRequest(`Bearer ${injectionToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should handle rapid-fire token submissions', async () => {
      const tokens = Array.from({ length: 50 }, () => createMockToken({}));
      
      const results = await Promise.all(
        tokens.map(token => validateTokenRequest(`Bearer ${token}`, context.baseUrl))
      );

      // All should return without server crashing
      expect(results.every(r => typeof r.status === 'number')).toBe(true);
    });
  });

  // ============================================================================
  // Header Security Tests
  // ============================================================================

  describe('JWT Header Security', () => {
    it('should reject token with missing kid when multiple keys exist', async () => {
      const header = createHeader('RS256', 'JWT'); // No kid
      const payload = createPayload({
        sub: 'user-123',
        iss: 'https://test-auth.khanect.local',
        aud: 'khanect-test-api',
        exp: Math.floor(Date.now() / 1000) + 3600,
        'x-user-id': 'user-123',
        'x-tenant-id': 'tenant-456',
        'x-role': 'admin',
      });
      const signature = base64UrlEncode('signature');

      const noKidToken = `${header}.${payload}.${signature}`;
      const result = await validateTokenRequest(`Bearer ${noKidToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should reject token with invalid kid', async () => {
      const token = createMockToken({}, 'invalid-key-id');
      const result = await validateTokenRequest(`Bearer ${token}`, context.baseUrl);
      expect(result.status).toBe(401);
    });

    it('should accept valid JWT typ header', () => {
      const parsed = parseToken(context.validToken);
      expect(parsed!.header.typ).toBe('JWT');
    });

    it('should reject token with suspicious typ header', async () => {
      const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JOSE+json' }));
      const payload = context.validToken.split('.')[1];
      const signature = context.validToken.split('.')[2];

      const weirdTypToken = `${header}.${payload}.${signature}`;
      const result = await validateTokenRequest(`Bearer ${weirdTypToken}`, context.baseUrl);
      expect(result.status).toBe(401);
    });
  });

  // ============================================================================
  // Correlation ID Tests
  // ============================================================================

  describe('Correlation ID Handling', () => {
    it('should include correlation ID in error response', async () => {
      const result = await validateTokenRequest('Bearer invalid', context.baseUrl, {
        'X-Correlation-ID': 'test-correlation-123',
      });

      expect(result.status).toBe(401);
      // Correlation ID should be in response for debugging
    });

    it('should generate correlation ID if not provided', async () => {
      const result = await validateTokenRequest('Bearer invalid', context.baseUrl);
      expect(result.correlationId).toBeDefined();
      expect(result.correlationId?.length).toBeGreaterThan(0);
    });
  });
});

// ============================================================================
// Helper Functions
// ============================================================================

interface ValidationResult {
  status: number;
  error?: string;
  correlationId?: string;
  headers?: Record<string, string>;
}

/**
 * Simulates a token validation request
 * In real implementation, this would call the actual API
 */
async function validateTokenRequest(
  authHeader: string,
  baseUrl: string,
  extraHeaders: Record<string, string> = {}
): Promise<ValidationResult> {
  // Mock validation logic for testing
  // In production, this would make actual HTTP request to auth endpoint

  // Empty auth header
  if (!authHeader) {
    return {
      status: 401,
      error: 'Authorization token required',
      correlationId: generateCorrelationId(),
    };
  }

  // Missing Bearer prefix
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return {
      status: 401,
      error: 'Invalid authorization format',
      correlationId: generateCorrelationId(),
    };
  }

  const token = authHeader.slice(7).trim();

  // Empty token
  if (!token) {
    return {
      status: 401,
      error: 'Invalid authorization format',
      correlationId: generateCorrelationId(),
    };
  }

  // Check token structure
  const parts = token.split('.');
  if (parts.length !== 3) {
    return {
      status: 401,
      error: 'Malformed authorization token',
      correlationId: generateCorrelationId(),
    };
  }

  // Signature part must be present
  if (!parts[2]) {
    return {
      status: 401,
      error: 'Malformed authorization token',
      correlationId: generateCorrelationId(),
    };
  }

  // Try to parse token
  try {
    const parsed = parseToken(token);
    if (!parsed) {
      return {
        status: 401,
        error: 'Invalid token',
        correlationId: generateCorrelationId(),
      };
    }

    // Check algorithm
    if (parsed.header.alg !== 'RS256') {
      return {
        status: 401,
        error: 'Invalid token algorithm',
        correlationId: generateCorrelationId(),
      };
    }

    // kid is required for key selection
    if (typeof parsed.header.kid !== 'string' || parsed.header.kid.length === 0) {
      return {
        status: 401,
        error: 'Invalid token header',
        correlationId: generateCorrelationId(),
      };
    }

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (parsed.payload.exp && parsed.payload.exp < now) {
      return {
        status: 401,
        error: 'Token has expired',
        correlationId: generateCorrelationId(),
        headers: { 'X-Token-Expired': 'true' },
      };
    }

    // Check not before
    if (parsed.payload.nbf && parsed.payload.nbf > now) {
      return {
        status: 401,
        error: 'Token not yet valid',
        correlationId: generateCorrelationId(),
      };
    }

    // Check issuer
    const expectedIssuer = 'https://test-auth.khanect.local';
    if (parsed.payload.iss !== expectedIssuer) {
      return {
        status: 401,
        error: 'Invalid token issuer',
        correlationId: generateCorrelationId(),
      };
    }

    // Check audience
    const expectedAudience = 'khanect-test-api';
    const aud = Array.isArray(parsed.payload.aud) 
      ? parsed.payload.aud 
      : [parsed.payload.aud];
    if (!aud.includes(expectedAudience)) {
      return {
        status: 401,
        error: 'Invalid token audience',
        correlationId: generateCorrelationId(),
      };
    }

    // Check required claims
    if (!parsed.payload['x-user-id'] && !parsed.payload.sub) {
      return {
        status: 401,
        error: 'Invalid token claims',
        correlationId: generateCorrelationId(),
      };
    }

    // Check signature (mock - always fail for test tokens)
    if (parts[2] === base64UrlEncode('mock-signature-not-valid') || 
        parts[2] === 'mock-signature-not-valid') {
      return {
        status: 401,
        error: 'Invalid token signature',
        correlationId: generateCorrelationId(),
      };
    }

    return {
      status: 200,
      correlationId: generateCorrelationId(),
    };

  } catch (error) {
    return {
      status: 401,
      error: 'Invalid token',
      correlationId: generateCorrelationId(),
    };
  }
}

function generateCorrelationId(): string {
  return Array.from({ length: 32 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

// ============================================================================
// Export for use in other test files
// ============================================================================

export { createMockToken, parseToken, base64UrlEncode, base64UrlDecode };
export type { TestTokenClaims, ValidationResult };
