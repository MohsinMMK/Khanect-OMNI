# Auth Service

## Overview

The Auth Service provides JWT authentication middleware for the Khanect Omni Health platform. It handles token verification, refresh, and security validation for all protected API endpoints.
This note remains documentation-only and does not change runtime behavior.

**Phase**: 11 - Auth Integration And JWT Gateway  
**Language**: Go  
**Framework**: Encore  

---

## Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/khanect/omni-health.git
cd omni-health/services/backend/auth

# Install dependencies
go mod download

# Run tests
go test ./...
```

### Basic Usage

```go
package main

import (
    "khanect/services/backend/auth"
)

func main() {
    // Create middleware configuration
    config := &auth.Config{
        SupabaseURL:            "https://your-project.supabase.co",
        SupabaseAnonKey:        "your-anon-key",
        SkipAuthPaths:          []string{"/health", "/public"},
        EnableReplayProtection: true,
    }

    // Create middleware
    middleware := auth.NewMiddleware(config)
    
    // Apply to routes
    http.Handle("/api/", middleware.AuthMiddleware(apiHandler))
}
```

---

## Package Structure

```
auth/
├── context.go          # Context key definitions and extraction helpers
├── errors.go           # Authentication error types and handling
├── middleware.go       # HTTP middleware implementation
├── service.go          # Token service (refresh, generation)
├── verifier.go         # JWT verification with JWKS
└── middleware_test.go  # Unit tests
```

---

## Core Components

### 1. Middleware (`middleware.go`)

The main entry point for authentication. Wraps HTTP handlers with JWT validation.

```go
// Create middleware
mw := auth.NewMiddleware(&auth.Config{
    SupabaseURL:     os.Getenv("SUPABASE_URL"),
    SupabaseAnonKey: os.Getenv("SUPABASE_ANON_KEY"),
    SkipAuthPaths:   []string{"/health", "/metrics"},
})

// Use with Encore
middleware := mw.AuthMiddleware

// Use with standard HTTP
httpHandler := auth.NewHTTPMiddleware(config)(yourHandler)
```

### 2. TokenVerifier (`verifier.go`)

Handles JWT signature verification using JWKS from Supabase.

```go
verifier := auth.NewTokenVerifier(supabaseURL, anonKey)

// Verify a token
claims, err := verifier.VerifyToken(tokenString)
if err != nil {
    // Handle validation error
}

// Access claims
fmt.Println(claims.UserID)
fmt.Println(claims.TenantID)
```

### 3. TokenService (`service.go`)

Manages token refresh operations.

```go
service := auth.NewTokenService(middleware)

// Refresh token
response, err := service.RefreshToken(ctx, &auth.RefreshRequest{
    RefreshToken: "-refresh-token-value",
})

// Response contains new token pair
fmt.Println(response.AccessToken)
fmt.Println(response.RefreshToken)
```

### 4. Context Helpers (`context.go`)

Extract authentication information from request context.

```go
func MyHandler(ctx context.Context, req Request) Response {
    // Get user ID
    userID := auth.GetUserID(ctx)
    
    // Get tenant ID
    tenantID := auth.GetTenantID(ctx)
    
    // Get full user context
    userCtx := auth.GetUserContext(ctx)
    
    // Check authentication
    if !auth.IsAuthenticated(ctx) {
        return Error(401, "Not authenticated")
    }
    
    // Require tenant
    if err := auth.RequireTenant(ctx); err != nil {
        return Error(401, err.Error())
    }
    
    // ... handler logic
}
```

---

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SUPABASE_URL` | Yes | - | Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | - | Supabase anonymous key |
| `AUTH_LOG_LEVEL` | No | `INFO` | Log level (DEBUG, INFO, WARN, ERROR) |

### Code Configuration

```go
config := &auth.Config{
    // Supabase configuration
    SupabaseURL:     "https://project.supabase.co",
    SupabaseAnonKey: "anon-key",
    
    // Paths that bypass authentication
    SkipAuthPaths: []string{
        "/health",
        "/metrics",
        "/public/*",
    },
    
    // Security features
    EnableReplayProtection: true,
}
```

---

## API Reference

### Types

#### Claims
```go
type Claims struct {
    Subject   string    // "sub" claim
    Issuer    string    // "iss" claim
    Audience  []string  // "aud" claim
    ExpiresAt time.Time // "exp" claim
    IssuedAt  time.Time // "iat" claim
    NotBefore time.Time // "nbf" claim
    TokenID   string    // "jti" claim
    UserID    string    // "x-user-id" custom claim
    TenantID  string    // "x-tenant-id" custom claim
    Role      string    // "x-role" custom claim
    Email     string    // "email" claim
}
```

#### UserContext
```go
type UserContext struct {
    UserID          string
    TenantID        string
    Role            string
    TokenID         string
    CorrelationID   string
    AuthenticatedAt time.Time
}
```

#### AuthError
```go
type AuthError struct {
    Err             error  // Underlying error
    StatusCode      int    // HTTP status code
    SafeMessage     string // Safe message for clients
    CorrelationID   string // Request correlation ID
    RequiresRefresh bool   // Client should refresh token
}
```

### Functions

#### Middleware Creation
```go
func NewMiddleware(config *Config) *Middleware
func NewMiddlewareWithVerifier(config *Config, verifier *TokenVerifier) *Middleware
func NewHTTPMiddleware(config *Config) func(http.Handler) http.Handler
```

#### Token Verification
```go
func NewTokenVerifier(supabaseURL, expectedAudience string) *TokenVerifier
func (v *TokenVerifier) VerifyToken(tokenString string) (*Claims, error)
```

#### Context Extraction
```go
func GetUserID(ctx context.Context) string
func GetTenantID(ctx context.Context) string
func GetTokenID(ctx context.Context) string
func GetCorrelationID(ctx context.Context) string
func GetClaims(ctx context.Context) *Claims
func GetUserContext(ctx context.Context) *UserContext
func IsAuthenticated(ctx context.Context) bool
func RequireTenant(ctx context.Context) error
```

#### Token Service
```go
func NewTokenService(middleware *Middleware) *TokenService
func (s *TokenService) RefreshToken(ctx context.Context, req *RefreshRequest) (*RefreshResponse, error)
func (s *TokenService) RevokeRefreshToken(ctx context.Context, token string) error
```

---

## Error Handling

### Error Types

```go
var (
    ErrMissingToken       = errors.New("authorization token required")
    ErrInvalidTokenFormat = errors.New("invalid token format")
    ErrExpiredToken       = errors.New("token has expired")
    ErrInvalidSignature   = errors.New("invalid token signature")
    ErrInvalidClaims      = errors.New("invalid token claims")
    ErrMalformedToken     = errors.New("malformed JWT")
    ErrTokenNotYetValid   = errors.New("token not yet valid")
    ErrInvalidIssuer      = errors.New("invalid token issuer")
    ErrInvalidAudience    = errors.New("invalid token audience")
    ErrReplayDetected     = errors.New("token replay detected")
)
```

### Handling Errors

```go
claims, err := verifier.VerifyToken(token)
if err != nil {
    switch {
    case errors.Is(err, auth.ErrExpiredToken):
        // Return 401 with refresh hint
        return middleware.Response{
            StatusCode: 401,
            Headers:    map[string][]string{"X-Token-Expired": {"true"}},
        }
    case errors.Is(err, auth.ErrInvalidSignature):
        // Log security event
        logger.Error("Invalid signature detected")
        return Error(401, "Invalid token")
    default:
        return Error(401, "Authentication failed")
    }
}
```

---

## Testing

### Running Tests

```bash
# All tests
go test ./...

# With coverage
go test -cover ./...

# Verbose
go test -v ./...

# Specific test
go test -run TestAuthFlow_HappyPath -v
```

### Test Fixtures

See `../test/integration/fixtures/tokens.go` for test token generation.

```go
// Generate test keys
keys, _ := fixtures.NewTestKeys()

// Build token
builder := fixtures.NewTestTokenBuilder(keys)
token, claims, _ := builder.BuildValidToken("user-1", "tenant-1", "admin")

// Use in tests
req.Header.Set("Authorization", "Bearer "+token)
```

### Mocking

```go
// Create mock verifier
mockVerifier := auth.NewTokenVerifierWithJWKS(
    "https://test.supabase.co",
    "test-audience",
    testJWKS,
)

mw := auth.NewMiddlewareWithVerifier(config, mockVerifier)
```

---

## Security Considerations

### Token Storage

- Never log full tokens
- Store refresh tokens securely (hashed)
- Use single-use refresh tokens
- Implement token family detection

### Replay Protection

```go
// Check for replay
isReplay, err := replayCache.IsReplay(ctx, tokenID)
if isReplay {
    // Alert security team
    alerts.DetectReplayAttack(ctx, tokenID, userID, tenantID, correlationID)
    return Error(401, "Token replay detected")
}
```

### Clock Skew

```go
// Tolerance: 5 minutes
config.ClockSkewTolerance = 5 * time.Minute
```

---

## Integration with Other Services

### Observability

The auth service integrates with the observability package:

```go
import "khanect/services/backend/observability/auth"

// Logging
logger := observability.NewLogger()
logger.LogAuthAttempt(ctx, true, userID, tenantID, nil, duration)

// Metrics
observability.RecordAuthSuccess()
observability.RecordAuthFailure("expired")

// Alerts
observability.RegisterAlertHandler(func(alert observability.Alert) {
    // Send to PagerDuty/Slack
})
```

### Security Validator

```go
import "khanect/services/backend/security/jwt"

config := jwt.DefaultSecurityConfig()
config.ExpectedIssuer = "https://your-project.supabase.co"

validator, _ := jwt.NewSecurityValidator(config, replayCache, logger)
result, _ := validator.ValidateToken(ctx, token, correlationID)
```

---

## Deployment

### Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-gateway
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: auth
        image: khanect/auth-gateway:latest
        env:
        - name: SUPABASE_URL
          valueFrom:
            secretKeyRef:
              name: supabase-secrets
              key: url
        - name: SUPABASE_ANON_KEY
          valueFrom:
            secretKeyRef:
              name: supabase-secrets
              key: anon-key
```

### Health Checks

```go
// Liveness probe
http.HandleFunc("/health/live", func(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(200)
    w.Write([]byte(`{"status":"alive"}`))
})

// Readiness probe
http.HandleFunc("/health/ready", func(w http.ResponseWriter, r *http.Request) {
    // Check JWKS cache is populated
    if !verifier.HasCachedKeys() {
        w.WriteHeader(503)
        return
    }
    w.WriteHeader(200)
})
```

---

## Performance

### Benchmarks

```bash
go test -bench=. -benchmem
```

Typical results:
- Token validation: ~5-15ms (with JWKS cache)
- Context extraction: <1μs
- Memory allocation: ~2KB per request

### Optimization Tips

1. **JWKS Caching**: Cache is pre-populated on startup
2. **Connection Pooling**: Reuse HTTP connections
3. **Lazy Loading**: Only validate when needed
4. **Skip Paths**: Configure paths that don't need auth

---

## Contributing

### Code Style

- Follow Go conventions (gofmt, golint)
- Add tests for new features
- Update documentation
- Run `go vet` before committing

### Pull Request Process

1. Create feature branch
2. Add tests and documentation
3. Run full test suite
4. Request review from security team
5. Merge after approval

---

## Support

- **Documentation**: [docs/10-system/auth-and-security.md](../../../docs/10-system/auth-and-security.md)
- **Issues**: GitHub Issues
- **Security**: security@khanect.health

---

## License

Proprietary - Khanect Omni Health

---

## Changelog

### v1.0.0 (Phase 11)

- Initial JWT authentication implementation
- Token verification with JWKS
- Token refresh mechanism
- Replay protection
- Multi-tenant context support
- Comprehensive observability
