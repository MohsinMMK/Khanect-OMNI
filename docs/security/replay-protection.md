# Replay Protection Strategy

This document describes the replay protection mechanisms for JWT tokens in the Khanect Omni Health platform.

## Overview

Replay attacks occur when a valid token is intercepted and reused by an attacker. This document outlines strategies to prevent token replay.

## Current Implementation (as of 2026-03-23)

Only basic protections are active. Nonce-based replay protection (described below as "Recommended") is **NOT implemented** — it remains a design document for future work.

### 1. Short Token Expiry (ACTIVE)

- **Expiry Time**: 1 hour
- **Effect**: Limits the window for replay attacks
- **Trade-off**: Requires frequent token refresh

### 2. Token Binding (ACTIVE)

Tokens include claims that bind them to specific contexts:

```json
{
  "sub": "user-uuid",
  "aud": "authenticated",
  "iss": "https://project.supabase.co/auth/v1"
}
```

Note: The `cid` (client-context-id) claim shown previously is not actually present in Supabase-issued JWTs.

### 3. Clock Skew Tolerance (ACTIVE — Go backend only)

- **Tolerance**: 5 minutes
- **Purpose**: Accommodates legitimate time differences between servers
- **Implementation**: Tokens with `iat` > now + 5min are rejected
- **Note**: This validation runs in the Go Encore backend. The web app delegates token validation to Supabase Auth client libraries.

## Future: Nonce-Based Replay Protection (NOT IMPLEMENTED)

### Architecture

```
Client Request
    ↓
Token Validation
    ↓
Nonce Check (Redis)
    ↓
Accept/Reject
```

### Implementation

#### 1. Token with JTI (JWT ID)

```json
{
  "sub": "user-uuid",
  "jti": "unique-token-id-123",
  "exp": 1234571490
}
```

#### 2. Redis Nonce Store

```go
// Store nonce with TTL = token expiry
func StoreNonce(ctx context.Context, jti string, expiry time.Duration) error {
    key := fmt.Sprintf("nonce:%s", jti)
    return redis.Set(ctx, key, "1", expiry).Err()
}

// Check if nonce exists
func NonceExists(ctx context.Context, jti string) (bool, error) {
    key := fmt.Sprintf("nonce:%s", jti)
    return redis.Exists(ctx, key).Result()
}
```

#### 3. Validation Middleware

```go
func ReplayProtectedMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        token := extractToken(r)
        claims := parseToken(token)
        
        // Check JTI exists
        if claims.JTI == "" {
            http.Error(w, "Token missing JTI", 401)
            return
        }
        
        // Check if nonce already used
        exists, _ := NonceExists(r.Context(), claims.JTI)
        if exists {
            http.Error(w, "Token replay detected", 401)
            return
        }
        
        // Store nonce
        ttl := time.Until(time.Unix(claims.Exp, 0))
        StoreNonce(r.Context(), claims.JTI, ttl)
        
        next.ServeHTTP(w, r)
    })
}
```

### Trade-offs

| Aspect | Impact |
|--------|--------|
| Storage | Redis memory for active tokens |
| Latency | +1-2ms for Redis lookup |
| Complexity | Additional infrastructure component |
| Security | Prevents all replay attacks |

## Future Alternative: Request Signing (NOT IMPLEMENTED)

For high-security operations, implement request signing:

```
Authorization: Bearer <token>
X-Request-Signature: <HMAC(request-body, client-secret)>
X-Request-Timestamp: <unix-timestamp>
X-Request-Nonce: <unique-nonce>
```

This approach:
- Binds the request to the token
- Prevents replay across different requests
- Adds cryptographic proof of request origin

## Implementation Priority

1. **Active**: Short token expiry (1 hour) + HTTPS
2. **Not started**: Add JTI claim to tokens
3. **Not started**: Implement Redis nonce storage (Redis infrastructure exists for mobile rate limiting but is not used for replay protection)
4. **Not started**: Add request signing for sensitive operations

## Compliance

This strategy aligns with:
- **HIPAA**: Technical safeguards for access control
- **DPDP 2023**: Reasonable security practices
- **SOC 2**: Logical access security

## References

- [OWASP JWT Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [RFC 7519 - JWT](https://tools.ietf.org/html/rfc7519)
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
