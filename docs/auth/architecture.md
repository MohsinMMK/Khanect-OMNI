# Auth Architecture Documentation

## Phase 11: Auth Integration And JWT Gateway

This document describes the authentication architecture for the Khanect Omni Health platform, implemented as part of Phase 11 of the Stack Migration Program.

---

## Overview

The authentication system provides secure JWT-based authentication with the following key features:

- **JWT Token Verification** with RS256 signing
- **Token Refresh Mechanism** with single-use refresh tokens
- **Replay Protection** to prevent token reuse attacks
- **Multi-tenant Context Isolation** for healthcare data separation
- **Comprehensive Observability** with metrics, logging, and alerting
- **Privacy-compliant Logging** that masks PII/PHI

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Request                            │
│  Authorization: Bearer <access_token>                            │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Auth Middleware Layer                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Extract     │  │ Parse       │  │ Verify Token            │  │
│  │ Bearer      │─▶│ JWT         │─▶│ (Signature + Claims)    │  │
│  │ Token       │  │ Structure   │  │                         │  │
│  └─────────────┘  └─────────────┘  └──────────┬──────────────┘  │
└───────────────────────────────────────────────┼─────────────────┘
                                                │
                                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Token Verifier                                │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │  1. Extract Key ID (kid) from header                     │     │
│  │  2. Fetch JWKS from Supabase (cached)                    │     │
│  │  3. Convert JWK to RSA Public Key                        │     │
│  │  4. Verify RS256 signature                               │     │
│  │  5. Validate claims (iss, aud, exp, nbf, iat)           │     │
│  │  6. Check for token replay (jti)                         │     │
│  └─────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Security Validator                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Validate    │  │ Check       │  │ Extract Custom          │  │
│  │ Issuer/Aud  │─▶│ Clock Skew  │─▶│ Claims (user/tenant)    │  │
│  │             │  │ Tolerance   │  │                         │  │
│  └─────────────┘  └─────────────┘  └──────────┬──────────────┘  │
└───────────────────────────────────────────────┼─────────────────┘
                                                │
                                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    User Context Injection                        │
│                                                                  │
│   Context Values Set:                                            │
│   - user_id:      "user-xxx"                                     │
│   - tenant_id:    "tenant-yyy"                                   │
│   - token_id:     "jti-zzz"                                      │
│   - correlation_id: "corr-abc"                                   │
│   - authenticated_at: timestamp                                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Protected API Handler                         │
│                                                                  │
│   Handler can access:                                            │
│   - auth.GetUserID(ctx)         → User identification            │
│   - auth.GetTenantID(ctx)       → Tenant isolation               │
│   - auth.GetClaims(ctx)         → Full JWT claims                │
│   - auth.IsAuthenticated(ctx)   → Auth check                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Token Lifecycle

### Access Token

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Issued     │────────▶│    Valid     │────────▶│   Expired    │
│  (15 min)    │         │   (use)      │         │  (refresh)   │
└──────────────┘         └──────────────┘         └──────┬───────┘
                                                         │
                                                         ▼
                                               ┌──────────────────┐
                                               │  Refresh Token   │
                                               │  (exchange)      │
                                               └────────┬─────────┘
                                                        │
                                                        ▼
                                               ┌──────────────────┐
                                               │  New Token Pair  │
                                               │  (access +       │
                                               │   refresh)       │
                                               └──────────────────┘
```

### Refresh Token Properties

- **TTL**: 7 days
- **Usage**: Single-use (rotating refresh tokens)
- **Storage**: Hashed in database with metadata
- **Revocation**: Immediate via revocation endpoint
- **Family Detection**: Reuse detection for security

---

## JWT Structure

### Header
```json
{
  "alg": "RS256",
  "typ": "JWT",
  "kid": "key-id-123"
}
```

### Claims (Payload)
```json
{
  "sub": "user-uuid",
  "iss": "https://project.supabase.co",
  "aud": ["authenticated"],
  "iat": 1704067200,
  "exp": 1704068100,
  "nbf": 1704067200,
  "jti": "unique-token-id",
  "x-user-id": "user-uuid",
  "x-tenant-id": "tenant-uuid",
  "x-role": "admin",
  "email": "user@example.com"
}
```

### Custom Claims

| Claim | Description | Example |
|-------|-------------|---------|
| `x-user-id` | User identifier | `"user-123"` |
| `x-tenant-id` | Tenant/hospital ID | `"tenant-456"` |
| `x-role` | User role | `"admin"`, `"provider"`, `"patient"` |

---

## Security Features

### 1. Token Verification Layers

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: Structure Validation                                │
│ - JWT format (3 base64url parts)                            │
│ - Header parsing (alg, typ, kid)                            │
└──────────────────────┬──────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: Signature Verification                              │
│ - RS256 algorithm only (no "none")                          │
│ - JWKS key lookup by kid                                    │
│ - RSA signature validation                                  │
└──────────────────────┬──────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 3: Claims Validation                                   │
│ - Issuer matching                                           │
│ - Audience validation                                       │
│ - Time-based claims (exp, nbf, iat)                         │
│ - Clock skew tolerance (±5 minutes)                         │
└──────────────────────┬──────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 4: Replay Protection                                   │
│ - JTI (token ID) uniqueness check                           │
│ - Redis/in-memory cache for seen tokens                     │
│ - TTL-based cache cleanup                                   │
└─────────────────────────────────────────────────────────────┘
```

### 2. Replay Protection

```go
// Check if token has been used before
isReplay, err := replayCache.IsReplay(ctx, jti)
if isReplay {
    // Alert security team
    // Reject request
}

// Mark as used for future checks
replayCache.MarkUsed(ctx, jti, ttl)
```

### 3. Clock Skew Tolerance

```go
// Configured tolerance: 5 minutes
expValid := now.Before(exp.Add(clockSkewTolerance))
nbfValid := now.After(nbf.Add(-clockSkewTolerance))
```

---

## Multi-Tenant Isolation

### Tenant Context Extraction

Every authenticated request has a tenant context:

```go
func ProtectedHandler(ctx context.Context, req Request) Response {
    tenantID := auth.GetTenantID(ctx)
    userID := auth.GetUserID(ctx)
    
    // All database queries must include tenant_id filter
    data := db.Query("SELECT * FROM patients WHERE tenant_id = ?", tenantID)
    
    return Response{Data: data}
}
```

### Tenant Enforcement

```go
// Middleware ensures tenant context exists
if err := auth.RequireTenant(ctx); err != nil {
    return authError(401, "Tenant context required")
}
```

---

## Key Components

### 1. TokenVerifier (`verifier.go`)

Responsible for:
- JWKS fetching and caching (1-hour TTL)
- RSA public key conversion
- JWT signature verification
- Claims extraction and validation
- Replay detection

### 2. Middleware (`middleware.go`)

Responsible for:
- Bearer token extraction
- Correlation ID generation
- Path-based auth skipping
- Error response formatting
- Context injection

### 3. TokenService (`service.go`)

Responsible for:
- Token refresh logic
- Refresh token validation
- Token pair generation
- Token revocation
- Single-use enforcement

### 4. SecurityValidator (`security/jwt/validator.go`)

Responsible for:
- Comprehensive security validation
- Header validation (alg, typ, kid)
- Claims validation (iss, aud, exp, nbf, iat)
- Clock skew detection
- Security event logging

### 5. ReplayCache (`security/jwt/replay.go`)

Implementations:
- `RedisReplayCache`: Production (distributed)
- `InMemoryReplayCache`: Development/testing
- `InstrumentedReplayCache`: Metrics collection

---

## Configuration

### Environment Variables

```bash
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# Optional: JWKS Configuration
JWKS_CACHE_TTL=1h
JWKS_REFRESH_WINDOW=5m

# Security Configuration
CLOCK_SKEW_TOLERANCE=5m
REPLAY_TTL=24h
MAX_TOKEN_AGE=1h
```

### Middleware Configuration

```go
config := &auth.Config{
    SupabaseURL:            "https://project.supabase.co",
    SupabaseAnonKey:        "anon-key",
    SkipAuthPaths:          []string{"/health", "/public"},
    EnableReplayProtection: true,
}

middleware := auth.NewMiddleware(config)
```

---

## Observability Integration

### Metrics (Prometheus)

```
khanect_auth_attempts_total{outcome="success|failure", reason=""}
khanect_auth_latency_seconds{operation="validate|refresh"}
khanect_auth_token_refresh_total{outcome="success|failure"}
khanect_auth_security_events_total{event_type="replay_detected", severity="critical"}
khanect_auth_active_sessions{tenant_hash="abc123"}
```

### Logging

```json
{
  "timestamp": "2024-01-01T00:00:00Z",
  "level": "INFO",
  "service": "auth-gateway",
  "correlation_id": "abc-123",
  "user_hash": "a1b2c3d4",
  "tenant_hash": "e5f6g7h8",
  "event_type": "auth_success",
  "message": "Authentication successful",
  "duration_ms": 45
}
```

### Alerting

| Alert | Severity | Trigger |
|-------|----------|---------|
| `HighAuthFailureRate` | P1 | >50% failure rate |
| `TokenReplayDetected` | P1 | Any replay attempt |
| `ElevatedAuthFailureRate` | P2 | >20% failure rate |
| `RapidTokenRefresh` | P2 | >10 refreshes/min |
| `ClockSkewDetected` | P3 | >5 min skew |

---

## Performance Characteristics

| Operation | Typical Latency | Notes |
|-----------|-----------------|-------|
| Token Validation | 5-15ms | With JWKS cache hit |
| JWKS Fetch | 100-300ms | First request or cache expiry |
| Token Refresh | 20-50ms | Database lookup + generation |
| Context Extraction | <1μs | In-memory map access |

---

## Related Documentation

- [API Authentication Guide](./api-guide.md) - Integration guide for API clients
- [Troubleshooting Runbook](./troubleshooting.md) - Common issues and resolutions
- [Security Incident Response](./security-incident.md) - Incident handling procedures
- [Observability Auth Package](../../services/backend/observability/auth/) - Metrics and logging code
