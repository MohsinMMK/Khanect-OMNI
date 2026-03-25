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

**Staging / production runtime contract:**

- Local development still uses `.env.local`.
- Staging and production deploys export `NEXT_PUBLIC_SUPABASE_URL=https://db.khanect.com`.
- Staging and production deploys read `ANON_KEY` from the live `supabase/supabase-jwt` secret.
- The workflows patch the target namespace `web-env` secret before rolling the web deployment.
- The same values are also passed as Docker build args so the built asset bundle and runtime secret stay aligned.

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

## Current Status (as of 2026-03-25)

- **HTTP security headers are configured.** The Next.js app sets `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` in `apps/web/next.config.ts`.
- **tRPC rate limiting is implemented.** Shared rate-limit middleware lives in `apps/web/src/lib/trpc-rate-limit.ts`, and `apps/web/src/server/trpc/trpc.ts` exports rate-limited public and authenticated procedures.
- **Backend audit logging is implemented.** The shared logger lives in `services/backend/auditlog/`, and the five Go domain services now wire audit logging through that package.
- **OpenFGA authorization is still not enforced.** See [OpenFGA Coverage Preflight](./openfga-coverage-preflight.md). The `authorizeAccess()` function still falls back when OpenFGA is unconfigured.

## Deployment Auth Source of Truth

The live web auth path now relies on Kubernetes-managed values, not standalone GitHub secrets for the public Supabase keys:

1. `scripts/generate-supabase-jwt.sh` manages the live `supabase-jwt` secret.
2. `infra/k8s/supabase/kong.yaml` carries placeholders only; Kong key-auth is reconciled from the live JWT secret after apply.
3. The staging and production workflows read `ANON_KEY` from `supabase/supabase-jwt`.
4. The workflows patch namespace `web-env` before web rollout.
5. The web deployment consumes `web-env` at runtime.

If public signup starts failing with `Unauthorized`, verify `supabase-jwt`, `kong-config`, and `web-env` are still aligned.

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
