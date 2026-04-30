package jwt

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"
)

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

type mockReplayCache struct {
	replays        map[string]bool
	isReplayErr    error
	markUsedErr    error
	isReplayCalled bool
	markUsedCalled bool
	lastJTI        string
}

func newMockReplayCache() *mockReplayCache {
	return &mockReplayCache{
		replays: make(map[string]bool),
	}
}

func (m *mockReplayCache) IsReplay(ctx context.Context, jti string) (bool, error) {
	m.isReplayCalled = true
	m.lastJTI = jti
	if m.isReplayErr != nil {
		return false, m.isReplayErr
	}
	return m.replays[jti], nil
}

func (m *mockReplayCache) MarkUsed(ctx context.Context, jti string, ttl time.Duration) error {
	m.markUsedCalled = true
	m.lastJTI = jti
	if m.markUsedErr != nil {
		return m.markUsedErr
	}
	m.replays[jti] = true
	return nil
}

type mockSecurityEventLogger struct {
	events []SecurityEvent
}

func (m *mockSecurityEventLogger) LogEvent(ctx context.Context, event SecurityEvent) {
	m.events = append(m.events, event)
}

func (m *mockSecurityEventLogger) LastEvent() *SecurityEvent {
	if len(m.events) == 0 {
		return nil
	}
	return &m.events[len(m.events)-1]
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

func validSecurityConfig() *SecurityConfig {
	return DefaultSecurityConfig().WithIssuer("https://auth.example.com")
}

func validTokenHeader() map[string]any {
	return map[string]any{
		"alg": "RS256",
		"typ": "JWT",
		"kid": "key1",
	}
}

func validTokenPayload(now time.Time) map[string]any {
	ts := now.Unix()
	return map[string]any{
		"iss": "https://auth.example.com",
		"aud": "authenticated",
		"iat": ts,
		"nbf": ts,
		"exp": ts + 3600,
		"jti": "unique-token-id-123",
	}
}

func makeToken(header, payload map[string]any) string {
	h, _ := json.Marshal(header)
	p, _ := json.Marshal(payload)
	return base64.RawURLEncoding.EncodeToString(h) + "." +
		base64.RawURLEncoding.EncodeToString(p) + ".signature"
}

func makeTokenFromStrings(headerJSON, payloadJSON string) string {
	return base64.RawURLEncoding.EncodeToString([]byte(headerJSON)) + "." +
		base64.RawURLEncoding.EncodeToString([]byte(payloadJSON)) + ".signature"
}

func mustCreateValidator(t *testing.T, config *SecurityConfig, cache ReplayCache, logger SecurityEventLogger) *SecurityValidator {
	t.Helper()
	v, err := NewSecurityValidator(config, cache, logger)
	if err != nil {
		t.Fatalf("NewSecurityValidator() error = %v", err)
	}
	return v
}

// ---------------------------------------------------------------------------
// 1. Constructor tests
// ---------------------------------------------------------------------------

func TestValidator_NewSecurityValidator(t *testing.T) {
	tests := []struct {
		name        string
		config      *SecurityConfig
		cache       ReplayCache
		logger      SecurityEventLogger
		wantErr     bool
		errContains string
		wantNoOp    bool
	}{
		{
			name:        "nil config",
			config:      nil,
			cache:       newMockReplayCache(),
			logger:      nil,
			wantErr:     true,
			errContains: "security config is required",
		},
		{
			name:        "invalid config missing issuer",
			config:      DefaultSecurityConfig(),
			cache:       newMockReplayCache(),
			logger:      nil,
			wantErr:     true,
			errContains: "invalid security config",
		},
		{
			name:        "nil cache",
			config:      validSecurityConfig(),
			cache:       nil,
			logger:      nil,
			wantErr:     true,
			errContains: "replay cache is required",
		},
		{
			name:     "nil logger uses NoOpEventLogger",
			config:   validSecurityConfig(),
			cache:    newMockReplayCache(),
			logger:   nil,
			wantErr:  false,
			wantNoOp: true,
		},
		{
			name:    "successful creation",
			config:  validSecurityConfig(),
			cache:   newMockReplayCache(),
			logger:  &mockSecurityEventLogger{},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			v, err := NewSecurityValidator(tt.config, tt.cache, tt.logger)
			if tt.wantErr {
				if err == nil {
					t.Fatal("expected error, got nil")
				}
				if !strings.Contains(err.Error(), tt.errContains) {
					t.Errorf("error = %q, want containing %q", err.Error(), tt.errContains)
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if v == nil {
				t.Fatal("expected validator, got nil")
			}
			if tt.wantNoOp {
				_, ok := v.eventLogger.(*NoOpEventLogger)
				if !ok {
					t.Error("expected NoOpEventLogger when logger is nil")
				}
			}
		})
	}
}

// ---------------------------------------------------------------------------
// 2. Token parsing tests
// ---------------------------------------------------------------------------

func TestValidator_ValidateToken_Parse(t *testing.T) {
	config := validSecurityConfig()
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	tests := []struct {
		name       string
		token      string
		wantField  string
		wantReason string
	}{
		{
			name:       "empty token",
			token:      "",
			wantField:  "token",
			wantReason: "parse failed",
		},
		{
			name:       "malformed jwt only two parts",
			token:      "header.payload",
			wantField:  "token",
			wantReason: "parse failed",
		},
		{
			name:       "invalid base64 in header",
			token:      "!!!invalid-base64.eyJpc3MiOiJ0ZXN0In0.signature",
			wantField:  "token",
			wantReason: "parse failed",
		},
		{
			name: "invalid base64 in payload",
			token: base64.RawURLEncoding.EncodeToString([]byte(`{"alg":"RS256","typ":"JWT","kid":"key1"}`)) +
				".!!!invalid-base64.signature",
			wantField:  "token",
			wantReason: "parse failed",
		},
		{
			name:       "invalid json in header",
			token:      makeTokenFromStrings("not json", `{"iss":"https://auth.example.com"}`),
			wantField:  "token",
			wantReason: "parse failed",
		},
		{
			name:       "invalid json in payload",
			token:      makeTokenFromStrings(`{"alg":"RS256","typ":"JWT","kid":"key1"}`, "not json"),
			wantField:  "claims",
			wantReason: "parse failed",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result, err := v.ValidateToken(context.Background(), tt.token, "corr-123")
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if result.Valid {
				t.Error("expected Valid = false")
			}
			if result.ValidationError == nil {
				t.Fatal("expected ValidationError, got nil")
			}
			if result.ValidationError.Field != tt.wantField {
				t.Errorf("Field = %q, want %q", result.ValidationError.Field, tt.wantField)
			}
			if result.ValidationError.Reason != tt.wantReason {
				t.Errorf("Reason = %q, want %q", result.ValidationError.Reason, tt.wantReason)
			}
		})
	}
}

func TestValidator_ValidateToken_ParseSuccess(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	token := makeToken(validTokenHeader(), validTokenPayload(now))
	result, err := v.ValidateToken(context.Background(), token, "corr-123")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if !result.Valid {
		t.Fatalf("expected token to be valid, got error: %v", result.ValidationError)
	}
	if result.Header == nil {
		t.Fatal("expected Header to be set")
	}
	if result.Header.Algorithm != "RS256" {
		t.Errorf("Algorithm = %q, want RS256", result.Header.Algorithm)
	}
	if result.Header.Type != "JWT" {
		t.Errorf("Type = %q, want JWT", result.Header.Type)
	}
	if result.Header.KeyID != "key1" {
		t.Errorf("KeyID = %q, want key1", result.Header.KeyID)
	}
	if result.TokenID != "unique-token-id-123" {
		t.Errorf("TokenID = %q, want unique-token-id-123", result.TokenID)
	}
}

// ---------------------------------------------------------------------------
// 3. Header validation tests
// ---------------------------------------------------------------------------

func TestValidator_ValidateToken_Header(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	tests := []struct {
		name       string
		header     map[string]any
		wantField  string
		wantReason string
	}{
		{
			name:       "missing typ",
			header:     map[string]any{"alg": "RS256", "kid": "key1"},
			wantField:  "typ",
			wantReason: "missing",
		},
		{
			name:       "wrong typ",
			header:     map[string]any{"alg": "RS256", "typ": "JWE", "kid": "key1"},
			wantField:  "typ",
			wantReason: "mismatch",
		},
		{
			name:       "missing alg",
			header:     map[string]any{"typ": "JWT", "kid": "key1"},
			wantField:  "alg",
			wantReason: "missing",
		},
		{
			name:       "disallowed algorithm",
			header:     map[string]any{"alg": "HS256", "typ": "JWT", "kid": "key1"},
			wantField:  "alg",
			wantReason: "not allowed",
		},
		{
			name:       "missing kid",
			header:     map[string]any{"alg": "RS256", "typ": "JWT"},
			wantField:  "kid",
			wantReason: "missing",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			token := makeToken(tt.header, validTokenPayload(now))
			result, err := v.ValidateToken(context.Background(), token, "corr-123")
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if result.Valid {
				t.Error("expected Valid = false")
			}
			if result.ValidationError == nil {
				t.Fatal("expected ValidationError, got nil")
			}
			if result.ValidationError.Field != tt.wantField {
				t.Errorf("Field = %q, want %q", result.ValidationError.Field, tt.wantField)
			}
			if result.ValidationError.Reason != tt.wantReason {
				t.Errorf("Reason = %q, want %q", result.ValidationError.Reason, tt.wantReason)
			}
		})
	}
}

func TestValidator_ValidateToken_ForbiddenAlgorithmNone(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	config.AllowedSigningAlgs = []string{"RS256", "ES256", "none"}
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	header := map[string]any{"alg": "none", "typ": "JWT", "kid": "key1"}
	token := makeToken(header, validTokenPayload(now))
	result, err := v.ValidateToken(context.Background(), token, "corr-123")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if result.Valid {
		t.Error("expected Valid = false")
	}
	if result.ValidationError == nil {
		t.Fatal("expected ValidationError, got nil")
	}
	if result.ValidationError.Field != "alg" {
		t.Errorf("Field = %q, want alg", result.ValidationError.Field)
	}
	if result.ValidationError.Reason != "forbidden" {
		t.Errorf("Reason = %q, want forbidden", result.ValidationError.Reason)
	}
}

// ---------------------------------------------------------------------------
// 4. Claims validation tests
// ---------------------------------------------------------------------------

func TestValidator_ValidateToken_Claims(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	tests := []struct {
		name       string
		payload    map[string]any
		wantField  string
		wantReason string
	}{
		{
			name:       "missing iss",
			payload:    withoutKey(validTokenPayload(now), "iss"),
			wantField:  "iss",
			wantReason: "missing",
		},
		{
			name: "invalid iss",
			payload: withKey(validTokenPayload(now), "iss", "https://wrong.example.com"),
			wantField:  "iss",
			wantReason: "mismatch",
		},
		{
			name:       "missing aud",
			payload:    withoutKey(validTokenPayload(now), "aud"),
			wantField:  "aud",
			wantReason: "missing",
		},
		{
			name:       "empty aud array",
			payload:    withKey(validTokenPayload(now), "aud", []string{}),
			wantField:  "aud",
			wantReason: "empty",
		},
		{
			name:       "invalid aud type number",
			payload:    withKey(validTokenPayload(now), "aud", 123),
			wantField:  "aud",
			wantReason: "invalid type",
		},
		{
			name:       "iat in future beyond clock skew",
			payload:    withKey(validTokenPayload(now), "iat", now.Add(10*time.Minute).Unix()),
			wantField:  "iat",
			wantReason: "future timestamp",
		},
		{
			name:       "iat too old beyond max token age",
			payload:    withKey(validTokenPayload(now), "iat", now.Add(-2*time.Hour).Unix()),
			wantField:  "iat",
			wantReason: "too old",
		},
		{
			name:       "nbf not yet valid",
			payload:    withKey(validTokenPayload(now), "nbf", now.Add(10*time.Minute).Unix()),
			wantField:  "nbf",
			wantReason: "not yet valid",
		},
		{
			name:       "missing exp",
			payload:    withoutKey(validTokenPayload(now), "exp"),
			wantField:  "exp",
			wantReason: "missing",
		},
		{
			name:       "expired token",
			payload:    withKey(validTokenPayload(now), "exp", now.Add(-10*time.Minute).Unix()),
			wantField:  "exp",
			wantReason: "expired",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			token := makeToken(validTokenHeader(), tt.payload)
			result, err := v.ValidateToken(context.Background(), token, "corr-123")
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if result.Valid {
				t.Error("expected Valid = false")
			}
			if result.ValidationError == nil {
				t.Fatal("expected ValidationError, got nil")
			}
			if result.ValidationError.Field != tt.wantField {
				t.Errorf("Field = %q, want %q", result.ValidationError.Field, tt.wantField)
			}
			if result.ValidationError.Reason != tt.wantReason {
				t.Errorf("Reason = %q, want %q", result.ValidationError.Reason, tt.wantReason)
			}
		})
	}
}

func TestValidator_ValidateToken_ValidToken(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	token := makeToken(validTokenHeader(), validTokenPayload(now))
	result, err := v.ValidateToken(context.Background(), token, "corr-123")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if !result.Valid {
		t.Fatalf("expected valid token, got error: %v", result.ValidationError)
	}
	if result.ValidationError != nil {
		t.Errorf("expected no ValidationError, got: %v", result.ValidationError)
	}
	if result.TokenID != "unique-token-id-123" {
		t.Errorf("TokenID = %q, want unique-token-id-123", result.TokenID)
	}
	if result.Header == nil {
		t.Fatal("expected Header to be populated")
	}
	if len(result.Claims) == 0 {
		t.Error("expected Claims to be populated")
	}
}

func TestValidator_ValidateToken_AudienceArray(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	payload := validTokenPayload(now)
	payload["aud"] = []string{"authenticated", "other"}

	token := makeToken(validTokenHeader(), payload)
	result, err := v.ValidateToken(context.Background(), token, "corr-123")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if !result.Valid {
		t.Fatalf("expected valid token, got error: %v", result.ValidationError)
	}
}

func TestValidator_ValidateToken_AudienceJSONArray(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	cache := newMockReplayCache()
	logger := &mockSecurityEventLogger{}
	v := mustCreateValidator(t, config, cache, logger)

	// When unmarshaled from JSON, arrays become []interface{}
	payload := validTokenPayload(now)
	payload["aud"] = []any{"authenticated"}

	token := makeToken(validTokenHeader(), payload)
	result, err := v.ValidateToken(context.Background(), token, "corr-123")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if !result.Valid {
		t.Fatalf("expected valid token, got error: %v", result.ValidationError)
	}
}

// ---------------------------------------------------------------------------
// 5. Replay protection tests
// ---------------------------------------------------------------------------

func TestValidator_ValidateToken_Replay(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()

	tests := []struct {
		name          string
		setupCache    func(*mockReplayCache)
		modifyPayload func(map[string]any) map[string]any
		wantField     string
		wantReason    string
		wantValid     bool
		wantMarkUsed  bool
	}{
		{
			name: "missing jti",
			modifyPayload: func(p map[string]any) map[string]any {
				return withoutKey(p, "jti")
			},
			wantField:  "jti",
			wantReason: "missing",
			wantValid:  false,
		},
		{
			name: "invalid jti type",
			modifyPayload: func(p map[string]any) map[string]any {
				return withKey(p, "jti", 123)
			},
			wantField:  "jti",
			wantReason: "invalid",
			wantValid:  false,
		},
		{
			name: "replay detected",
			setupCache: func(m *mockReplayCache) {
				m.replays["unique-token-id-123"] = true
			},
			modifyPayload: func(p map[string]any) map[string]any { return p },
			wantField:     "jti",
			wantReason:    "replay detected",
			wantValid:     false,
		},
		{
			name: "cache check failure",
			setupCache: func(m *mockReplayCache) {
				m.isReplayErr = errors.New("redis down")
			},
			modifyPayload: func(p map[string]any) map[string]any { return p },
			wantField:     "jti",
			wantReason:    "check failed",
			wantValid:     false,
		},
		{
			name: "cache mark failure",
			setupCache: func(m *mockReplayCache) {
				m.markUsedErr = errors.New("redis write failed")
			},
			modifyPayload: func(p map[string]any) map[string]any { return p },
			wantField:     "jti",
			wantReason:    "mark failed",
			wantValid:     false,
			wantMarkUsed:  true,
		},
		{
			name:          "successful first use",
			setupCache:    func(m *mockReplayCache) {},
			modifyPayload: func(p map[string]any) map[string]any { return p },
			wantValid:     true,
			wantMarkUsed:  true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cache := newMockReplayCache()
			if tt.setupCache != nil {
				tt.setupCache(cache)
			}
			logger := &mockSecurityEventLogger{}
			v := mustCreateValidator(t, config, cache, logger)

			payload := tt.modifyPayload(validTokenPayload(now))
			token := makeToken(validTokenHeader(), payload)
			result, err := v.ValidateToken(context.Background(), token, "corr-123")
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if result.Valid != tt.wantValid {
				t.Errorf("Valid = %v, want %v", result.Valid, tt.wantValid)
			}
			if !tt.wantValid {
				if result.ValidationError == nil {
					t.Fatal("expected ValidationError, got nil")
				}
				if result.ValidationError.Field != tt.wantField {
					t.Errorf("Field = %q, want %q", result.ValidationError.Field, tt.wantField)
				}
				if result.ValidationError.Reason != tt.wantReason {
					t.Errorf("Reason = %q, want %q", result.ValidationError.Reason, tt.wantReason)
				}
			}
			if cache.markUsedCalled != tt.wantMarkUsed {
				t.Errorf("MarkUsed called = %v, want %v", cache.markUsedCalled, tt.wantMarkUsed)
			}
		})
	}
}

// ---------------------------------------------------------------------------
// 6. Clock skew tests
// ---------------------------------------------------------------------------

func TestValidator_ValidateToken_ClockSkew(t *testing.T) {
	now := time.Now().UTC()
	config := validSecurityConfig()
	config.ClockSkewTolerance = 5 * time.Minute
	config.MaxTokenAge = 1 * time.Hour

	tests := []struct {
		name    string
		payload map[string]any
		wantValid bool
	}{
		{
			name: "expired within tolerance",
			payload: func() map[string]any {
				p := validTokenPayload(now)
				p["exp"] = now.Add(-3 * time.Minute).Unix()
				return p
			}(),
			wantValid: true,
		},
		{
			name: "iat slightly in future within tolerance",
			payload: func() map[string]any {
				p := validTokenPayload(now)
				p["iat"] = now.Add(3 * time.Minute).Unix()
				return p
			}(),
			wantValid: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cache := newMockReplayCache()
			logger := &mockSecurityEventLogger{}
			v := mustCreateValidator(t, config, cache, logger)

			token := makeToken(validTokenHeader(), tt.payload)
			result, err := v.ValidateToken(context.Background(), token, "corr-123")
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if result.Valid != tt.wantValid {
				t.Fatalf("Valid = %v, want %v; error = %v", result.Valid, tt.wantValid, result.ValidationError)
			}
		})
	}
}

// ---------------------------------------------------------------------------
// 7. Edge cases
// ---------------------------------------------------------------------------

func TestValidator_parseNumericDate(t *testing.T) {
	ts := time.Now().UTC().Unix()
	want := time.Unix(ts, 0).UTC()

	tests := []struct {
		name    string
		input   any
		want    time.Time
		wantErr bool
	}{
		{
			name:  "float64",
			input: float64(ts),
			want:  want,
		},
		{
			name:  "int64",
			input: int64(ts),
			want:  want,
		},
		{
			name:  "int",
			input: int(ts),
			want:  want,
		},
		{
			name:  "json.Number",
			input: json.Number(fmt.Sprintf("%d", ts)),
			want:  want,
		},
		{
			name:    "string",
			input:   "not a number",
			want:    time.Time{},
			wantErr: true,
		},
		{
			name:    "bool",
			input:   true,
			want:    time.Time{},
			wantErr: true,
		},
		{
			name:    "nil",
			input:   nil,
			want:    time.Time{},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := parseNumericDate(tt.input)
			if tt.wantErr {
				if err == nil {
					t.Fatal("expected error, got nil")
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if !got.Equal(tt.want) {
				t.Errorf("parseNumericDate() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestValidator_parseNumericDate_InvalidJsonNumber(t *testing.T) {
	_, err := parseNumericDate(json.Number("not-a-number"))
	if err == nil {
		t.Fatal("expected error for invalid json.Number, got nil")
	}
}

// ---------------------------------------------------------------------------
// Claim map helpers
// ---------------------------------------------------------------------------

func withoutKey(m map[string]any, key string) map[string]any {
	out := make(map[string]any, len(m))
	for k, v := range m {
		if k != key {
			out[k] = v
		}
	}
	return out
}

func withKey(m map[string]any, key string, value any) map[string]any {
	out := make(map[string]any, len(m))
	for k, v := range m {
		out[k] = v
	}
	out[key] = value
	return out
}
