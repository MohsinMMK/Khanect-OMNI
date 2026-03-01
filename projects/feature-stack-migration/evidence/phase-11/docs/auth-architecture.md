# Auth System Architecture

> **Project:** Khanect Omni Health - Stack Migration Program  
> **Phase:** 11 - Auth Integration And JWT Gateway  
> **Document:** Architecture Overview  
> **Date:** 2026-02-28

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Overview](#system-overview)
3. [Auth Flow Diagrams](#auth-flow-diagrams)
4. [Component Interactions](#component-interactions)
5. [Token Lifecycle](#token-lifecycle)
6. [Security Controls](#security-controls)
7. [Trust Boundaries](#trust-boundaries)
8. [Data Flow](#data-flow)

---

## Executive Summary

The Khanect Omni Health authentication system is a JWT-based multi-tenant architecture that integrates Supabase Auth (GoTrue) with an Encore.ts API gateway. The system provides secure authentication for web and mobile clients with enterprise-grade security controls including replay protection, clock skew tolerance, and comprehensive audit logging.

### Design Principles

1. **Zero Trust**: Every request is authenticated and authorized
2. **Defense in Depth**: Multiple security layers (JWT validation, RBAC, RLS)
3. **Tenant Isolation**: Strict separation of tenant data at all layers
4. **Fail Closed**: Authentication failures deny access by default
5. **Audit Everything**: All auth events are logged immutably

---

## System Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├───────────────┬───────────────────────────────┬─────────────────────────────┤
│   Web App     │      Patient Mobile           │       Staff Mobile          │
│  (Next.js)    │      (Expo/React Native)      │      (Expo/React Native)    │
│               │                               │                             │
│ • Browser     │  • Secure Storage             │  • Secure Storage           │
│   cookies     │    (Keychain/Keystore)        │    (Keychain/Keystore)      │
│ • HttpOnly    │  • Background refresh         │  • Background refresh       │
│   storage     │  • Biometric auth             │  • Barcode scanning         │
└───────┬───────┴───────────────┬───────────────┴─────────────────────────────┘
        │                       │
        └───────────────────────┘
                    │
                    ▼ HTTPS
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GATEWAY LAYER                                      │
│                         (Encore.ts + Edge)                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   CORS/     │  │    JWT      │  │   Tenant    │  │    Rate     │        │
│  │   WAF       │─▶│ Verification│─▶│  Context    │─▶│   Limiter   │        │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘        │
│        │                │                │                │                 │
│        └────────────────┴────────────────┴────────────────┘                 │
│                              │                                              │
│                              ▼                                              │
│                    ┌─────────────────┐                                      │
│                    │  Auth Context   │  {actor_id, tenant_id, role_slugs,   │
│                    │   Injection     │   is_super_admin, session_id}        │
│                    └─────────────────┘                                      │
└─────────────────────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SERVICE LAYER                                       │
│                        (Encore.ts Backend)                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │  Auth    │ │ Patients │ │Appointments│ │  Tasks   │ │  ABDM    │          │
│  │ Service  │ │ Service  │ │  Service   │ │ Service  │ │ Service  │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────┐       │
│  │                     RBAC Enforcement                             │       │
│  │  • Role-based access control                                     │       │
│  │  • Resource ownership checks                                     │       │
│  │  • Consent-aware authorization                                   │       │
│  └─────────────────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌───────────────┐  ┌───────────────┐                │
│  │  Supabase Auth   │  │    Redis      │  │   Postgres    │                │
│  │    (GoTrue)      │  │   (Redis)     │  │  (Supabase)   │                │
│  │                  │  │               │  │               │                │
│  │ • User storage   │  │ • Replay      │  │ • Tenant data │                │
│  │ • JWT issuance   │  │   protection  │  │ • RLS policies│                │
│  │ • MFA handling   │  │ • Rate limit  │  │ • Audit logs  │                │
│  └──────────────────┘  └───────────────┘  └───────────────┘                │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Auth Flow Diagrams

### 1. User Login Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Web as Web/Mobile Client
    participant GW as API Gateway
    participant SA as Supabase Auth
    participant Red as Redis
    participant BS as Backend Service
    participant DB as PostgreSQL

    User->>Web: Enter credentials
    Web->>GW: POST /auth/login<br/>{email, password}
    
    GW->>SA: Forward credentials
    SA->>SA: Validate credentials
    SA->>SA: Check MFA requirement
    
    alt MFA Required
        SA-->>Web: 403 + MFA challenge
        User->>Web: Enter MFA code
        Web->>SA: Verify MFA code
        SA->>SA: Validate TOTP/SMS
    end
    
    SA->>SA: Generate JWT + Refresh Token
    SA->>DB: Store session
    SA-->>GW: {access_token, refresh_token, user}
    
    GW->>Red: Cache token metadata<br/>(jti, exp, tenant_id)
    
    GW-->>Web: 200 + Set-Cookie headers
    Web->>Web: Store tokens securely
    Web-->>User: Authenticated
```

### 2. Authenticated Request Flow

```mermaid
sequenceDiagram
    autonumber
    participant Client as Web/Mobile Client
    participant GW as API Gateway
    participant Red as Redis
    participant JWKS as JWKS Endpoint
    participant BS as Backend Service
    participant DB as PostgreSQL

    Client->>Client: Attach Authorization: Bearer <token>
    Client->>GW: API Request + Headers
    
    GW->>GW: Extract JWT from header
    
    alt Replay Protection Enabled
        GW->>Red: Check jti in used_tokens
        Red-->>GW: Token status
        
        alt Token Already Used
            GW-->>Client: 401 Unauthorized (replay detected)
        end
        
        GW->>Red: Store jti with TTL
    end
    
    GW->>GW: Parse JWT header (get kid)
    GW->>JWKS: Fetch signing key (cached)
    JWKS-->>GW: JWK Set
    
    GW->>GW: Verify signature
    GW->>GW: Validate claims
    Note over GW: Validate: iss, aud, exp, nbf, iat
    
    alt Clock Skew Check
        GW->>GW: Check |now - iat| < skew
    end
    
    GW->>GW: Build Auth Context
    Note over GW: {actor_id, tenant_id,<br/>role_slugs, is_super_admin}
    
    GW->>BS: Forward request + Auth Context
    BS->>BS: Apply RBAC checks
    BS->>DB: Query with RLS
    DB-->>BS: Filtered results
    BS-->>GW: Response
    GW-->>Client: 200 + Data
```

### 3. Token Refresh Flow

```mermaid
sequenceDiagram
    autonumber
    participant Client as Web/Mobile Client
    participant GW as API Gateway
    participant SA as Supabase Auth
    participant Red as Redis
    participant DB as PostgreSQL

    Client->>Client: Detect token expiry (exp claim)
    Client->>GW: POST /auth/refresh<br/>{refresh_token}
    
    GW->>Red: Check rate limit (refresh count)
    
    alt Rate Limit Exceeded
        Red-->>GW: 429 Too Many Requests
        GW-->>Client: 429 + Retry-After
    end
    
    GW->>SA: Exchange refresh token
    SA->>DB: Validate refresh token
    
    alt Token Revoked
        SA-->>GW: 401 Token revoked
        GW-->>Client: 401 (re-authenticate required)
    end
    
    SA->>SA: Rotate refresh token
    SA->>DB: Invalidate old token
    SA->>DB: Store new token
    SA->>SA: Generate new access token
    
    SA-->>GW: {access_token, refresh_token}
    GW->>Red: Update token cache
    GW-->>Client: 200 + New tokens
    
    Client->>Client: Update secure storage
    Client->>Client: Retry queued requests
```

### 4. Logout/Session Revocation Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as Web/Mobile Client
    participant GW as API Gateway
    participant SA as Supabase Auth
    participant Red as Redis
    participant DB as PostgreSQL

    User->>Client: Click logout
    Client->>GW: POST /auth/logout<br/>Authorization: Bearer <token>
    
    GW->>GW: Verify token
    GW->>SA: Revoke session
    SA->>DB: Delete session record
    SA->>DB: Invalidate refresh tokens
    
    GW->>Red: Add jti to revoked list<br/>(TTL = token remaining expiry)
    
    GW-->>Client: 204 No Content
    Client->>Client: Clear secure storage
    Client->>Client: Clear memory
    
    alt Global Logout (all sessions)
        SA->>DB: Revoke all user sessions
        GW->>Red: Add all user jtis to blocklist
    end
```

---

## Component Interactions

### Auth Gateway Middleware

```typescript
// services/backend/auth/middleware.ts
interface AuthMiddlewareConfig {
  // Token validation
  jwtSecret: string;
  issuer: string;
  audience: string;
  
  // Security controls
  replayProtection: boolean;
  clockSkewSeconds: number;
  
  // Rate limiting
  rateLimitEnabled: boolean;
  rateLimitWindow: number;
  rateLimitMax: number;
}

interface AuthContext {
  actorId: string;           // User UUID from JWT sub
  tenantId: string;          // Resolved from profile
  roleSlugs: string[];       // Resolved roles
  isSuperAdmin: boolean;     // Super admin flag
  sessionId: string;         // Session tracking
  correlationId: string;     // Request correlation
  permissions: string[];     // Resolved permissions
  iat: number;               // Token issued at
  exp: number;               // Token expires at
}

// Middleware flow
async function authMiddleware(
  request: Request,
  config: AuthMiddlewareConfig
): Promise<AuthContext> {
  // 1. Extract token
  const token = extractBearerToken(request);
  
  // 2. Replay protection
  if (config.replayProtection) {
    await checkReplayProtection(token.jti);
  }
  
  // 3. Verify signature
  const key = await getSigningKey(token.header.kid);
  const payload = verifyJwtSignature(token, key);
  
  // 4. Validate claims
  validateClaims(payload, config);
  
  // 5. Clock skew check
  checkClockSkew(payload.iat, config.clockSkewSeconds);
  
  // 6. Build context
  const context = await buildAuthContext(payload);
  
  // 7. RBAC check (if route requires specific roles)
  await checkRouteAccess(context, request.route);
  
  return context;
}
```

### Service-to-Service Authentication

```mermaid
sequenceDiagram
    participant BS1 as Backend Service A
    participant GW as Auth Gateway
    participant STS as Token Service
    participant BS2 as Backend Service B

    BS1->>BS1: Need to call Service B
    BS1->>STS: Request service token<br/>{service: "service-a", scope: "read:patients"}
    
    STS->>STS: Validate service identity
    STS->>STS: Generate short-lived JWT (5 min)
    STS-->>BS1: {access_token}
    
    BS1->>GW: Call Service B<br/>Authorization: Bearer <service-token>
    GW->>GW: Validate service token
    GW->>GW: Extract delegated context
    GW->>BS2: Forward with service context
    BS2->>BS2: Process request
    BS2-->>GW: Response
    GW-->>BS1: Response
```

---

## Token Lifecycle

### Token States

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Issued  │────▶│  Active  │────▶│ Expired  │────▶│ Refreshed│
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │                                │
                      ▼                                │
                 ┌──────────┐                         │
                 │ Revoked  │─────────────────────────┘
                 └──────────┘
                      │
                      ▼
                 ┌──────────┐
                 │ Blocklist│
                 └──────────┘
```

### State Definitions

| State | Description | Transition Triggers |
|-------|-------------|---------------------|
| **Issued** | Token just created by Supabase Auth | Login, refresh, MFA success |
| **Active** | Token valid and usable for API calls | Normal operation |
| **Expired** | Token past `exp` claim | Time-based expiry |
| **Refreshed** | New token issued, old token still in grace period | Token refresh flow |
| **Revoked** | Token explicitly invalidated | Logout, security incident, admin action |
| **Blocklist** | Token added to Redis blocklist | Immediate rejection |

### Token Expiry Handling

```typescript
// Token lifecycle management
interface TokenLifecycle {
  // Access token: 1 hour
  accessTokenExpiry: 3600;
  
  // Refresh token: 7 days with rotation
  refreshTokenExpiry: 604800;
  
  // Grace period for old tokens during refresh
  refreshGracePeriod: 30;
  
  // Blocklist TTL matches token remaining expiry
  blocklistTTL: (exp: number) => number;
}

// Client-side handling
class TokenManager {
  private refreshBuffer = 300; // Refresh 5 min before expiry
  
  async getValidToken(): Promise<string> {
    const token = await this.getStoredToken();
    
    if (this.isExpiringSoon(token.exp)) {
      return this.refreshToken();
    }
    
    if (this.isExpired(token.exp)) {
      return this.refreshToken();
    }
    
    return token.access_token;
  }
  
  private isExpiringSoon(exp: number): boolean {
    return (exp - Date.now() / 1000) < this.refreshBuffer;
  }
}
```

---

## Security Controls

### JWT Validation Matrix

| Check | Implementation | Failure Action |
|-------|----------------|----------------|
| **Signature** | RS256/HS256 verification | 401 Unauthorized |
| **Issuer (iss)** | Must match `SUPABASE_URL` | 401 Unauthorized |
| **Audience (aud)** | Must match `authenticated` | 401 Unauthorized |
| **Expiry (exp)** | Must be in future | 401 Unauthorized + refresh prompt |
| **Not Before (nbf)** | Must be in past | 401 Unauthorized |
| **Issued At (iat)** | Within clock skew window | 401 Unauthorized |
| **Key ID (kid)** | Must exist in JWKS | 401 Unauthorized |
| **Token ID (jti)** | Not in replay cache | 401 Unauthorized (replay) |

### Replay Protection

```typescript
// services/backend/auth/replay-protection.ts
interface ReplayProtectionConfig {
  enabled: boolean;
  redisUrl: string;
  keyPrefix: string;
  defaultTTL: number;
}

async function checkReplayProtection(
  jti: string,
  config: ReplayProtectionConfig
): Promise<void> {
  const key = `${config.keyPrefix}:${jti}`;
  
  // Check if token was previously used
  const exists = await redis.get(key);
  
  if (exists) {
    // Replay attack detected
    await audit.log({
      event: 'replay_attack_detected',
      jti,
      severity: 'high',
      action: 'blocked'
    });
    
    throw new AuthError('REPLAY_DETECTED', 'Token has been used before');
  }
  
  // Mark token as used
  await redis.setex(key, config.defaultTTL, 'used');
}
```

### Clock Skew Tolerance

```typescript
// Clock skew validation
function checkClockSkew(
  iat: number,
  exp: number,
  toleranceSeconds: number = 300
): void {
  const now = Math.floor(Date.now() / 1000);
  
  // Check issued-at is not in the future (with tolerance)
  if (iat > now + toleranceSeconds) {
    throw new AuthError('CLOCK_SKEW', 
      'Token issued in the future - check server clock');
  }
  
  // Check expiry is not too far in the past (with tolerance)
  if (exp < now - toleranceSeconds) {
    throw new AuthError('TOKEN_EXPIRED',
      'Token expired beyond tolerance window');
  }
}
```

### Rate Limiting

| Rate Limit | Window | Scope | Action |
|------------|--------|-------|--------|
| Login attempts | 5 min | Per IP | 429 after 30 attempts |
| Token refresh | 5 min | Per user | 429 after 150 attempts |
| Password reset | 1 hour | Per email | 429 after 5 attempts |
| MFA challenge | 5 min | Per user | 429 after 10 attempts |

---

## Trust Boundaries

### Boundary Definitions

```
┌─────────────────────────────────────────────────────────────────┐
│                        UNTRUSTED ZONE                           │
│  (Public Internet - Client browsers, mobile devices)            │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Browser   │  │   Mobile    │  │  External   │             │
│  │    Apps     │  │    Apps     │  │   APIs      │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ HTTPS + mTLS
┌─────────────────────────────────────────────────────────────────┐
│                      GATEWAY TRUST BOUNDARY                     │
│  (Cloudflare/Edge - TLS termination, WAF, DDoS protection)      │
├─────────────────────────────────────────────────────────────────┤
│  • TLS 1.3 termination                                          │
│  • WAF rules                                                    │
│  • DDoS protection                                              │
│  • Geographic filtering                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     AUTH GATEWAY BOUNDARY                       │
│  (Encore.ts - JWT verification, context injection)              │
├─────────────────────────────────────────────────────────────────┤
│  • JWT signature verification                                   │
│  • Claim validation                                             │
│  • Replay protection                                            │
│  • Rate limiting                                                │
│  • Auth context building                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ Auth Context
┌─────────────────────────────────────────────────────────────────┐
│                    SERVICE TRUST BOUNDARY                       │
│  (Backend Services - RBAC enforcement, business logic)          │
├─────────────────────────────────────────────────────────────────┤
│  • Role-based access control                                    │
│  • Resource ownership checks                                    │
│  • Consent validation                                           │
│  • Audit logging                                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ RLS Context
┌─────────────────────────────────────────────────────────────────┐
│                      DATA TRUST BOUNDARY                        │
│  (PostgreSQL - Row-Level Security, tenant isolation)            │
├─────────────────────────────────────────────────────────────────┤
│  • RLS policies enforced                                        │
│  • Tenant isolation                                             │
│  • Audit triggers                                               │
│  • Encryption at rest                                           │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow Security

| Boundary | Input Validation | Output Encoding | Auth Check |
|----------|------------------|-----------------|------------|
| Gateway | JWT structure, signature | Headers, context injection | JWT validation |
| Service | Schema validation (Zod) | JSON serialization | RBAC, ownership |
| Database | Type constraints, RLS | Query results | RLS policies |

---

## Data Flow

### Authentication Data Flow

```
┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  User   │────▶│   Client    │────▶│   Gateway   │────▶│   Supabase  │
│         │     │             │     │             │     │    Auth     │
└─────────┘     └─────────────┘     └─────────────┘     └──────┬──────┘
                                                               │
                              ┌────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Token Payload  │
                    ├─────────────────┤
                    │ {               │
                    │   sub: user_id, │
                    │   aud: "auth",  │
                    │   iss: url,     │
                    │   iat: timestamp│
                    │   exp: expiry,  │
                    │   jti: token_id │
                    │ }               │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │    Redis    │    │   Backend   │    │   Client    │
   │   (Cache)   │    │   (Context) │    │  (Storage)  │
   ├─────────────┤    ├─────────────┤    ├─────────────┤
   │ jti:ttl     │    │ actor_id    │    │ access_token│
   │ rate:count  │    │ tenant_id   │    │ refresh_token
   └─────────────┘    │ role_slugs  │    └─────────────┘
                      │ permissions │
                      └─────────────┘
```

### Context Propagation

```typescript
// Context propagation through request lifecycle
interface RequestContext {
  // From JWT (verified)
  auth: {
    actorId: string;
    sessionId: string;
    iat: number;
    exp: number;
  };
  
  // From profile resolution
  tenant: {
    id: string;
    slug: string;
    settings: TenantSettings;
  };
  
  // From role resolution
  authorization: {
    roles: string[];
    permissions: string[];
    isSuperAdmin: boolean;
  };
  
  // Request metadata
  request: {
    correlationId: string;
    ipAddress: string;
    userAgent: string;
    timestamp: string;
  };
}

// Propagation chain
// Gateway → Middleware → Service → Database (RLS)
```

---

## Security Checklist

### Implementation Verification

- [x] JWT signature verification with RS256
- [x] Issuer and audience validation
- [x] Token expiry and not-before checks
- [x] Clock skew tolerance (5 minutes)
- [x] Replay protection with Redis
- [x] Rate limiting on auth endpoints
- [x] Secure token storage (httpOnly cookies / Keychain)
- [x] Refresh token rotation
- [x] Session revocation capability
- [x] Audit logging for all auth events

### Operational Security

- [x] JWT secret rotation procedure
- [x] Emergency session revocation runbook
- [x] Replay attack response procedure
- [x] Clock skew monitoring
- [x] Failed auth attempt alerting
- [x] Token usage analytics

---

## Related Documents

- [API Reference](./api-reference.md)
- [Developer Guide](./developer-guide.md)
- [Auth Failures Runbook](../runbooks/auth-failures.md)
- [Emergency Revocation Runbook](../runbooks/emergency-revocation.md)
- [Supabase Auth Configuration](../../phase-07/EVID-P07-supabase-auth-config-20260227.md)

---

**Document Owner:** Platform Security Team  
**Review Date:** 2026-03-28  
**Version:** 1.0.0
