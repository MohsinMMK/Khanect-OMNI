# Auth API Reference

> **Project:** Khanect Omni Health - Stack Migration Program  
> **Phase:** 11 - Auth Integration And JWT Gateway  
> **Document:** API Reference  
> **Date:** 2026-02-28  
> **API Version:** 1.0.0

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL](#base-url)
4. [Endpoints](#endpoints)
5. [Request/Response Formats](#requestresponse-formats)
6. [Error Codes](#error-codes)
7. [Rate Limits](#rate-limits)

---

## Overview

The Auth API provides authentication and authorization services for the Khanect Omni Health platform. All protected endpoints require a valid JWT access token obtained through the authentication flows documented below.

### Features

- JWT-based authentication
- Token refresh with rotation
- Multi-factor authentication (MFA)
- Password reset
- Session management
- Role-based access control

---

## Authentication

### Security Scheme

All protected endpoints require authentication via Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

Additionally, multi-tenant endpoints require the tenant ID header:

```
X-Tenant-ID: <tenant_uuid>
```

### Token Lifecycle

| Token Type | Lifetime | Purpose |
|------------|----------|---------|
| Access Token | 1 hour | API authentication |
| Refresh Token | 7 days (rotating) | Session continuation |

---

## Base URL

| Environment | Base URL |
|-------------|----------|
| Production | `https://api.khanect.health/v1` |
| Staging | `https://api.staging.khanect.health/v1` |
| Local | `http://localhost:3000/api/v1` |

---

## Endpoints

### Authentication

#### POST /auth/login

Authenticate a user and receive access and refresh tokens.

**Scope:** Public

**Request:**

```http
POST /auth/login
Content-Type: application/json

{
  "email": "doctor@hospital.com",
  "password": "SecurePass123!",
  "deviceInfo": {
    "deviceId": "device-uuid",
    "deviceType": "web|ios|android",
    "userAgent": "Mozilla/5.0..."
  }
}
```

**Response (200 OK):**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "expiresAt": "2026-02-28T04:10:00Z",
  "user": {
    "id": "usr_123e4567-e89b-12d3-a456-426614174000",
    "email": "doctor@hospital.com",
    "role": "provider",
    "tenantId": "ten_123e4567-e89b-12d3-a456-426614174001",
    "fullName": "Dr. Sarah Smith",
    "mfaEnabled": true,
    "mfaVerified": false
  }
}
```

**Response (202 Accepted - MFA Required):**

```json
{
  "message": "MFA verification required",
  "mfaToken": "temp_mfa_token_123...",
  "factorId": "factor_123...",
  "factorType": "totp",
  "expiresIn": 300
}
```

**Response (401 Unauthorized):**

```json
{
  "error": "INVALID_CREDENTIALS",
  "message": "Invalid email or password",
  "code": "AUTH_001"
}
```

**Rate Limit:** 30 requests per 5 minutes per IP

---

#### POST /auth/mfa/verify

Verify MFA code during login.

**Scope:** Public (requires temp MFA token)

**Request:**

```http
POST /auth/mfa/verify
Content-Type: application/json

{
  "mfaToken": "temp_mfa_token_123...",
  "factorId": "factor_123...",
  "code": "123456"
}
```

**Response (200 OK):**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": { ... }
}
```

**Rate Limit:** 10 requests per 5 minutes per user

---

#### POST /auth/refresh

Obtain a new access token using a refresh token.

**Scope:** Public

**Request:**

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "deviceId": "device-uuid"
}
```

**Response (200 OK):**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "new_refresh_token...",  // Rotated
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "expiresAt": "2026-02-28T04:10:00Z"
}
```

**Response (401 Unauthorized - Token Revoked):**

```json
{
  "error": "TOKEN_REVOKED",
  "message": "Refresh token has been revoked. Please login again.",
  "code": "AUTH_002",
  "action": "REAUTHENTICATE"
}
```

**Rate Limit:** 150 requests per 5 minutes per user

---

#### POST /auth/logout

Invalidate the current session and revoke tokens.

**Scope:** Authenticated

**Request:**

```http
POST /auth/logout
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "global": false,  // If true, revoke all sessions
  "deviceId": "device-uuid"
}
```

**Response (204 No Content):**

Empty response on success.

**Response (401 Unauthorized):**

```json
{
  "error": "TOKEN_INVALID",
  "message": "Access token is invalid or expired",
  "code": "AUTH_003"
}
```

---

#### GET /auth/verify

Verify if the current access token is valid and get token metadata.

**Scope:** Authenticated

**Request:**

```http
GET /auth/verify
Authorization: Bearer <access_token>
```

**Response (200 OK):**

```json
{
  "valid": true,
  "tokenType": "Bearer",
  "userId": "usr_123e4567-e89b-12d3-a456-426614174000",
  "tenantId": "ten_123e4567-e89b-12d3-a456-426614174001",
  "role": "provider",
  "permissions": [
    "patients:read",
    "patients:write",
    "appointments:read"
  ],
  "sessionId": "sess_123e4567-e89b-12d3-a456-426614174000",
  "issuedAt": "2026-02-28T03:10:00Z",
  "expiresAt": "2026-02-28T04:10:00Z",
  "timeRemaining": 3572
}
```

---

### Password Management

#### POST /auth/password/reset-request

Request a password reset email.

**Scope:** Public

**Request:**

```http
POST /auth/password/reset-request
Content-Type: application/json

{
  "email": "doctor@hospital.com"
}
```

**Response (202 Accepted):**

```json
{
  "message": "If the email exists, a password reset link has been sent"
}
```

> **Security Note:** Always returns 202 to prevent email enumeration attacks.

**Rate Limit:** 5 requests per hour per email

---

#### POST /auth/password/reset

Reset password using token from email.

**Scope:** Public

**Request:**

```http
POST /auth/password/reset
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "newPassword": "NewSecurePass123!"
}
```

**Password Requirements:**
- Minimum 12 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (!@#$%^&*())

**Response (204 No Content):**

Password successfully reset.

**Response (400 Bad Request):**

```json
{
  "error": "WEAK_PASSWORD",
  "message": "Password does not meet complexity requirements",
  "code": "AUTH_004",
  "requirements": {
    "minLength": 12,
    "needsUppercase": true,
    "needsLowercase": true,
    "needsNumber": true,
    "needsSpecial": true
  }
}
```

---

#### PATCH /auth/password/change

Change password (authenticated user).

**Scope:** Authenticated

**Request:**

```http
PATCH /auth/password/change
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "currentPassword": "OldPass123!",
  "newPassword": "NewSecurePass123!"
}
```

**Response (204 No Content):**

**Response (401 Unauthorized):**

```json
{
  "error": "INVALID_CURRENT_PASSWORD",
  "message": "Current password is incorrect",
  "code": "AUTH_005"
}
```

---

### Session Management

#### GET /auth/sessions

List active sessions for the current user.

**Scope:** Authenticated

**Request:**

```http
GET /auth/sessions
Authorization: Bearer <access_token>
```

**Response (200 OK):**

```json
{
  "sessions": [
    {
      "id": "sess_123e4567-e89b-12d3-a456-426614174000",
      "deviceId": "device-uuid-1",
      "deviceType": "web",
      "deviceName": "Chrome on Windows",
      "ipAddress": "203.0.113.42",
      "location": "Bangalore, India",
      "createdAt": "2026-02-28T03:00:00Z",
      "expiresAt": "2026-03-07T03:00:00Z",
      "lastActiveAt": "2026-02-28T03:10:00Z",
      "isCurrent": true
    },
    {
      "id": "sess_123e4567-e89b-12d3-a456-426614174001",
      "deviceId": "device-uuid-2",
      "deviceType": "ios",
      "deviceName": "iPhone 15 Pro",
      "ipAddress": "203.0.113.100",
      "location": "Mumbai, India",
      "createdAt": "2026-02-27T10:00:00Z",
      "expiresAt": "2026-03-06T10:00:00Z",
      "lastActiveAt": "2026-02-27T15:30:00Z",
      "isCurrent": false
    }
  ],
  "total": 2
}
```

---

#### DELETE /auth/sessions/{sessionId}

Revoke a specific session.

**Scope:** Authenticated

**Request:**

```http
DELETE /auth/sessions/sess_123e4567-e89b-12d3-a456-426614174001
Authorization: Bearer <access_token>
```

**Response (204 No Content):**

Session successfully revoked.

**Response (403 Forbidden):**

```json
{
  "error": "SESSION_NOT_OWNED",
  "message": "Cannot revoke another user's session",
  "code": "AUTH_006"
}
```

---

### MFA Management

#### GET /auth/mfa/factors

List MFA factors for the current user.

**Scope:** Authenticated

**Response (200 OK):**

```json
{
  "factors": [
    {
      "id": "factor_123...",
      "type": "totp",
      "status": "verified",
      "friendlyName": "Google Authenticator",
      "createdAt": "2026-01-15T08:30:00Z",
      "lastUsedAt": "2026-02-28T03:00:00Z"
    }
  ],
  "canAddMore": true,
  "maxFactors": 10
}
```

---

#### POST /auth/mfa/enroll

Enroll a new MFA factor.

**Scope:** Authenticated

**Request (TOTP):**

```http
POST /auth/mfa/enroll
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "type": "totp",
  "friendlyName": "Work Phone"
}
```

**Response (200 OK):**

```json
{
  "factorId": "factor_456...",
  "type": "totp",
  "status": "unverified",
  "totp": {
    "secret": "JBSWY3DPEHPK3PXP",
    "qrCode": "data:image/png;base64,iVBORw0KGgo...",
    "uri": "otpauth://totp/Khanect:doctor@hospital.com?secret=JBSWY3DPEHPK3PXP&issuer=Khanect"
  },
  "expiresAt": "2026-02-28T03:15:00Z"
}
```

---

#### POST /auth/mfa/verify-enrollment

Verify MFA enrollment with TOTP code.

**Scope:** Authenticated

**Request:**

```http
POST /auth/mfa/verify-enrollment
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "factorId": "factor_456...",
  "code": "123456"
}
```

**Response (200 OK):**

```json
{
  "factorId": "factor_456...",
  "type": "totp",
  "status": "verified",
  "friendlyName": "Work Phone",
  "backupCodes": ["12345678", "87654321", "abcdefgh"]
}
```

> **Important:** Backup codes are only shown once. Store them securely.

---

#### DELETE /auth/mfa/factors/{factorId}

Remove an MFA factor.

**Scope:** Authenticated

**Request:**

```http
DELETE /auth/mfa/factors/factor_456...
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "password": "SecurePass123!"  // Required for security
}
```

**Response (204 No Content):**

---

## Request/Response Formats

### Common Headers

#### Request Headers

| Header | Required | Description |
|--------|----------|-------------|
| `Authorization` | For protected endpoints | `Bearer <access_token>` |
| `X-Tenant-ID` | For tenant-scoped endpoints | Tenant UUID |
| `X-Request-ID` | Optional | Correlation ID for tracing |
| `X-Device-ID` | Recommended | Device identifier |

#### Response Headers

| Header | Description |
|--------|-------------|
| `X-Request-ID` | Correlation ID (echoed from request) |
| `X-RateLimit-Limit` | Rate limit ceiling |
| `X-RateLimit-Remaining` | Remaining requests in window |
| `X-RateLimit-Reset` | Unix timestamp when limit resets |

### Date/Time Format

All timestamps are returned in ISO 8601 format (UTC):

```
2026-02-28T03:10:00Z
```

### Pagination

List endpoints use cursor-based pagination:

```http
GET /users?page=1&limit=20
```

**Response:**

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false,
    "nextCursor": "cursor_123...",
    "prevCursor": null
  }
}
```

---

## Error Codes

### HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 202 | Accepted | Request accepted, processing continues |
| 204 | No Content | Success, no body returned |
| 400 | Bad Request | Invalid request syntax or parameters |
| 401 | Unauthorized | Authentication required or failed |
| 403 | Forbidden | Authenticated but not authorized |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Request conflicts with current state |
| 422 | Unprocessable Entity | Validation error |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Auth Error Codes

| Code | Error | HTTP | Description |
|------|-------|------|-------------|
| AUTH_001 | INVALID_CREDENTIALS | 401 | Email or password incorrect |
| AUTH_002 | TOKEN_REVOKED | 401 | Refresh token has been revoked |
| AUTH_003 | TOKEN_INVALID | 401 | Access token is invalid or expired |
| AUTH_004 | WEAK_PASSWORD | 400 | Password doesn't meet requirements |
| AUTH_005 | INVALID_CURRENT_PASSWORD | 401 | Current password is incorrect |
| AUTH_006 | SESSION_NOT_OWNED | 403 | Cannot modify another user's session |
| AUTH_007 | MFA_REQUIRED | 403 | Multi-factor authentication required |
| AUTH_008 | MFA_INVALID | 400 | MFA code is invalid or expired |
| AUTH_009 | DEVICE_NOT_FOUND | 404 | Device not recognized |
| AUTH_010 | REPLAY_DETECTED | 401 | Token reuse detected (security) |
| AUTH_011 | CLOCK_SKEW | 401 | Clock skew too large |
| AUTH_012 | ISSUER_INVALID | 401 | JWT issuer not trusted |
| AUTH_013 | AUDIENCE_INVALID | 401 | JWT audience mismatch |
| AUTH_014 | RATE_LIMITED | 429 | Too many requests |

### Error Response Format

```json
{
  "error": "ERROR_CODE",
  "message": "Human-readable error description",
  "code": "AUTH_###",
  "details": {
    // Additional error context
  },
  "requestId": "req_123e4567-e89b-12d3-a456-426614174000",
  "timestamp": "2026-02-28T03:10:00Z"
}
```

### Validation Errors

```json
{
  "error": "VALIDATION_ERROR",
  "message": "Request validation failed",
  "code": "AUTH_100",
  "details": {
    "fields": [
      {
        "field": "email",
        "message": "Invalid email format",
        "code": "invalid_email"
      },
      {
        "field": "password",
        "message": "Password must be at least 12 characters",
        "code": "too_short"
      }
    ]
  }
}
```

---

## Rate Limits

### Endpoint Limits

| Endpoint | Limit | Window | Scope |
|----------|-------|--------|-------|
| POST /auth/login | 30 | 5 minutes | Per IP |
| POST /auth/refresh | 150 | 5 minutes | Per user |
| POST /auth/password/reset-request | 5 | 1 hour | Per email |
| POST /auth/mfa/verify | 10 | 5 minutes | Per user |
| POST /auth/mfa/enroll | 5 | 1 hour | Per user |
| GET /auth/sessions | 60 | 1 minute | Per user |
| DELETE /auth/sessions/* | 10 | 1 minute | Per user |

### Rate Limit Headers

```http
HTTP/1.1 200 OK
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 25
X-RateLimit-Reset: 1740705000
```

### Rate Limit Exceeded Response

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 180
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1740705000

{
  "error": "RATE_LIMITED",
  "message": "Too many login attempts. Please try again in 3 minutes.",
  "code": "AUTH_014",
  "retryAfter": 180
}
```

---

## Webhook Events

The Auth system emits webhooks for important events:

### Event Types

| Event | Description |
|-------|-------------|
| `user.login` | User successfully logged in |
| `user.logout` | User logged out |
| `user.password_changed` | Password was changed |
| `user.mfa_enabled` | MFA was enabled |
| `user.mfa_disabled` | MFA was disabled |
| `session.revoked` | Session was revoked |
| `token.refreshed` | Token was refreshed |

### Webhook Payload

```json
{
  "event": "user.login",
  "timestamp": "2026-02-28T03:10:00Z",
  "data": {
    "userId": "usr_123...",
    "sessionId": "sess_123...",
    "tenantId": "ten_123...",
    "ipAddress": "203.0.113.42",
    "userAgent": "Mozilla/5.0...",
    "deviceId": "device-uuid",
    "mfaUsed": true
  }
}
```

---

## SDK Examples

### JavaScript/TypeScript

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'doctor@hospital.com',
  password: 'SecurePass123!'
});

// The supabase client automatically handles token refresh
```

### cURL Examples

```bash
# Login
curl -X POST https://api.khanect.health/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@hospital.com",
    "password": "SecurePass123!"
  }'

# Call protected endpoint
curl https://api.khanect.health/v1/patients \
  -H "Authorization: Bearer <access_token>" \
  -H "X-Tenant-ID: <tenant_uuid>"

# Refresh token
curl -X POST https://api.khanect.health/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<refresh_token>"
  }'
```

---

## Related Documents

- [Auth Architecture](./auth-architecture.md)
- [Developer Guide](./developer-guide.md)
- [Auth Troubleshooting Runbook](../runbooks/auth-failures.md)
- [API Contract (OpenAPI)](../../phase-05/EVID-P05-contracts-backend-auth-20260227.yaml)

---

**Document Owner:** API Team  
**Review Date:** 2026-03-28  
**Version:** 1.0.0
