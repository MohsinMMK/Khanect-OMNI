# Coding Conventions

**Analysis Date:** 2026-02-28

## Overview

This codebase spans multiple languages and stacks:
- **TypeScript/React**: Next.js web app in `apps/web/src/`
- **Go**: Encore backend services in `services/backend/`
- **Python**: FastAPI AI service in `projects/feature-stack-migration/services/ai/`
- **React Native/TypeScript**: Mobile apps in `apps/mobile-patient/` and `apps/mobile-staff/`

## TypeScript/React Conventions

### Naming Patterns

**Files:**
- Components: PascalCase, e.g., `UserContext.tsx`, `SessionProvider.tsx`, `ErrorFallback.tsx`
- Utilities/Services: camelCase, e.g., `clientAuthService.ts`, `rbac.ts`, `token-manager.ts`
- Hooks: camelCase starting with `use`, e.g., `useSignOut.ts`, `useAuth.ts`
- Tests: Match source name with `.test.ts` or `.test.tsx`, e.g., `token-manager.test.ts`
- Barrel exports: `index.ts` for module re-exports

**Functions and Variables:**
- Functions: camelCase with action verbs
  - Prefixes: `is*`, `get*`, `create*`, `apply*`, `compute*`, `find*`, `map*`
  - Event handlers: `handle*` prefix (e.g., `handleUnauthorizedError`)
- React components: PascalCase, e.g., `TenantProvider`, `SessionProvider`
- Constants: UPPER_SNAKE_CASE, e.g., `TOKEN_HEADER`, `TOKEN_REFRESH_BUFFER_MS`
- Booleans: `is*` or `should*` prefix, e.g., `isRefreshing`, `shouldRetry`

**Types:**
- Interfaces: PascalCase, e.g., `SessionProviderProps`, `AuthContextValue`
- Type aliases: PascalCase, e.g., `TokenPair`, `AuthContext`, `TokenEvent`
- Suffix conventions:
  - Request/Response types: `CreatePatientRequest`, `LoginResponse`
  - Summary/Detail types: `PatientSummary`, `PatientDetail`
  - Status types: `AppointmentStatus`, `PaymentStatus`

### Code Style

**Formatting:**
- Formatter: Prettier (v2+) via ESLint
- Indentation: 2 spaces
- Quotes: Single quotes for strings

**Linting:**
- ESLint v9 with Next.js core config (`eslint.config.mjs`)
- TypeScript strict mode enforced
- React rules via eslint-plugin-react and eslint-plugin-react-hooks
- Run: `npm run lint`

### Import Organization

**Order:**
1. External npm packages (`react`, `next`, `zustand`, `@supabase`, etc.)
2. Internal absolute imports using `@/` alias
3. Relative imports (`./`, `../`)
4. Type-only imports when applicable

**Path Aliases:**
- `@/`: Maps to `apps/web/src/`
- Configured in `vitest.config.ts` and `tsconfig.json`

**Example:**
```typescript
import { createContext, useState, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

import { TokenManager } from '@/lib/auth/token-manager';
import { fetchActiveTenants } from '@/features/auth/services/clientTenantService';

import { LocalStorage } from './local-storage';
```

### Error Handling

**Pattern 1: Async errors with context**
```typescript
export async function fetchActiveTenants(): Promise<ActiveTenant[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from('tenants').select('*');

  if (error) {
    console.error('Failed to fetch tenants:', error);
    throw new Error(`Tenant fetch failed: ${error.message}`);
  }

  return data || [];
}
```

**Pattern 2: Type-safe response objects with defensive parsing**
```typescript
async function request(path: string, options?: RequestInit): Promise<unknown> {
  const response = await fetch(`${API_BASE}${path}`, options);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(extractErrorMessage(payload) || 'Request failed');
  }

  return payload;
}
```

**Pattern 3: Guard clauses and type guards**
```typescript
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractErrorMessage(payload: unknown): string | null {
  if (!isRecord(payload)) return null;
  const error = payload.error;
  if (!isRecord(error)) return null;
  return typeof error.message === 'string' ? error.message : null;
}
```

### Comments and Documentation

**JSDoc patterns:**
- Used for exported functions and types
- Includes `@param`, `@returns`, `@throws` tags
- Example from `lib/auth/index.ts`:
```typescript
/**
 * Auth Module - Barrel Export (Phase 22)
 *
 * Centralized authentication utilities for the Khanect Omni Health platform.
 * Provides token management, authenticated fetch, session context, and API client.
 *
 * @module lib/auth
 */
```

**When to comment:**
- Non-obvious business logic
- Complex algorithms or state management
- Security considerations
- Integration points with external services

### Module Organization

**Barrel files:**
- Each major module has `index.ts` that re-exports public API
- Example: `apps/web/src/lib/auth/index.ts`
- Enables clean imports: `import { TokenManager } from '@/lib/auth'`

**Feature structure:**
- Features organized by domain: `features/auth/`, `features/billing/`, etc.
- Each contains: `components/`, `services/`, `hooks/`, `types/`, `lib/`
- Services are side-effect functions, hooks are React wrappers

## Go Conventions

### Naming Patterns

**Files:**
- Packages map to directories, e.g., `auth/`, `rbac/`, `patients/`
- Test files: `*_test.go`, e.g., `auth_test.go`, `middleware_test.go`
- Implementation files: descriptive names, e.g., `service.go`, `middleware.go`, `errors.go`

**Functions and Methods:**
- Exported: PascalCase, e.g., `RefreshToken()`, `NewTokenService()`, `ValidateRefreshToken()`
- Unexported: camelCase, e.g., `validateRefreshToken()`, `generateTokenPair()`
- Constructors: `NewTypeName()` pattern

**Types:**
- Structs: PascalCase, e.g., `TokenPair`, `RefreshTokenRecord`, `AuthError`
- Interfaces: PascalCase, e.g., `TokenVerifier`, `RoleExtractor`
- Error variables: `Err<Name>` pattern, e.g., `ErrMissingToken`, `ErrExpiredToken`

### Error Handling

**Error definition pattern:**
```go
// Common authentication errors.
var (
  ErrMissingToken = errors.New("authorization token required")
  ErrExpiredToken = errors.New("token has expired")
  ErrInvalidSignature = errors.New("invalid token signature")
  ErrReplayDetected = errors.New("token replay detected")
)
```

**Custom error type with context:**
```go
type AuthError struct {
  Err             error         // Underlying error (not exposed to clients)
  StatusCode      int           // HTTP status code to return
  SafeMessage     string        // Safe error message for clients
  CorrelationID   string        // Request correlation ID for tracing
  RequiresRefresh bool          // If client should attempt token refresh
}

// Error implements the error interface
func (e *AuthError) Error() string {
  return fmt.Sprintf("auth error [%d]: %s (correlation_id: %s)",
    e.StatusCode, e.Err.Error(), e.CorrelationID)
}

// Unwrap returns underlying error for errors.Is/As support
func (e *AuthError) Unwrap() error {
  return e.Err
}
```

**Error mapping with specific handling:**
```go
func MapJWTError(err error, correlationID string) *AuthError {
  if err == nil {
    return nil
  }

  authErr := &AuthError{
    Err:             err,
    StatusCode:      http.StatusUnauthorized,
    SafeMessage:     "Authentication failed",
    CorrelationID:   correlationID,
    RequiresRefresh: false,
  }

  switch {
  case errors.Is(err, ErrExpiredToken):
    authErr.StatusCode = http.StatusUnauthorized
    authErr.SafeMessage = "Token has expired"
    authErr.RequiresRefresh = true
  case errors.Is(err, ErrInvalidSignature):
    authErr.StatusCode = http.StatusUnauthorized
    authErr.SafeMessage = "Invalid token signature"
  case errors.Is(err, ErrReplayDetected):
    authErr.StatusCode = http.StatusUnauthorized
    authErr.SafeMessage = "Token replay detected"
  }

  return authErr
}
```

### Struct and Function Design

**Struct initialization:**
```go
// Constructor pattern with configuration
type TokenService struct {
  middleware      *Middleware
  refreshTokenTTL time.Duration
  accessTokenTTL  time.Duration
  refreshTokens   map[string]*RefreshTokenRecord
}

func NewTokenService(middleware *Middleware) *TokenService {
  return &TokenService{
    middleware:      middleware,
    refreshTokenTTL: 7 * 24 * time.Hour,
    accessTokenTTL:  15 * time.Minute,
    refreshTokens:   make(map[string]*RefreshTokenRecord),
  }
}
```

**Method receivers:**
- Use pointer receivers (`*TokenService`) for methods that modify state
- Use value receivers for small, immutable types

**Comments:**
- Package-level: `// Package auth provides JWT authentication middleware`
- Function-level: Describe what, not how; starts with function name
```go
// RefreshToken validates a refresh token and issues new tokens.
func (s *TokenService) RefreshToken(ctx context.Context, req *RefreshRequest) (*RefreshResponse, error) {
```

## Python Conventions

### Naming Patterns

**Modules:**
- Files: lowercase with underscores, e.g., `auth.py`, `main.py`, `conftest.py`
- Directories: lowercase, e.g., `agents/`, `tools/`, `models/`

**Classes:**
- PascalCase, e.g., `AuthenticationError`, `AuthorizationError`, `TenantContext`
- Exceptions: suffix with `Error`

**Functions and Variables:**
- snake_case, e.g., `get_current_tenant()`, `check_content_safety()`
- Private functions: prefix with underscore, e.g., `_register_example_tools()`
- Constants: UPPER_SNAKE_CASE, e.g., `TEST_JWT_SECRET`, `TEST_TENANT_ID`

**Type Hints:**
- Always include for function parameters and return types
- Use `Optional[]`, `Union[]`, `List[]` from typing module
- Example:
```python
async def get_current_tenant(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(security),
) -> TenantContext:
```

### Code Style

**Formatting:**
- Line length: 100 characters
- Indentation: 4 spaces (PEP 8 standard)
- Docstrings: triple-quoted strings with Google style

**Docstring pattern:**
```python
"""
Assess symptom urgency and recommend routing.

This endpoint performs medical triage without providing a diagnosis.
It classifies urgency into: emergency, urgent, routine, or self_care.

Safety notes:
- NEVER provides diagnosis
- ALWAYS includes medical disclaimer
- Emergency symptoms trigger immediate ER recommendation
"""
```

### Dependency Injection and Async

**FastAPI dependency pattern:**
```python
async def get_current_tenant(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(security),
) -> TenantContext:
    """Validate JWT and extract tenant context."""
    if not credentials:
        raise AuthenticationError("Authorization header missing")

    token = credentials.credentials
    try:
        payload = jwt.decode(
            token,
            key=settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM],
            audience=settings.JWT_AUDIENCE,
        )
        return TenantContext(
            id=payload.get("tenant_id"),
            slug=payload.get("tenant_slug"),
            role=UserRole(payload.get("role", "staff")),
        )
    except jwt.ExpiredSignatureError:
        raise AuthenticationError("Token has expired")
    except jwt.InvalidTokenError as e:
        raise AuthenticationError(f"Invalid token: {str(e)}")

@app.post("/api/ai/query", response_model=AgentQueryResponse)
async def query_agent(
    request: AgentQueryRequest,
    current_tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> AgentQueryResponse:
    """Query the AI agent."""
    app_state["request_count"] += 1
    return await agent.process_request(request)
```

### Error Handling

**Custom exceptions:**
```python
class AuthenticationError(HTTPException):
    """Raised when authentication fails."""

    def __init__(self, detail: str = "Authentication failed"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )

class AuthorizationError(HTTPException):
    """Raised when authorization fails."""

    def __init__(self, detail: str = "Insufficient permissions"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )
```

**Exception handling:**
```python
try:
    payload = jwt.decode(token, key=secret, algorithms=[algorithm])
except jwt.ExpiredSignatureError:
    raise AuthenticationError("Token has expired")
except jwt.InvalidTokenError as e:
    raise AuthenticationError(f"Invalid token: {str(e)}")
except Exception as e:
    raise AuthenticationError(f"Authentication failed: {str(e)}")
```

### Structured Logging

**Configuration:**
```python
import structlog

structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.UnicodeDecoder(),
        structlog.processors.JSONRenderer(),
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    wrapper_class=structlog.stdlib.BoundLogger,
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()
```

**Usage:**
```python
logger.info("tenant_context_extracted", tenant_id=tenant.id, role=tenant.role.value)
logger.error("triage_assessment_failed", error=str(e), symptom_count=len(symptoms))
```

## Mobile (React Native) Conventions

### Naming Patterns

**Files:**
- Components: PascalCase, e.g., `QueryProvider.tsx`
- Utilities: camelCase, e.g., `api.ts`, `auth-client.ts`
- Store files: camelCase, e.g., `authStore.ts`

### Type Safety

**Guard functions:**
```typescript
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isScheduleStatus(value: unknown): value is ScheduleEventStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value);
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function extractErrorMessage(payload: unknown): string | null {
  if (!isRecord(payload)) return null;
  const error = payload.error;
  if (!isRecord(error)) return null;
  const message = error.message;
  return typeof message === 'string' && message.trim().length > 0 ? message : null;
}
```

### Data Validation

**Normalization pattern:**
```typescript
function normalizeScheduleEvent(rawEvent: unknown, fallbackId: string): ScheduleEvent | null {
  if (!isRecord(rawEvent)) return null;

  const scheduledAt =
    asString(rawEvent.scheduled_at) ||
    asString(rawEvent.scheduledAt) ||
    asString(rawEvent.start_at) ||
    asString(rawEvent.starts_at);

  if (!scheduledAt || Number.isNaN(new Date(scheduledAt).getTime())) {
    return null;
  }

  const provider = (isRecord(rawEvent.provider) ? rawEvent.provider : null) ||
                   (isRecord(rawEvent.doctor) ? rawEvent.doctor : null);

  const providerName =
    asString(rawEvent.provider_name) ||
    asString(rawEvent.providerName) ||
    (provider ? asString(provider.name) : null) ||
    'Provider';

  return {
    id: asString(rawEvent.id) || fallbackId,
    providerName,
    specialty: asString(rawEvent.specialty) || 'General Consultation',
    scheduledAt,
    status: isScheduleStatus(rawStatus) ? rawStatus : 'scheduled',
    reason: asString(rawEvent.reason) || undefined,
    notes: asString(rawEvent.notes) || undefined,
  };
}
```

## Cross-Language Patterns

### API Response Handling

**Principle:** Defensive parsing, never assume response structure

**TypeScript pattern:**
```typescript
export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
}

const payload = await response.json().catch(() => null);
if (!response.ok) {
  throw new Error(extractErrorMessage(payload) || 'Request failed');
}
```

**Go pattern:**
```go
type ApiResponse struct {
  Data  interface{} `json:"data,omitempty"`
  Error *ApiError   `json:"error,omitempty"`
}
```

**Python pattern:**
```python
@app.exception_handler(AuthenticationError)
async def auth_exception_handler(request: Request, exc: AuthenticationError):
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error="AuthenticationError",
            message=exc.detail,
            request_id=correlation_id,
        ).model_dump(),
    )
```

### Correlation IDs and Tracing

**Pattern:** All services generate/propagate `X-Correlation-ID` headers

**Go example:**
```go
func (m *Middleware) RBACMiddleware(next middleware.Handler) middleware.Handler {
  return func(req middleware.Request) (middleware.Response, error) {
    correlationID := generateCorrelationID()
    ctx = context.WithValue(ctx, contextKeyCorrelationID, correlationID)
  }
}
```

### Date/Time Handling

**Pattern:** ISO 8601 strings for API transport

```typescript
// Mobile API
scheduledAt: string; // ISO format "2026-02-28T10:30:00Z"

// Go service
ExpiresAt time.Time `json:"expires_at"`

// Python
from datetime import datetime
timestamp=datetime.utcnow().isoformat()
```

---

*Convention analysis: 2026-02-28*
