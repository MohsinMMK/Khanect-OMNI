# API Authentication Guide

## Overview

This guide explains how to authenticate with the Khanect Omni Health API using JWT tokens. The API uses Bearer token authentication with Supabase-issued JWTs.

---

## Authentication Flow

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
     │     X-Token-Expired: true           │                     │
     │                                     │                     │
     │  7. POST /auth/refresh              │                     │
     │     {refresh_token}                 │                     │
     │───────────────────────────────────────────────────────────▶│
     │                                     │                     │
     │  8. Return new token pair           │                     │
     │◀───────────────────────────────────────────────────────────│
```

---

## Getting a Token

### 1. Client-Side Authentication (Recommended)

Use the Supabase client library to authenticate users:

```javascript
// JavaScript/TypeScript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://your-project.supabase.co',
  'your-anon-key'
)

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'secure-password'
})

// Access token for API calls
const accessToken = data.session.access_token
const refreshToken = data.session.refresh_token
```

```dart
// Flutter/Dart
final supabase = Supabase.instance.client;

final response = await supabase.auth.signInWithPassword(
  email: 'user@example.com',
  password: 'secure-password',
);

final accessToken = response.session!.accessToken;
final refreshToken = response.session!.refreshToken;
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

Cross-tenant access is **not permitted**. Attempting to access resources outside your tenant will result in a `404 Not Found` (security through obscurity) or `403 Forbidden`.

---

## Mobile App Considerations

### Token Storage

```dart
// Flutter - Secure Storage
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final storage = FlutterSecureStorage();

// Store tokens
await storage.write(key: 'access_token', value: accessToken);
await storage.write(key: 'refresh_token', value: refreshToken);

// Retrieve tokens
final accessToken = await storage.read(key: 'access_token');
```

```kotlin
// Android - EncryptedSharedPreferences
val masterKey = MasterKey.Builder(context)
    .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
    .build()

val sharedPreferences = EncryptedSharedPreferences.create(
    context,
    "auth_prefs",
    masterKey,
    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
)

// Store token
sharedPreferences.edit()
    .putString("access_token", accessToken)
    .apply()
```

```swift
// iOS - Keychain
import Security

let tokenData = accessToken.data(using: .utf8)!
let query: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrAccount as String: "access_token",
    kSecValueData as String: tokenData,
    kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly
]

SecItemAdd(query as CFDictionary, nil)
```

### Background/Foreground Handling

```javascript
// React Native - AppState
import { AppState } from 'react-native';

AppState.addEventListener('change', async (nextAppState) => {
  if (nextAppState === 'active') {
    // App came to foreground - check token validity
    const token = await tokenManager.getValidToken();
    if (!token) {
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

## SDK Integration

### JavaScript SDK

```javascript
import { KhanectClient } from '@khanect/sdk';

const client = new KhanectClient({
  baseURL: 'https://api.khanect.health',
  supabaseUrl: 'https://your-project.supabase.co',
  supabaseKey: 'your-anon-key'
});

// Login
await client.auth.signIn({
  email: 'user@example.com',
  password: 'password'
});

// Make authenticated request
const patients = await client.patients.list();
```

### Flutter SDK

```dart
import 'package:khanect_sdk/khanect_sdk.dart';

final client = KhanectClient(
  baseUrl: 'https://api.khanect.health',
  supabaseUrl: 'https://your-project.supabase.co',
  supabaseKey: 'your-anon-key',
);

// Login
await client.auth.signIn(
  email: 'user@example.com',
  password: 'password',
);

// Make authenticated request
final patients = await client.patients.list();
```

---

## Related Documentation

- [Architecture Documentation](./architecture.md) - System architecture
- [Troubleshooting Guide](./troubleshooting.md) - Common issues
- [Security Incident Response](./security-incident.md) - Security procedures
