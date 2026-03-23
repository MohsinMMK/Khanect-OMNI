# API Authentication Guide

## Overview

This guide explains how to authenticate with the Khanect Omni Health API. The platform uses **Supabase Auth** as the identity provider and has two API surfaces:

1. **tRPC** (`/api/trpc/*`) -- the primary API for the web app, using session cookies
2. **Go Backend** (Encore services) -- direct REST/RPC for mobile apps and the AI agent, using Bearer tokens

Both surfaces validate Supabase-issued JWTs.

---

## Authentication Flow

### Web App (tRPC via Session Cookies)

The web app uses Supabase SSR cookies. No manual token management is needed -- `@supabase/ssr` handles it transparently.

```
┌─────────┐                    ┌──────────┐          ┌──────────────┐
│ Browser │                    │ Supabase │          │  Next.js App │
└────┬────┘                    └────┬─────┘          └──────┬───────┘
     │                              │                       │
     │  1. Login (email/password)   │                       │
     │─────────────────────────────▶│                       │
     │                              │                       │
     │  2. Set session cookies      │                       │
     │◀─────────────────────────────│                       │
     │                              │                       │
     │  3. tRPC call (cookies sent automatically)           │
     │──────────────────────────────────────────────────────▶│
     │                              │                       │
     │                              │  4. proxy.ts: validate │
     │                              │     session/profile    │
     │                              │  5. tRPC context:      │
     │                              │     resolve user/tenant│
     │                              │  6. Procedure guards   │
     │                              │                       │
     │  7. Return data              │                       │
     │◀──────────────────────────────────────────────────────│
```

### Mobile / External Clients (Bearer Token)

```
┌─────────┐                           ┌──────────┐          ┌──────────┐
│  Client │                           │ Supabase │          │  Khanect │
└────┬────┘                           └────┬─────┘          └────┬─────┘
     │                                     │                     │
     │  1. Login (email/password)          │                     │
     │────────────────────────────────────▶│                     │
     │                                     │                     │
     │  2. Return access_token             │                     │
     │◀────────────────────────────────────│                     │
     │     + refresh_token                 │                     │
     │                                     │                     │
     │  3. API Request                     │                     │
     │     Authorization: Bearer <token>   │                     │
     │───────────────────────────────────────────────────────────▶│
     │                                     │                     │
     │  4. Validate token                  │                     │
     │                                     │                     │
     │  5. Return protected data           │                     │
     │◀───────────────────────────────────────────────────────────│
     │                                     │                     │
     │  6. Token expired (401)             │                     │
     │◀───────────────────────────────────────────────────────────│
     │                                     │                     │
     │  7. Refresh via Supabase SDK        │                     │
     │────────────────────────────────────▶│                     │
     │                                     │                     │
     │  8. New token pair                  │                     │
     │◀────────────────────────────────────│                     │
```

---

## Getting a Token

### 1. Client-Side Authentication (Recommended)

Use the Supabase client library to authenticate users:

```typescript
// Web (Next.js) - handled by @supabase/ssr, no manual token management needed
// See apps/web/src/lib/supabase/server.ts for server client creation

// For client-side auth in React components:
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()

const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'secure-password'
})
```

```typescript
// React Native (Expo mobile apps)
// Uses @supabase/supabase-js with AsyncStorage
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
  }
})

const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'secure-password'
})

// Access token for direct API calls to Go backend
const accessToken = data.session?.access_token
```

### 2. Token Response Structure

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "-refresh_token_value...",
  "expires_in": 900,
  "expires_at": 1704068100,
  "token_type": "bearer",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "role": "authenticated"
  }
}
```

---

## Making Authenticated Requests

### HTTP Header Format

```http
Authorization: Bearer <access_token>
X-Correlation-ID: <optional-trace-id>
```

### Example Requests

#### cURL
```bash
curl -X GET "https://api.khanect.health/v1/patients" \
  -H "Authorization: Bearer eyJhbGciOiJSUzI1NiIs..." \
  -H "X-Correlation-ID: req-123-abc"
```

#### JavaScript (Fetch)
```javascript
const response = await fetch('https://api.khanect.health/v1/patients', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    'X-Correlation-ID': generateCorrelationId()
  }
})
```

#### Python (Requests)
```python
import requests

headers = {
    'Authorization': f'Bearer {access_token}',
    'X-Correlation-ID': 'req-123-abc'
}

response = requests.get(
    'https://api.khanect.health/v1/patients',
    headers=headers
)
```

---

## Token Refresh

### When to Refresh

Refresh tokens when:
- API returns `401 Unauthorized` with `X-Token-Expired: true` header
- Token expiration is approaching (within 5 minutes)
- After waking from background (mobile apps)

### Refresh Endpoint

```http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "-your-refresh-token"
}
```

### Response

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "-new-refresh-token",
  "expires_at": "2024-01-01T00:15:00Z",
  "token_type": "Bearer"
}
```

> **Note**: The refresh token is single-use. A new refresh token is returned with each refresh.

### Implementation Example

```javascript
class TokenManager {
  constructor() {
    this.accessToken = null
    this.refreshToken = null
    this.expiresAt = null
  }

  async getValidToken() {
    // Check if token needs refresh
    if (this.isExpiringSoon()) {
      await this.refreshAccessToken()
    }
    return this.accessToken
  }

  isExpiringSoon(bufferSeconds = 300) {
    if (!this.expiresAt) return true
    const expiresIn = (this.expiresAt - Date.now()) / 1000
    return expiresIn < bufferSeconds
  }

  async refreshAccessToken() {
    try {
      const response = await fetch('/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: this.refreshToken })
      })

      if (!response.ok) {
        throw new Error('Refresh failed')
      }

      const data = await response.json()
      this.accessToken = data.access_token
      this.refreshToken = data.refresh_token
      this.expiresAt = new Date(data.expires_at).getTime()
      
      // Persist tokens securely
      await this.saveTokens()
    } catch (error) {
      // Redirect to login
      this.clearTokens()
      window.location.href = '/login'
    }
  }
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| `200` | Success | Continue |
| `401` | Unauthorized | Check token, may need refresh |
| `403` | Forbidden | User lacks permission |
| `400` | Bad Request | Malformed token format |

### Error Response Format

```json
{
  "error": {
    "code": "Unauthorized",
    "message": "Token has expired",
    "correlation_id": "abc-123-def"
  }
}
```

### Error Types and Resolution

#### Expired Token
```http
HTTP/1.1 401 Unauthorized
X-Token-Expired: true
Content-Type: application/json

{
  "error": {
    "code": "Unauthorized",
    "message": "Token has expired"
  }
}
```
**Action**: Refresh the token using the refresh endpoint.

#### Invalid Token Format
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "Bad Request",
    "message": "Malformed authorization token"
  }
}
```
**Action**: Check that the token is a valid JWT format.

#### Missing Token
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "Unauthorized",
    "message": "Authorization token required"
  }
}
```
**Action**: Include the Authorization header with a valid token.

#### Invalid Signature
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "Unauthorized",
    "message": "Invalid token signature"
  }
}
```
**Action**: Token may be tampered with or from wrong issuer. Re-authenticate.

#### Token Replay Detected
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "Unauthorized",
    "message": "Token replay detected"
  }
}
```
**Action**: Token has been reused. This may indicate a security issue. Re-authenticate immediately.

---

## Multi-Tenant Considerations

### Tenant Isolation

Every request includes a tenant context based on the authenticated user:

```javascript
// The API automatically extracts tenant from the JWT
// All queries are scoped to the user's tenant

// User from Tenant A
const response = await fetch('/v1/patients', {
  headers: { 'Authorization': `Bearer ${tenantAUserToken}` }
})
// Returns only patients from Tenant A

// User from Tenant B (same request, different token)
const response = await fetch('/v1/patients', {
  headers: { 'Authorization': `Bearer ${tenantBUserToken}` }
})
// Returns only patients from Tenant B
```

### Cross-Tenant Access

Cross-tenant access is **not permitted** for regular users. Attempting to access resources outside your tenant will result in a `404 Not Found` (security through obscurity) or `403 Forbidden`.

**Exception: Super Admins** can access cross-tenant data via the `platformRouter` (protected by `superAdminProcedure`). This is used exclusively in the `/platform` admin dashboard for hospital management, user management, and platform-wide statistics. Super admin status is determined by the `profiles.is_super_admin` column.

---

## Mobile App Considerations

The mobile apps (`apps/mobile-patient/` and `apps/mobile-staff/`) are built with Expo (React Native) and use the same Supabase Auth as the web app.

### Token Storage

Supabase JS client handles token persistence automatically when configured with AsyncStorage:

```typescript
// Supabase client setup for React Native
import AsyncStorage from '@react-native-async-storage/async-storage'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,  // Important for React Native
  }
})
```

For sensitive data beyond auth tokens, use `expo-secure-store`.

### Background/Foreground Handling

```typescript
// React Native - AppState
import { AppState } from 'react-native';

AppState.addEventListener('change', async (nextAppState) => {
  if (nextAppState === 'active') {
    // App came to foreground - Supabase auto-refreshes, but verify:
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      // Redirect to login
    }
  }
});
```

---

## Best Practices

### 1. Token Storage

✅ **DO**:
- Store tokens in secure storage (Keychain/Keystore)
- Clear tokens on logout
- Use short-lived access tokens (15 min)
- Use rotating refresh tokens

❌ **DON'T**:
- Store tokens in localStorage/sessionStorage (web)
- Log tokens to console
- Send tokens in URL parameters
- Share tokens between apps

### 2. Error Handling

```javascript
async function apiCall(url, options = {}) {
  const token = await tokenManager.getValidToken();
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (response.status === 401) {
    const tokenExpired = response.headers.get('X-Token-Expired');
    if (tokenExpired === 'true') {
      // Try to refresh
      await tokenManager.refreshAccessToken();
      // Retry the request
      return apiCall(url, options);
    }
    // Not a token expiry issue - redirect to login
    redirectToLogin();
  }
  
  return response;
}
```

### 3. Request Retry Pattern

```javascript
const fetchWithRetry = async (url, options, maxRetries = 1) => {
  for (let i = 0; i <= maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      
      if (response.status === 401 && i < maxRetries) {
        const refreshed = await tokenManager.refreshAccessToken();
        if (!refreshed) break;
        
        // Update authorization header
        options.headers['Authorization'] = `Bearer ${tokenManager.accessToken}`;
        continue;
      }
      
      return response;
    } catch (error) {
      if (i === maxRetries) throw error;
    }
  }
};
```

---

## Testing with API

### Postman/Insomnia Setup

1. **Environment Variables**:
   ```
   base_url: https://api.khanect.health
   access_token: {{getNewToken}}
   ```

2. **Pre-request Script** (auto-refresh):
   ```javascript
   // Check if token is expiring
   const expiresAt = pm.environment.get('token_expires_at');
   if (Date.now() / 1000 > expiresAt - 300) {
     // Refresh token
     pm.sendRequest({
       url: `${pm.environment.get('base_url')}/auth/refresh`,
       method: 'POST',
       header: 'Content-Type: application/json',
       body: {
         mode: 'raw',
         raw: JSON.stringify({
           refresh_token: pm.environment.get('refresh_token')
         })
       }
     }, (err, res) => {
       const data = res.json();
       pm.environment.set('access_token', data.access_token);
       pm.environment.set('refresh_token', data.refresh_token);
       pm.environment.set('token_expires_at', new Date(data.expires_at).getTime() / 1000);
     });
   }
   ```

### Test Tokens (Development Only)

For testing in development, you can use the test token endpoint:

```http
POST /test/auth/token
Content-Type: application/json

{
  "user_id": "test-user-001",
  "tenant_id": "test-tenant-001",
  "role": "admin"
}
```

> **Warning**: This endpoint is only available in development/staging environments.

---

## API Surface Integration

### Web App (tRPC)

The web app uses tRPC with session cookies. Auth is handled transparently:

```typescript
// Client-side tRPC call (auth handled by cookies)
const patients = api.patients.list.useQuery()

// The tRPC context automatically resolves:
// - ctx.userId (from Supabase session)
// - ctx.tenantId (from profiles table)
// - ctx.role (normalized from profiles table)
// - ctx.isSuperAdmin (from profiles.is_super_admin)

// The active web request boundary lives in apps/web/src/proxy.ts.
// It protects persona routes before the request reaches the tRPC handler.
```

### Mobile Apps (tRPC over HTTP)

Mobile apps use the same tRPC API but authenticate via Bearer tokens:

```typescript
// Mobile tRPC client setup with Bearer token
const { data: { session } } = await supabase.auth.getSession()

// tRPC calls include the Bearer token automatically via the link configuration
// See packages/api-client/src/mobile-contract.ts for the mobile API contract
```

### Go Backend (Direct REST/RPC)

For direct calls to the Go Encore backend (e.g., AI agent endpoints):

```typescript
const { data: { session } } = await supabase.auth.getSession()

const response = await fetch('https://backend.khanect.com/api/ai/voice/token', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ room: 'consultation-123' })
})
```

---

## Related Documentation

- [Architecture Documentation](./architecture.md) - System architecture
- [Troubleshooting Guide](./troubleshooting.md) - Common issues
- [Security Incident Response](./security-incident.md) - Security procedures
