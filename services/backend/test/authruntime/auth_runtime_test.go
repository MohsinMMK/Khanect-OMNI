package authruntime

import (
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

func reminderBody(patientID string) map[string]any {
	return map[string]any{
		"patient_id":   patientID,
		"type":         "sms",
		"scheduled_at": time.Now().Add(24 * time.Hour).UTC().Format(time.RFC3339),
		"content":      "Follow-up visit tomorrow",
	}
}

func reminderIDs(t *testing.T, r response) []string {
	t.Helper()
	list, _ := r.Body["reminders"].([]any)
	ids := make([]string, 0, len(list))
	for _, item := range list {
		m, _ := item.(map[string]any)
		id, _ := m["id"].(string)
		ids = append(ids, id)
	}
	return ids
}

func contains(ids []string, id string) bool {
	for _, x := range ids {
		if x == id {
			return true
		}
	}
	return false
}

// An authenticated staff member creates and reads tenant-scoped data through
// the real runtime; the tenant comes from the token alone.
func TestRuntime_AuthenticatedTenantScopedCall(t *testing.T) {
	tenantA := uuid.NewString()
	staff := newUser(tenantA, "provider")
	tok := staff.token(t)

	created := call(t, http.MethodPost, "/engagement/reminders", tok, reminderBody(uuid.NewString()))
	expectStatus(t, created, http.StatusOK, "create reminder")
	if got := created.Body["tenant_id"]; got != tenantA {
		t.Fatalf("reminder tenant = %v, want %s (from token)", got, tenantA)
	}
	id, _ := created.Body["id"].(string)

	listed := call(t, http.MethodGet, "/engagement/reminders", tok, nil)
	expectStatus(t, listed, http.StatusOK, "list reminders")
	if !contains(reminderIDs(t, listed), id) {
		t.Fatalf("created reminder %s missing from tenant list: %s", id, listed.Raw)
	}

	me := call(t, http.MethodGet, "/auth/me", tok, nil)
	expectStatus(t, me, http.StatusOK, "/auth/me")
	if me.Body["user_id"] != staff.ID || me.Body["tenant_id"] != tenantA || me.Body["role"] != "provider" {
		t.Fatalf("/auth/me = %s", me.Raw)
	}
}

// A user of another tenant can neither see nor change tenant A's data, even
// when they claim tenant A in a header.
func TestRuntime_CrossTenantDenied(t *testing.T) {
	tenantA, tenantB := uuid.NewString(), uuid.NewString()
	ownerTok := newUser(tenantA, "admin").token(t)
	intruderTok := newUser(tenantB, "admin").token(t)

	patientID := uuid.NewString()
	created := call(t, http.MethodPost, "/engagement/reminders", ownerTok, reminderBody(patientID))
	expectStatus(t, created, http.StatusOK, "create reminder in tenant A")
	id, _ := created.Body["id"].(string)
	originalStatus := created.Body["status"]

	spoof := []string{"X-Tenant-ID", tenantA, "X-User-ID", uuid.NewString(), "X-User-Role", "super_admin"}

	listed := call(t, http.MethodGet, "/engagement/reminders", intruderTok, nil, spoof...)
	expectStatus(t, listed, http.StatusOK, "list as tenant B")
	if contains(reminderIDs(t, listed), id) {
		t.Fatal("tenant B listed tenant A's reminder")
	}

	byPatient := call(t, http.MethodGet, path("/engagement/reminders/%s", patientID), intruderTok, nil, spoof...)
	expectStatus(t, byPatient, http.StatusOK, "list patient reminders as tenant B")
	if contains(reminderIDs(t, byPatient), id) {
		t.Fatal("tenant B read tenant A's patient reminders")
	}

	updated := call(t, http.MethodPatch, path("/engagement/reminders/%s", id), intruderTok,
		map[string]any{"status": "cancelled"}, spoof...)
	expectStatus(t, updated, http.StatusNotFound, "update tenant A's reminder as tenant B")
	expectNoInternals(t, updated)

	expectStatus(t, call(t, http.MethodDelete, path("/engagement/reminders/%s", id), intruderTok, nil, spoof...),
		http.StatusOK, "delete as tenant B (no-op)")

	// Tenant A's reminder is untouched.
	still := call(t, http.MethodGet, path("/engagement/reminders/%s", patientID), ownerTok, nil)
	expectStatus(t, still, http.StatusOK, "list as tenant A")
	if !contains(reminderIDs(t, still), id) {
		t.Fatal("tenant B deleted tenant A's reminder")
	}
	for _, item := range still.Body["reminders"].([]any) {
		m := item.(map[string]any)
		if m["id"] == id && m["status"] != originalStatus {
			t.Fatalf("tenant B changed tenant A's reminder status to %v", m["status"])
		}
	}
}

// A revoked, suspended or inactive account is refused even with a valid
// token; access returns once the status is active again (after the cache TTL
// the status is re-read, so a fresh user stands in for that here).
func TestRuntime_BlockedAccountsDenied(t *testing.T) {
	tenant := uuid.NewString()
	for _, status := range []string{"revoked", "suspended", "inactive"} {
		t.Run(status, func(t *testing.T) {
			u := newUser(tenant, "admin")
			profiles.set(u.ID, status)

			r := call(t, http.MethodGet, "/engagement/reminders", u.token(t), nil)
			expectStatus(t, r, http.StatusForbidden, status+" user")
			expectNoInternals(t, r)

			// Public endpoints refuse a blocked account too, rather than
			// silently treating it as anonymous.
			expectStatus(t, call(t, http.MethodGet, "/api/ai/tools", u.token(t), nil),
				http.StatusForbidden, status+" user on public endpoint")
		})
	}

	t.Run("active row and missing row are allowed", func(t *testing.T) {
		active := newUser(tenant, "admin")
		profiles.set(active.ID, "active")
		expectStatus(t, call(t, http.MethodGet, "/engagement/reminders", active.token(t), nil),
			http.StatusOK, "active user")

		noRow := newUser(tenant, "admin") // no profile row: never a lockout
		expectStatus(t, call(t, http.MethodGet, "/engagement/reminders", noRow.token(t), nil),
			http.StatusOK, "user without profile row")
	})

	t.Run("status source failure fails closed and retryable", func(t *testing.T) {
		u := newUser(tenant, "admin")
		profiles.fail(u.ID)
		r := call(t, http.MethodGet, "/engagement/reminders", u.token(t), nil)
		expectStatus(t, r, http.StatusServiceUnavailable, "status lookup failing")
		expectNoInternals(t, r)
	})
}

// Bad credentials are 401, never 500, and public endpoints still serve
// anonymous callers when a stale token is sent.
func TestRuntime_InvalidTokens(t *testing.T) {
	u := newUser(uuid.NewString(), "admin")
	cases := map[string]string{
		"garbage":        "not-a-jwt",
		"expired":        u.token(t, func(c jwt.MapClaims) { c["exp"] = time.Now().Add(-time.Hour).Unix() }),
		"wrong secret":   mustSign(t, "another-secret", u),
		"anon audience":  u.token(t, func(c jwt.MapClaims) { c["aud"] = "anon" }),
		"non-uuid sub":   u.token(t, func(c jwt.MapClaims) { c["sub"] = "user-123" }),
		"alg none token": "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiI2ZjFjMmI4ZS0yZDRhLTRjMWUtOWE3Ny0zZjViMmU4ZDljMTAiLCJhdWQiOiJhdXRoZW50aWNhdGVkIn0.",
	}
	for name, tok := range cases {
		t.Run(name, func(t *testing.T) {
			r := call(t, http.MethodGet, "/engagement/reminders", tok, nil)
			expectStatus(t, r, http.StatusUnauthorized, name)
			expectNoInternals(t, r)

			expectStatus(t, call(t, http.MethodGet, "/auth/health", tok, nil),
				http.StatusOK, name+" on public endpoint")
		})
	}

	t.Run("no token", func(t *testing.T) {
		expectStatus(t, call(t, http.MethodGet, "/engagement/reminders", "", nil),
			http.StatusUnauthorized, "missing token")
		expectStatus(t, call(t, http.MethodGet, "/auth/me", "", nil),
			http.StatusUnauthorized, "missing token on /auth/me")
	})
}

func mustSign(t *testing.T, secret string, u user) string {
	t.Helper()
	signed, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": u.ID, "aud": "authenticated", "exp": time.Now().Add(time.Hour).Unix(),
		"app_metadata": map[string]any{"role": u.Role, "tenant_id": u.TenantID},
	}).SignedString([]byte(secret))
	if err != nil {
		t.Fatal(err)
	}
	return signed
}

// Service middleware enforces roles for real requests.
func TestRuntime_RoleGuards(t *testing.T) {
	tenant := uuid.NewString()

	t.Run("patient cannot use staff engagement endpoints", func(t *testing.T) {
		patient := newUser(tenant, "patient")
		expectStatus(t, call(t, http.MethodGet, "/engagement/reminders", patient.token(t), nil),
			http.StatusForbidden, "patient on engagement")
	})

	t.Run("token without an application role is refused", func(t *testing.T) {
		u := newUser(tenant, "")
		expectStatus(t, call(t, http.MethodGet, "/engagement/reminders", u.token(t), nil),
			http.StatusForbidden, "Postgres role only")
	})

	t.Run("token without a tenant is refused", func(t *testing.T) {
		u := newUser("", "admin")
		expectStatus(t, call(t, http.MethodGet, "/engagement/reminders", u.token(t), nil),
			http.StatusForbidden, "no tenant")
	})

	t.Run("user_metadata cannot grant a role or tenant", func(t *testing.T) {
		u := newUser("", "")
		tok := u.token(t, func(c jwt.MapClaims) {
			c["user_metadata"] = map[string]any{"role": "super_admin", "tenant_id": tenant}
		})
		expectStatus(t, call(t, http.MethodGet, "/engagement/reminders", tok, nil),
			http.StatusForbidden, "user_metadata escalation")
	})

	t.Run("mobile patient_access endpoints admit patients, staff endpoints do not", func(t *testing.T) {
		// The token carries no patient_id, so a request that gets past the
		// guard is rejected by the handler with its own message; the guard's
		// rejection says "insufficient privileges".
		tok := newUser(tenant, "patient").token(t)

		for _, p := range []string{"/mobile/patient/vitals", "/mobile/v1/patient/labs", "/mobile/patient/timeline"} {
			r := call(t, http.MethodGet, p, tok, nil)
			expectStatus(t, r, http.StatusForbidden, "patient on "+p)
			if !strings.Contains(r.Raw, "patient_id not found in token") {
				t.Fatalf("%s: guard blocked a patient_access endpoint: %s", p, r.Raw)
			}
		}

		r := call(t, http.MethodPost, "/mobile/clinical-notes", tok, map[string]any{"content": "x"})
		expectStatus(t, r, http.StatusForbidden, "patient writes clinical note")
		if !strings.Contains(r.Raw, "insufficient privileges") {
			t.Fatalf("staff endpoint not guarded: %s", r.Raw)
		}
	})
}

// Private endpoints are not reachable from outside the app, with or without
// credentials.
func TestRuntime_PrivateEndpointsNotExposed(t *testing.T) {
	tok := newUser(uuid.NewString(), "admin").token(t)
	for _, p := range []string{"/patients", "/appointments", "/compliance/consents", "/billing/invoices"} {
		expectStatus(t, call(t, http.MethodGet, p, tok, nil), http.StatusNotFound, p)
	}
}
