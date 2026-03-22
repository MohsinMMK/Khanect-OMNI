# Authentication Configuration Guide

This document outlines the authentication configuration for the Khanect Omni Health platform.

## Overview

The platform uses **Supabase Auth** as the identity provider with JWT tokens for session management. The backend validates tokens using HMAC (for service-to-service) or RSA/JWKS (for client tokens).

## Environment Variables

### Web Application

```bash
# .env.local (apps/web/)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=https://api.khanect.health/v1
```

### Mobile Applications

```bash
# app.config.js / .env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_API_URL=https://api.khanect.health/v1
```

### Backend (Encore.go)

```bash
# secrets for services/backend/
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_JWT_SECRET=your-jwt-secret
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Supabase Auth Settings

### Go to Authentication > Settings

1. **Site URL**: `https://khanect.health`
2. **Additional Redirect URLs**: 
   - `https://khanect.health/auth/callback`
   - `khanect://auth/callback` (for mobile)

### JWT Settings

- **JWT Secret**: Auto-generated, stored securely
- **JWT Expiry**: 3600 seconds (1 hour)
- **Auto-refresh**: Enabled (5 minutes before expiry)

### Email Auth

- **Enable Email Confirmations**: Enabled (production)
- **Secure Email Change**: Enabled
- **Mailer**: Resend or AWS SES

### External Providers (Optional)

Configure in Authentication > Providers:
- Google OAuth (for patient convenience)
- Phone/OTP (for India market)

## Token Structure

### JWT Claims

```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "admin",
  "tenant_id": "tenant-uuid",
  "aud": "authenticated",
  "iss": "https://your-project.supabase.co/auth/v1",
  "iat": 1234567890,
  "exp": 1234571490,
  "app_metadata": {
    "role": "admin",
    "tenant_id": "tenant-uuid",
    "is_super_admin": false
  },
  "user_metadata": {
    "full_name": "Dr. John Doe"
  }
}
```

### Custom Claims in app_metadata

Custom claims are stored in `app_metadata` to ensure they persist and cannot be modified by the client:

| Claim | Description |
|-------|-------------|
| `role` | User role: `admin`, `provider`, `staff`, `patient`, `super_admin` |
| `tenant_id` | Multi-tenant organization identifier |
| `is_super_admin` | Super admin flag — grants cross-tenant platform access |

## Backend JWT Validation

### Configuration

```go
config := &auth.AuthGatewayConfig{
    SupabaseURL:       "https://your-project.supabase.co",
    JWTSecret:         os.Getenv("SUPABASE_JWT_SECRET"),
    ExpectedAudience:  "authenticated",
    ExpectedIssuer:    "https://your-project.supabase.co/auth/v1",
    TokenExpiryBuffer: 5 * time.Minute,
}
```

### Validation Checks

1. **Signature Verification**: HMAC or RSA depending on token type
2. **Expiration**: Token must not be expired
3. **Issued At**: Token must not be from the future (clock skew tolerance: 5 minutes)
4. **Audience**: Must match expected audience
5. **Issuer**: Must match Supabase project

## Known Gaps (as of 2026-03-23)

- **No HTTP security headers configured.** The Next.js app does not set `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, or `Permissions-Policy` headers. Neither `next.config.ts` nor the middleware adds them.
- **No tRPC rate limiting.** Rate limiting exists only for mobile API routes (`/api/trpc/mobile.*`) via Redis-backed middleware in `apps/web/src/proxy.ts`. Web tRPC routes have no rate limiting.
- **OpenFGA authorization is not enforced.** See [OpenFGA Coverage Preflight](./openfga-coverage-preflight.md). The `authorizeAccess()` function falls back to allow-all because no OpenFGA server is deployed.
- **Backend audit logging is stubbed.** All five Go domain services (`patients`, `appointments`, `billing`, `inventory`, `reports`) have `// TODO: Implement audit logging` stubs. No audit data is written by the backend. Web-side audit logging (used by OpenFGA observability and compliance) does write to Supabase via `logAuditEvent()`.

## Security Best Practices

1. **Never expose service role key in client code**
2. **Always use HTTPS in production**
3. **Set short token expiry (1 hour)**
4. **Implement refresh token rotation**
5. **Validate all claims server-side**
6. **Use secure storage for tokens on mobile**
7. **Clear tokens on logout**
8. **Monitor for suspicious login patterns**

## Testing

### Valid Token Test

```bash
# Get token from Supabase
curl -X POST https://your-project.supabase.co/auth/v1/token?grant_type=password \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password"}'

# Test with backend
curl -H "Authorization: Bearer $TOKEN" \
  https://api.khanect.health/v1/patients
```

### Invalid Token Tests

```bash
# Expired token - should return 401
curl -H "Authorization: Bearer expired.token.here" \
  https://api.khanect.health/v1/patients

# Missing token - should return 401
curl https://api.khanect.health/v1/patients

# Wrong signature - should return 401
curl -H "Authorization: Bearer invalid.token.here" \
  https://api.khanect.health/v1/patients
```

## Troubleshooting

### "Invalid issuer" Error

Check that `ExpectedIssuer` matches your Supabase project URL exactly.

### "Token has expired" Error

Tokens expire after 1 hour. Implement refresh token logic.

### Mobile Token Storage Issues

Ensure `expo-secure-store` is properly configured and the device supports it.

## Related Documents

- [Replay Protection](./replay-protection.md)
- [Tenant Isolation](./tenant-isolation.md)
- [Secret Management](./SECRET-MANAGEMENT.md)
- [OpenFGA Coverage Preflight](./openfga-coverage-preflight.md)
