package auth

import (
	"context"
	"errors"
	"strings"
	"testing"
	"time"

	"backend/auditlog"
	"encore.dev/beta/errs"
	"github.com/golang-jwt/jwt/v5"
)

const (
	testEmergencyAccessToken = "test-emergency-token"
	testEmergencyJWTSecret   = "test-emergency-jwt-secret-0123456789abcdef"
	testEmergencyUserID      = "6f1c2b8e-2d4a-4c1e-9a77-3f5b2e8d9c10"
)

func init() {
	// Disable Encore-specific logging outside runtime so go test works.
	emergencyAuditLogFn = func(ctx context.Context, entry auditlog.Entry) error {
		return nil
	}
	emergencyLogger.Error = func(string, ...any) {}
	emergencyLogger.Warn = func(string, ...any) {}
	emergencyLogger.Info = func(string, ...any) {}
}

// setupEmergencyEnv configures a valid emergency setup and a fresh limiter and
// audit sink for one test.
func setupEmergencyEnv(t *testing.T) *[]auditlog.Entry {
	t.Helper()
	t.Setenv("EMERGENCY_ACCESS_TOKEN", testEmergencyAccessToken)
	t.Setenv("EMERGENCY_TOKEN", "")
	t.Setenv("EMERGENCY_JWT_SECRET", testEmergencyJWTSecret)
	t.Setenv("SUPABASE_JWT_SECRET", "")

	originalLimiter := emergencyAttemptLimiter
	originalAudit := emergencyAuditLogFn
	originalSupabaseSecret := secrets.SupabaseJWTSecret
	t.Cleanup(func() {
		emergencyAttemptLimiter = originalLimiter
		emergencyAuditLogFn = originalAudit
		secrets.SupabaseJWTSecret = originalSupabaseSecret
	})

	emergencyAttemptLimiter = newEmergencyAttemptLimiter()
	secrets.SupabaseJWTSecret = ""
	var entries []auditlog.Entry
	emergencyAuditLogFn = func(_ context.Context, entry auditlog.Entry) error {
		entries = append(entries, entry)
		return nil
	}
	return &entries
}

func requireErrCode(t *testing.T, err error, want errs.ErrCode) *errs.Error {
	t.Helper()
	var apiErr *errs.Error
	if !errors.As(err, &apiErr) || apiErr.Code != want {
		t.Fatalf("error = %v, want code %v", err, want)
	}
	return apiErr
}

func TestActivateEmergencyAccess_ValidTokenReturnsAuditedJWT(t *testing.T) {
	audits := setupEmergencyEnv(t)

	resp, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
		Token:  testEmergencyAccessToken,
		UserID: strings.ToUpper(testEmergencyUserID),
	})
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}
	if resp.AccessToken == "" {
		t.Fatal("expected access token")
	}
	if time.Until(resp.ExpiresAt) > 16*time.Minute || time.Until(resp.ExpiresAt) < 14*time.Minute {
		t.Fatalf("unexpected expiration: %v", resp.ExpiresAt)
	}

	claims, err := ValidateEmergencyToken(resp.AccessToken)
	if err != nil {
		t.Fatalf("expected valid emergency token, got %v", err)
	}
	if claims.Sub != testEmergencyUserID {
		t.Fatalf("sub = %s, want canonical %s", claims.Sub, testEmergencyUserID)
	}
	if claims.Role != "super_admin" || !claims.IsEmergency {
		t.Fatalf("claims = %+v, want emergency super_admin", claims)
	}

	if len(*audits) != 1 {
		t.Fatalf("audit entries = %d, want 1", len(*audits))
	}
	entry := (*audits)[0]
	if entry.Action != "EMERGENCY_ACCESS_ACTIVATED" || entry.UserID.String() != testEmergencyUserID {
		t.Fatalf("audit entry = %+v", entry)
	}
}

func TestActivateEmergencyAccess_InvalidTokenIsDenied(t *testing.T) {
	audits := setupEmergencyEnv(t)

	for _, token := range []string{"wrong-token", "", testEmergencyAccessToken + "x", testEmergencyAccessToken[:5]} {
		_, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
			Token:  token,
			UserID: testEmergencyUserID,
		})
		apiErr := requireErrCode(t, err, errs.PermissionDenied)
		if apiErr.Message != "invalid emergency token" {
			t.Fatalf("message = %q", apiErr.Message)
		}
	}
	if len(*audits) != 0 {
		t.Fatalf("denied attempts must not be audited as activations, got %d", len(*audits))
	}
}

func TestActivateEmergencyAccess_NilRequestIsDenied(t *testing.T) {
	setupEmergencyEnv(t)
	_, err := ActivateEmergencyAccess(context.Background(), nil)
	requireErrCode(t, err, errs.PermissionDenied)
}

func TestActivateEmergencyAccess_TokenNotConfigured(t *testing.T) {
	setupEmergencyEnv(t)
	t.Setenv("EMERGENCY_ACCESS_TOKEN", "")
	t.Setenv("EMERGENCY_TOKEN", "")

	_, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
		Token:  "",
		UserID: testEmergencyUserID,
	})
	requireErrCode(t, err, errs.PermissionDenied)
}

func TestActivateEmergencyAccess_RejectsNonUUIDUserID(t *testing.T) {
	audits := setupEmergencyEnv(t)

	for _, userID := range []string{"", "user-123", "00000000-0000-0000-0000-000000000000", "6f1c2b8e-2d4a-4c1e-9a77", "'; DROP TABLE profiles; --"} {
		_, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
			Token:  testEmergencyAccessToken,
			UserID: userID,
		})
		requireErrCode(t, err, errs.InvalidArgument)
	}
	if len(*audits) != 0 {
		t.Fatalf("invalid user IDs must not be audited as activations, got %d", len(*audits))
	}
}

func TestActivateEmergencyAccess_RequiresDedicatedSigningSecret(t *testing.T) {
	tests := []struct {
		name           string
		emergency      string
		supabaseEnv    string
		supabaseSecret string
	}{
		{name: "unset, no fallback to supabase env secret", emergency: "", supabaseEnv: testEmergencyJWTSecret},
		{name: "unset, no fallback to supabase encore secret", emergency: "", supabaseSecret: testEmergencyJWTSecret},
		{name: "too short", emergency: "short-secret"},
		{name: "reuses supabase env secret", emergency: testEmergencyJWTSecret, supabaseEnv: testEmergencyJWTSecret},
		{name: "reuses supabase encore secret", emergency: testEmergencyJWTSecret, supabaseSecret: testEmergencyJWTSecret},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			audits := setupEmergencyEnv(t)
			t.Setenv("EMERGENCY_JWT_SECRET", tt.emergency)
			t.Setenv("SUPABASE_JWT_SECRET", tt.supabaseEnv)
			secrets.SupabaseJWTSecret = tt.supabaseSecret

			resp, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
				Token:  testEmergencyAccessToken,
				UserID: testEmergencyUserID,
			})
			if resp != nil {
				t.Fatal("expected no token when the dedicated signing secret is unusable")
			}
			apiErr := requireErrCode(t, err, errs.FailedPrecondition)
			if apiErr.Message != "emergency access not configured" {
				t.Fatalf("message = %q", apiErr.Message)
			}
			if len(*audits) != 0 {
				t.Fatalf("audit entries = %d, want 0", len(*audits))
			}
		})
	}
}

func TestActivateEmergencyAccess_AuditFailureWithholdsToken(t *testing.T) {
	setupEmergencyEnv(t)
	emergencyAuditLogFn = func(context.Context, auditlog.Entry) error {
		return errors.New("audit sink down")
	}

	resp, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
		Token:  testEmergencyAccessToken,
		UserID: testEmergencyUserID,
	})
	if resp != nil {
		t.Fatal("token must not be returned when the audit write fails")
	}
	apiErr := requireErrCode(t, err, errs.Unavailable)
	if strings.Contains(apiErr.Message, "audit sink down") {
		t.Fatalf("message leaks internal error: %q", apiErr.Message)
	}
}

func TestActivateEmergencyAccess_RateLimited(t *testing.T) {
	setupEmergencyEnv(t)

	var limited int
	for i := 0; i < 20; i++ {
		_, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
			Token:  "guess",
			UserID: testEmergencyUserID,
		})
		var apiErr *errs.Error
		if errors.As(err, &apiErr) && apiErr.Code == errs.ResourceExhausted {
			limited++
		}
	}
	if limited < 14 {
		t.Fatalf("rate-limited attempts = %d of 20, want at least 14 (burst 5)", limited)
	}

	// Even the correct token is refused while the limiter is exhausted.
	_, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
		Token:  testEmergencyAccessToken,
		UserID: testEmergencyUserID,
	})
	requireErrCode(t, err, errs.ResourceExhausted)
}

func TestConstantTimeTokenEqual(t *testing.T) {
	if !constantTimeTokenEqual("abc", "abc") {
		t.Fatal("equal tokens should match")
	}
	for _, other := range []string{"", "abd", "abcd", "ab"} {
		if constantTimeTokenEqual(other, "abc") {
			t.Fatalf("%q should not match", other)
		}
	}
}

func signEmergencyTestToken(t *testing.T, method jwt.SigningMethod, key any, claims jwt.MapClaims) string {
	t.Helper()
	tokenString, err := jwt.NewWithClaims(method, claims).SignedString(key)
	if err != nil {
		t.Fatalf("failed to sign token: %v", err)
	}
	return tokenString
}

func TestValidateEmergencyToken_Rejections(t *testing.T) {
	setupEmergencyEnv(t)
	valid := jwt.MapClaims{
		"sub":       testEmergencyUserID,
		"emergency": true,
		"role":      "super_admin",
		"exp":       time.Now().Add(10 * time.Minute).Unix(),
		"iat":       time.Now().Unix(),
	}
	with := func(key string, value any) jwt.MapClaims {
		c := jwt.MapClaims{}
		for k, v := range valid {
			c[k] = v
		}
		if value == nil {
			delete(c, key)
		} else {
			c[key] = value
		}
		return c
	}

	tests := []struct {
		name  string
		token string
	}{
		{name: "expired", token: signEmergencyTestToken(t, jwt.SigningMethodHS256, []byte(testEmergencyJWTSecret), with("exp", time.Now().Add(-time.Hour).Unix()))},
		{name: "wrong secret", token: signEmergencyTestToken(t, jwt.SigningMethodHS256, []byte("another-secret-0123456789abcdef-xyz"), valid)},
		{name: "not emergency", token: signEmergencyTestToken(t, jwt.SigningMethodHS256, []byte(testEmergencyJWTSecret), with("emergency", nil))},
		{name: "non-uuid subject", token: signEmergencyTestToken(t, jwt.SigningMethodHS256, []byte(testEmergencyJWTSecret), with("sub", "user-123"))},
		{name: "HS512 not accepted", token: signEmergencyTestToken(t, jwt.SigningMethodHS512, []byte(testEmergencyJWTSecret), valid)},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if _, err := ValidateEmergencyToken(tt.token); err == nil {
				t.Fatal("expected ValidateEmergencyToken to reject the token")
			}
		})
	}

	t.Run("secret unset disables validation", func(t *testing.T) {
		token := signEmergencyTestToken(t, jwt.SigningMethodHS256, []byte(testEmergencyJWTSecret), valid)
		t.Setenv("EMERGENCY_JWT_SECRET", "")
		if _, err := ValidateEmergencyToken(token); err == nil {
			t.Fatal("expected rejection when the emergency secret is unset")
		}
	})
}
