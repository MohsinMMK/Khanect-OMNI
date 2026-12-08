package auth

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/golang-jwt/jwt/v5"
)

// countingProfileQueryer records whether the revocation lookup ran.
type countingProfileQueryer struct {
	calls int
}

func (q *countingProfileQueryer) GetProfileStatus(context.Context, string) (string, error) {
	q.calls++
	return "active", nil
}

func authHandlerTestToken(t *testing.T, secret string, mutate func(jwt.MapClaims)) string {
	t.Helper()
	claims := jwt.MapClaims{
		"sub":       "6f1c2b8e-2d4a-4c1e-9a77-3f5b2e8d9c10",
		"iss":       "https://test.supabase.co/auth/v1",
		"aud":       "authenticated",
		"exp":       time.Now().Add(time.Hour).Unix(),
		"iat":       time.Now().Unix(),
		"role":      "authenticated",
		"tenant_id": "tenant-123",
	}
	if mutate != nil {
		mutate(claims)
	}
	token, err := generateTestHMACToken(secret, claims)
	if err != nil {
		t.Fatalf("generateTestHMACToken() error = %v", err)
	}
	return token
}

func withCountingQueryer(t *testing.T) *countingProfileQueryer {
	t.Helper()
	q := &countingProfileQueryer{}
	old := defaultQueryer
	defaultQueryer = q
	t.Cleanup(func() { defaultQueryer = old })
	return q
}

func TestEncoreAuthHandler_MissingSubIsUnauthenticated(t *testing.T) {
	secret := "test-secret-claims"
	t.Setenv("SUPABASE_JWT_SECRET", secret)
	t.Setenv("EMERGENCY_JWT_SECRET", "")

	for name, mutate := range map[string]func(jwt.MapClaims){
		"absent":     func(c jwt.MapClaims) { delete(c, "sub") },
		"empty":      func(c jwt.MapClaims) { c["sub"] = "" },
		"whitespace": func(c jwt.MapClaims) { c["sub"] = "   " },
		"non-string": func(c jwt.MapClaims) { c["sub"] = 12345 },
	} {
		t.Run(name, func(t *testing.T) {
			q := withCountingQueryer(t)
			uid, uc, err := EncoreAuthHandler(context.Background(), authHandlerTestToken(t, secret, mutate))
			if errs.Code(err) != errs.Unauthenticated {
				t.Fatalf("EncoreAuthHandler() error = %v (code %v), want Unauthenticated", err, errs.Code(err))
			}
			if uid != "" || uc != nil {
				t.Fatalf("missing sub authenticated uid=%q ctx=%v", uid, uc)
			}
			if q.calls != 0 {
				t.Fatal("revocation lookup should not run for a token without a subject")
			}
			rec := httptest.NewRecorder()
			errs.HTTPError(rec, err)
			if rec.Code != http.StatusUnauthorized {
				t.Fatalf("HTTP status = %d, want 401", rec.Code)
			}
		})
	}
}

func TestEncoreAuthHandler_RequiresAuthenticatedAudience(t *testing.T) {
	secret := "test-secret-aud"
	t.Setenv("SUPABASE_JWT_SECRET", secret)
	t.Setenv("EMERGENCY_JWT_SECRET", "")

	rejected := map[string]func(jwt.MapClaims){
		"missing aud":        func(c jwt.MapClaims) { delete(c, "aud") },
		"other aud":          func(c jwt.MapClaims) { c["aud"] = "test-audience" },
		"service_role key":   func(c jwt.MapClaims) { delete(c, "aud"); delete(c, "sub"); c["role"] = "service_role" },
		"anon key":           func(c jwt.MapClaims) { delete(c, "aud"); delete(c, "sub"); c["role"] = "anon" },
		"aud array mismatch": func(c jwt.MapClaims) { c["aud"] = []string{"anon", "service_role"} },
	}
	for name, mutate := range rejected {
		t.Run(name, func(t *testing.T) {
			withCountingQueryer(t)
			uid, uc, err := EncoreAuthHandler(context.Background(), authHandlerTestToken(t, secret, mutate))
			if err == nil || uid != "" || uc != nil {
				t.Fatalf("EncoreAuthHandler() = (%q, %v, %v), want rejection", uid, uc, err)
			}
		})
	}

	accepted := map[string]func(jwt.MapClaims){
		"aud string": nil,
		"aud array":  func(c jwt.MapClaims) { c["aud"] = []string{"authenticated"} },
	}
	for name, mutate := range accepted {
		t.Run(name, func(t *testing.T) {
			q := withCountingQueryer(t)
			uid, uc, err := EncoreAuthHandler(context.Background(), authHandlerTestToken(t, secret, mutate))
			if err != nil {
				t.Fatalf("EncoreAuthHandler() error = %v", err)
			}
			if string(uid) != "6f1c2b8e-2d4a-4c1e-9a77-3f5b2e8d9c10" || uc.TenantID != "tenant-123" {
				t.Fatalf("EncoreAuthHandler() = (%q, %+v)", uid, uc)
			}
			if q.calls != 1 {
				t.Fatalf("revocation lookups = %d, want 1", q.calls)
			}
		})
	}
}

func TestEncoreAuthHandler_EmergencyTokenStillAccepted(t *testing.T) {
	setupEmergencyEnv(t)
	t.Setenv("SUPABASE_JWT_SECRET", "supabase-secret-different-from-emergency")
	withCountingQueryer(t)

	resp, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
		Token:  testEmergencyAccessToken,
		UserID: testEmergencyUserID,
	})
	if err != nil {
		t.Fatalf("ActivateEmergencyAccess() error = %v", err)
	}

	uid, uc, err := EncoreAuthHandler(context.Background(), resp.AccessToken)
	if err != nil {
		t.Fatalf("EncoreAuthHandler() emergency token error = %v", err)
	}
	if string(uid) != testEmergencyUserID || !uc.IsEmergency {
		t.Fatalf("EncoreAuthHandler() = (%q, %+v), want emergency context", uid, uc)
	}
}

// TestEncoreAuthHandler_BadTokensAreUnauthenticated: invalid credentials must
// map to 401, not 500. On public endpoints Encore only continues
// unauthenticated for errs.Unauthenticated; any other code aborts the request.
func TestEncoreAuthHandler_BadTokensAreUnauthenticated(t *testing.T) {
	secret := "test-secret-bad-tokens"
	t.Setenv("SUPABASE_JWT_SECRET", secret)
	t.Setenv("EMERGENCY_JWT_SECRET", "")

	cases := map[string]string{
		"garbage":           "not-a-jwt",
		"empty":             "",
		"expired":           authHandlerTestToken(t, secret, func(c jwt.MapClaims) { c["exp"] = time.Now().Add(-time.Hour).Unix() }),
		"wrong secret":      authHandlerTestToken(t, "some-other-secret", nil),
		"future iat":        authHandlerTestToken(t, secret, func(c jwt.MapClaims) { c["iat"] = time.Now().Add(time.Hour).Unix() }),
		"non-uuid subject":  authHandlerTestToken(t, secret, func(c jwt.MapClaims) { c["sub"] = "user-123" }),
		"wrong audience":    authHandlerTestToken(t, secret, func(c jwt.MapClaims) { c["aud"] = "anon" }),
		"alg none":          "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiI2ZjFjMmI4ZS0yZDRhLTRjMWUtOWE3Ny0zZjViMmU4ZDljMTAifQ.",
		"missing exp claim": authHandlerTestToken(t, secret, func(c jwt.MapClaims) { delete(c, "exp") }),
	}
	for name, token := range cases {
		t.Run(name, func(t *testing.T) {
			q := withCountingQueryer(t)
			uid, uc, err := EncoreAuthHandler(context.Background(), token)
			if uid != "" || uc != nil {
				t.Fatalf("bad token authenticated uid=%q ctx=%v", uid, uc)
			}
			assertAuthHandlerStatus(t, err, errs.Unauthenticated, http.StatusUnauthorized)
			if q.calls != 0 {
				t.Fatal("revocation lookup must not run for an invalid token")
			}
		})
	}
}

func TestEncoreAuthHandler_JWKSUnavailableIsRetryable(t *testing.T) {
	t.Setenv("SUPABASE_JWT_SECRET", "")
	t.Setenv("EMERGENCY_JWT_SECRET", "")
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusBadGateway)
	}))
	defer srv.Close()
	t.Setenv("SUPABASE_URL", srv.URL)

	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	tok := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{
		"sub": "6f1c2b8e-2d4a-4c1e-9a77-3f5b2e8d9c10",
		"aud": "authenticated",
		"exp": time.Now().Add(time.Hour).Unix(),
		"iat": time.Now().Unix(),
	})
	tok.Header["kid"] = "kid-unavailable-test"
	signed, err := tok.SignedString(key)
	if err != nil {
		t.Fatal(err)
	}

	withCountingQueryer(t)
	_, _, err = EncoreAuthHandler(context.Background(), signed)
	assertAuthHandlerStatus(t, err, errs.Unavailable, http.StatusServiceUnavailable)
}

func TestEncoreAuthHandler_RoleAndTenantFromAppMetadata(t *testing.T) {
	secret := "test-secret-app-metadata"
	t.Setenv("SUPABASE_JWT_SECRET", secret)
	t.Setenv("EMERGENCY_JWT_SECRET", "")

	cases := []struct {
		name       string
		mutate     func(jwt.MapClaims)
		wantRole   string
		wantTenant string
	}{
		{
			name: "real Supabase token: Postgres role ignored, app_metadata wins",
			mutate: func(c jwt.MapClaims) {
				delete(c, "tenant_id")
				c["app_metadata"] = map[string]any{"role": "provider", "tenant_id": "550e8400-e29b-41d4-a716-446655440000"}
			},
			wantRole:   "provider",
			wantTenant: "550e8400-e29b-41d4-a716-446655440000",
		},
		{
			name: "app_metadata tenant overrides top-level claim",
			mutate: func(c jwt.MapClaims) {
				c["app_metadata"] = map[string]any{"role": "admin", "tenant_id": "550e8400-e29b-41d4-a716-446655440000"}
			},
			wantRole:   "admin",
			wantTenant: "550e8400-e29b-41d4-a716-446655440000",
		},
		{
			name:       "no app_metadata role leaves role empty (denied by guards)",
			mutate:     nil,
			wantRole:   "",
			wantTenant: "tenant-123",
		},
		{
			name: "user_metadata is never trusted",
			mutate: func(c jwt.MapClaims) {
				delete(c, "tenant_id")
				c["user_metadata"] = map[string]any{"role": "super_admin", "tenant_id": "550e8400-e29b-41d4-a716-4466554400ff"}
			},
			wantRole:   "",
			wantTenant: "",
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			withCountingQueryer(t)
			_, uc, err := EncoreAuthHandler(context.Background(), authHandlerTestToken(t, secret, tc.mutate))
			if err != nil {
				t.Fatalf("EncoreAuthHandler() error = %v", err)
			}
			if uc.Role != tc.wantRole || uc.TenantID != tc.wantTenant {
				t.Fatalf("role/tenant = %q/%q, want %q/%q", uc.Role, uc.TenantID, tc.wantRole, tc.wantTenant)
			}
		})
	}
}
