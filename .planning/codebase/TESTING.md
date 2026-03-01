# Testing Patterns

**Analysis Date:** 2026-02-28

## Test Framework Overview

This codebase uses different testing frameworks per stack:

### TypeScript/React (Web and Mobile)

**Runner:**
- Vitest v3.0.0
- Config: `vitest.config.ts` in workspace root and per-app
  - Root: `/d/Khanect OMNI/vitest.config.ts`
  - Web: `/d/Khanect OMNI/apps/web/vitest.config.ts` (with React plugin and jsdom environment)
  - Mobile: `/d/Khanect OMNI/apps/mobile-staff/vitest.config.ts`
- Global test utilities enabled (`globals: true`)
- Environment: `jsdom` for web, `node` for shared packages

**Assertion Library:**
- Vitest's built-in `expect()` assertion library
- Optional: `@testing-library/jest-dom` for DOM matchers (in web)
- @testing-library/react v16.0.0 for component testing

**Run Commands:**
```bash
npm run test              # Watch mode
npm run test:run          # Run once (CI mode)
npm run test:coverage     # Generate coverage report
vitest watch             # Watch mode (auto-rerun on changes)
vitest --coverage        # Coverage report (v8 provider)
```

### Go (Backend Services)

**Testing:**
- Standard Go `testing` package
- No external test framework (pure Go stdlib)
- Test files: `*_test.go` co-located with source

**Structure:**
```go
// Example test function
func TestExtractBearerToken(t *testing.T) {
  tests := []struct {
    name       string
    input      string
    expected   string
    wantErr    bool
    errType    error
  }{
    {
      name:     "valid bearer token",
      input:    "Bearer valid-token-123",
      expected: "valid-token-123",
      wantErr:  false,
    },
  }

  for _, tt := range tests {
    t.Run(tt.name, func(t *testing.T) {
      result, err := extractBearerToken(tt.input)
      if (err != nil) != tt.wantErr {
        t.Errorf("extractBearerToken() error = %v, wantErr %v", err, tt.wantErr)
      }
      if result != tt.expected {
        t.Errorf("extractBearerToken() = %v, want %v", result, tt.expected)
      }
    })
  }
}
```

**Run Commands:**
```bash
go test ./...           # Run all tests
go test -v ./...        # Verbose output
go test -race ./...     # Data race detection
go test -cover ./...    # Coverage report
```

### Python (AI Service)

**Framework:**
- pytest
- FastAPI TestClient for HTTP testing
- Config: `conftest.py` for fixtures and setup

**Test Organization:**
```
projects/feature-stack-migration/services/ai/
├── tests/
│   ├── conftest.py          # Fixtures and configuration
│   ├── test_auth.py         # Auth endpoint tests
│   ├── test_safety.py       # Safety feature tests
│   ├── test_triage.py       # Triage endpoint tests
│   └── test_booking.py      # Booking endpoint tests
```

**Run Commands:**
```bash
pytest tests/                       # Run all tests
pytest tests/ -v                    # Verbose output
pytest tests/ --cov=app --cov-report=html  # Coverage report
pytest tests/test_auth.py -k "test_health_check"  # Run specific test
```

## TypeScript/React Testing Patterns

### Test File Organization

**Location Patterns:**
- **Co-located:** `src/lib/auth/token-manager.test.ts` next to `src/lib/auth/token-manager.ts`
- **Grouped:** `src/__tests__/lib/auth/token-manager.test.ts` (alternative)
- **Integration:** `src/test/integration/` directory
- **Security:** `src/test/security/` directory

**Naming:**
- Test file suffix: `.test.ts` or `.test.tsx`
- One test file per source file
- Use descriptive names: `token-manager.test.ts`, not `test.ts`

**Structure in `vitest.config.ts`:**
```typescript
test: {
  globals: true,
  environment: 'jsdom',  // For web components
  setupFiles: ['./src/test/setup.ts'],
  include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  exclude: ['**/node_modules/**', '**/.next/**'],
  coverage: {
    provider: 'v8',
    reporter: ['text', 'json', 'html'],
  },
}
```

### Test Setup

**Setup File (`src/test/setup.ts`):**
```typescript
import '@testing-library/jest-dom';
import { vi, afterEach } from 'vitest';

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock Next.js headers
vi.mock('next/headers', () => ({
  headers: () => new Headers(),
  cookies: () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
});
```

### Test Patterns

**Basic unit test:**
```typescript
describe('TokenManager', () => {
  it('should extract valid token from header', () => {
    const header = 'Bearer valid-token-123';
    const token = extractBearerToken(header);
    expect(token).toBe('valid-token-123');
  });

  it('should throw on invalid format', () => {
    const header = 'InvalidFormat token';
    expect(() => extractBearerToken(header)).toThrow();
  });
});
```

**Async test:**
```typescript
describe('fetchActiveTenants', () => {
  it('should fetch and return tenants', async () => {
    const tenants = await fetchActiveTenants();
    expect(Array.isArray(tenants)).toBe(true);
  });

  it('should handle fetch error', async () => {
    // Mock fetch to reject
    vi.global.fetch = vi.fn(() =>
      Promise.reject(new Error('Network error'))
    );

    await expect(fetchActiveTenants()).rejects.toThrow('Network error');
  });
});
```

**Component test with React Testing Library:**
```typescript
import { render, screen } from '@testing-library/react';

describe('SessionProvider', () => {
  it('should render children when authenticated', () => {
    render(
      <SessionProvider>
        <div>Test Content</div>
      </SessionProvider>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should show loading state initially', () => {
    render(
      <SessionProvider>
        <div>Content</div>
      </SessionProvider>
    );

    // Check for loading indicator or spinner
    expect(screen.queryByRole('status')).toBeInTheDocument();
  });
});
```

### Mocking Patterns

**Mock modules:**
```typescript
vi.mock('@/lib/auth', () => ({
  TokenManager: class {
    getToken() { return 'mock-token'; }
    isExpired() { return false; }
  },
}));
```

**Mock fetch:**
```typescript
vi.global.fetch = vi.fn((url) => {
  if (url.includes('/api/tenants')) {
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ data: [] }),
    });
  }
  return Promise.reject(new Error('Not found'));
});
```

**Clear mocks between tests:**
```typescript
afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});
```

## Go Testing Patterns

### Test File Location

**Convention:**
- Tests live in same package as source code
- File naming: `source_test.go` for `source.go`
- Example: `auth_test.go` tests `auth.go`

### Test Table Pattern

**Standard Go pattern:**
```go
func TestMapJWTError(t *testing.T) {
  tests := []struct {
    name                string
    inputErr            error
    correlationID       string
    expectedStatus      int
    expectedMessage     string
    expectedRefreshHint bool
  }{
    {
      name:            "missing token",
      inputErr:        ErrMissingToken,
      correlationID:   "test-123",
      expectedStatus:  401,
      expectedMessage: "Authorization token required",
    },
    {
      name:                "expired token",
      inputErr:            ErrExpiredToken,
      correlationID:       "test-123",
      expectedStatus:      401,
      expectedMessage:     "Token has expired",
      expectedRefreshHint: true,
    },
  }

  for _, tt := range tests {
    t.Run(tt.name, func(t *testing.T) {
      authErr := MapJWTError(tt.inputErr, tt.correlationID)

      if authErr.StatusCode != tt.expectedStatus {
        t.Errorf("StatusCode = %d, want %d", authErr.StatusCode, tt.expectedStatus)
      }

      if authErr.SafeMessage != tt.expectedMessage {
        t.Errorf("SafeMessage = %q, want %q", authErr.SafeMessage, tt.expectedMessage)
      }

      if authErr.RequiresRefresh != tt.expectedRefreshHint {
        t.Errorf("RequiresRefresh = %v, want %v", authErr.RequiresRefresh, tt.expectedRefreshHint)
      }
    })
  }
}
```

### Test Doubles

**Mock types:**
```go
// mockVerifier is a test double for TokenVerifier
type mockVerifier struct {
  claims *Claims
  err    error
}

func (m *mockVerifier) VerifyToken(tokenString string) (*Claims, error) {
  if m.err != nil {
    return nil, m.err
  }
  return m.claims, nil
}
```

**Test data generators:**
```go
func generateTestRSAKey() (*rsa.PrivateKey, error) {
  return rsa.GenerateKey(rand.Reader, 2048)
}

func generateValidToken(privateKey *rsa.PrivateKey, claims *Claims) (string, error) {
  jwtClaims := jwt.MapClaims{
    "sub":         claims.Subject,
    "iss":         claims.Issuer,
    "aud":         claims.Audience,
    "exp":         claims.ExpiresAt.Unix(),
    "iat":         claims.IssuedAt.Unix(),
  }

  token := jwt.NewWithClaims(jwt.SigningMethodRS256, jwtClaims)
  return token.SignedString(privateKey)
}
```

### HTTP Handler Testing

**Test HTTP middleware:**
```go
func TestHTTPMiddleware(t *testing.T) {
  config := &Config{
    SupabaseURL:     "https://test.supabase.co",
    SupabaseAnonKey: "test-key",
    SkipAuthPaths:   []string{"/health", "/public"},
  }

  httpMiddleware := NewHTTPMiddleware(config)

  t.Run("skip auth path", func(t *testing.T) {
    handler := httpMiddleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
      w.WriteHeader(http.StatusOK)
      w.Write([]byte("success"))
    }))

    req := httptest.NewRequest("GET", "/health", nil)
    rec := httptest.NewRecorder()

    handler.ServeHTTP(rec, req)

    if rec.Code != http.StatusOK {
      t.Errorf("Status = %d, want %d", rec.Code, http.StatusOK)
    }

    // Check correlation ID is set
    if rec.Header().Get("X-Correlation-ID") == "" {
      t.Error("X-Correlation-ID header not set")
    }
  })

  t.Run("missing authorization header", func(t *testing.T) {
    handler := httpMiddleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
      t.Error("Handler should not be called")
    }))

    req := httptest.NewRequest("GET", "/api/protected", nil)
    rec := httptest.NewRecorder()

    handler.ServeHTTP(rec, req)

    if rec.Code != http.StatusUnauthorized {
      t.Errorf("Status = %d, want %d", rec.Code, http.StatusUnauthorized)
    }
  })
}
```

## Python Testing Patterns

### Pytest Fixtures

**Fixtures in `conftest.py`:**
```python
import pytest
from datetime import datetime, timedelta
import jwt
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import app
from models.schemas import TenantContext, UserRole

TEST_JWT_SECRET = "test-secret-key-for-unit-tests-only"
TEST_TENANT_ID = "test-tenant-123"
TEST_USER_ID = "test-user-456"

def get_test_settings() -> Settings:
    """Get test settings."""
    return Settings(
        APP_NAME="Khanect AI Service Test",
        DEBUG=True,
        ENVIRONMENT="test",
        JWT_SECRET=TEST_JWT_SECRET,
        JWT_ALGORITHM="HS256",
        JWT_AUDIENCE="authenticated",
        JWT_ISSUER="https://supabase.khanect.in/auth/v1",
    )

# Override settings for tests
app.dependency_overrides[get_settings] = get_test_settings

@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    """Create a test client."""
    with TestClient(app) as test_client:
        yield test_client

@pytest.fixture
def valid_token() -> str:
    """Generate a valid JWT token for testing."""
    payload = {
        "sub": TEST_USER_ID,
        "tenant_id": TEST_TENANT_ID,
        "tenant_slug": "test-hospital",
        "tenant_name": "Test Hospital",
        "role": "provider",
        "permissions": ["read:patients", "write:notes"],
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(hours=1),
        "aud": "authenticated",
        "iss": "https://supabase.khanect.in/auth/v1",
    }

    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")

@pytest.fixture
def expired_token() -> str:
    """Generate an expired JWT token for testing."""
    payload = {
        "sub": TEST_USER_ID,
        "tenant_id": TEST_TENANT_ID,
        "role": "provider",
        "iat": datetime.utcnow() - timedelta(hours=2),
        "exp": datetime.utcnow() - timedelta(hours=1),
        "aud": "authenticated",
        "iss": "https://supabase.khanect.in/auth/v1",
    }

    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")

@pytest.fixture
def auth_headers(valid_token: str) -> dict:
    """Get authorization headers with valid token."""
    return {"Authorization": f"Bearer {valid_token}"}

@pytest.fixture
def admin_headers(admin_token: str) -> dict:
    """Get authorization headers with admin token."""
    return {"Authorization": f"Bearer {admin_token}"}

@pytest.fixture(autouse=True)
def reset_registry():
    """Reset tool registry before each test."""
    from tools.registry import registry

    # Store original state
    original_tools = registry._tools.copy()
    original_metadata = registry._metadata.copy()

    yield

    # Restore original state after test
    registry._tools = original_tools
    registry._metadata = original_metadata
```

### Test Classes

**Organized by feature:**
```python
class TestHealthEndpoint:
    """Tests for health check endpoint."""

    def test_health_check_success(self, client: TestClient):
        """Test health check returns 200."""
        response = client.get("/health")

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["version"] == "1.0.0"

    def test_health_check_no_auth_required(self, client: TestClient):
        """Test health check doesn't require authentication."""
        response = client.get("/health")
        assert response.status_code == 200

class TestAuthentication:
    """Tests for JWT authentication."""

    def test_tenant_context_with_valid_token(self, client: TestClient, auth_headers: dict):
        """Test getting tenant context with valid token."""
        response = client.get("/api/ai/tenant", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert data["tenant_id"] == "test-tenant-123"
        assert data["role"] == "provider"

    def test_tenant_context_with_expired_token(self, client: TestClient, expired_token: str):
        """Test that expired token returns 401."""
        headers = {"Authorization": f"Bearer {expired_token}"}
        response = client.get("/api/ai/tenant", headers=headers)

        assert response.status_code == 401
        data = response.json()
        assert data["error"] == "AuthenticationError"
        assert "expired" in data["message"].lower()

class TestAuthorization:
    """Tests for role-based access control."""

    def test_admin_stats_requires_admin(self, client: TestClient, auth_headers: dict):
        """Test that admin stats endpoint requires admin role."""
        response = client.get("/api/ai/admin/stats", headers=auth_headers)

        assert response.status_code == 403
        data = response.json()
        assert data["error"] == "AuthorizationError"

    def test_admin_stats_with_admin_token(self, client: TestClient, admin_headers: dict):
        """Test that admin can access stats endpoint."""
        response = client.get("/api/ai/admin/stats", headers=admin_headers)

        assert response.status_code == 200
        data = response.json()
        assert "service" in data
        assert "tools" in data
```

### Async Test Patterns

**Async endpoint testing:**
```python
class TestQueryEndpoints:
    """Tests for agent query endpoints."""

    def test_query_with_valid_request(self, client: TestClient, auth_headers: dict):
        """Test valid query request."""
        request_data = {
            "query": "What is the patient count?",
            "context": {"department": "cardiology"},
        }

        response = client.post("/api/ai/query", json=request_data, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert "content" in data
        assert "session_id" in data
        assert "tool_calls" in data
        assert "tokens_used" in data

    def test_query_with_session_id(self, client: TestClient, auth_headers: dict):
        """Test query with session ID for conversation continuity."""
        request_data = {
            "query": "Hello",
            "session_id": "test-session-123",
        }

        response = client.post("/api/ai/query", json=request_data, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert data["session_id"] == "test-session-123"
```

## Common Testing Patterns Across Stacks

### Error Handling Tests

**TypeScript pattern:**
```typescript
it('should handle network errors gracefully', async () => {
  vi.global.fetch = vi.fn(() =>
    Promise.reject(new Error('Network error'))
  );

  await expect(fetchActiveTenants()).rejects.toThrow('Network error');
});
```

**Go pattern:**
```go
t.Run("network error handling", func(t *testing.T) {
  result, err := validateRefreshToken(ctx, "invalid-token")

  if err == nil {
    t.Error("Expected error for invalid token")
  }

  if !errors.Is(err, ErrInvalidTokenFormat) {
    t.Errorf("Got %v, want ErrInvalidTokenFormat", err)
  }
})
```

**Python pattern:**
```python
def test_network_error_handling(self, client: TestClient):
    """Test handling of network errors."""
    # Mock the dependency
    with patch('app.auth.jwt.decode') as mock_decode:
        mock_decode.side_effect = jwt.InvalidTokenError("Invalid token")

        headers = {"Authorization": "Bearer invalid"}
        response = client.get("/api/ai/tenant", headers=headers)

        assert response.status_code == 401
```

### Test Coverage

**Requirements:**
- Web: Target 80%+ coverage for critical paths (auth, API)
- Go: Target 85%+ for auth and error handling
- Python: Target 80%+ for API endpoints

**View Coverage:**
```bash
# TypeScript/React
npm run test:coverage

# Go
go test -cover ./...
go test -coverprofile=coverage.out ./... && go tool cover -html=coverage.out

# Python
pytest --cov=app --cov-report=html tests/
# View: htmlcov/index.html
```

---

*Testing analysis: 2026-02-28*
