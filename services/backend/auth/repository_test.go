package auth

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"
)

const statusTestUserID = "6f1c2b8e-2d4a-4c1e-9a77-3f5b2e8d9c20"

func newStatusServer(t *testing.T, status int, body string) (*httptest.Server, *atomic.Int32, *http.Request) {
	t.Helper()
	var calls atomic.Int32
	seen := &http.Request{}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		*seen = *r.Clone(context.Background())
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(status)
		_, _ = w.Write([]byte(body))
	}))
	t.Cleanup(srv.Close)
	return srv, &calls, seen
}

func TestSupabaseProfileQueryer(t *testing.T) {
	cases := []struct {
		name       string
		httpStatus int
		body       string
		want       string
		wantErr    bool
	}{
		{"active row", 200, `[{"status":"active"}]`, "active", false},
		{"revoked row", 200, `[{"status":"revoked"}]`, "revoked", false},
		{"suspended row", 200, `[{"status":"suspended"}]`, "suspended", false},
		{"null status is active", 200, `[{"status":null}]`, "active", false},
		{"empty status is active", 200, `[{"status":""}]`, "active", false},
		{"missing row is active, never a lockout", 200, `[]`, "active", false},
		{"server error fails", 500, `{"message":"boom"}`, "", true},
		{"unauthorized key fails", 401, `{"message":"invalid key"}`, "", true},
		{"malformed body fails", 200, `not json`, "", true},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			srv, _, seen := newStatusServer(t, tc.httpStatus, tc.body)
			q := newSupabaseProfileQueryer(srv.URL+"/", "service-role-key")

			got, err := q.GetProfileStatus(context.Background(), statusTestUserID)
			if tc.wantErr {
				if err == nil {
					t.Fatalf("GetProfileStatus() = %q, want error", got)
				}
				return
			}
			if err != nil {
				t.Fatalf("GetProfileStatus() error = %v", err)
			}
			if got != tc.want {
				t.Fatalf("GetProfileStatus() = %q, want %q", got, tc.want)
			}

			if seen.URL.Path != "/rest/v1/profiles" {
				t.Errorf("path = %q, want /rest/v1/profiles", seen.URL.Path)
			}
			if q := seen.URL.Query(); q.Get("id") != "eq."+statusTestUserID || q.Get("select") != "status" {
				t.Errorf("query = %q", seen.URL.RawQuery)
			}
			if seen.Header.Get("apikey") != "service-role-key" || seen.Header.Get("Authorization") != "Bearer service-role-key" {
				t.Error("service-role credentials not sent")
			}
		})
	}
}

func TestSupabaseProfileQueryer_RejectsNonUUIDWithoutRequest(t *testing.T) {
	srv, calls, _ := newStatusServer(t, 200, `[]`)
	q := newSupabaseProfileQueryer(srv.URL, "key")

	for _, id := range []string{"user-1", "x&id=neq.0", ""} {
		if _, err := q.GetProfileStatus(context.Background(), id); err == nil {
			t.Errorf("GetProfileStatus(%q) error = nil, want error", id)
		}
	}
	if calls.Load() != 0 {
		t.Fatalf("made %d requests for invalid ids", calls.Load())
	}
}

func TestNewSupabaseProfileQueryer_RequiresCredentials(t *testing.T) {
	if newSupabaseProfileQueryer("", "key") != nil || newSupabaseProfileQueryer("http://x", " ") != nil {
		t.Fatal("expected nil queryer without URL and key")
	}
}

func TestUnconfiguredProfileQueryer(t *testing.T) {
	prod := &unconfiguredProfileQueryer{production: true}
	if _, err := prod.GetProfileStatus(context.Background(), statusTestUserID); !errors.Is(err, errProfileStatusNotConfigured) {
		t.Fatalf("production error = %v, want errProfileStatusNotConfigured", err)
	}

	dev := &unconfiguredProfileQueryer{}
	if got, err := dev.GetProfileStatus(context.Background(), statusTestUserID); err != nil || got != "active" {
		t.Fatalf("development = %q, %v; want active", got, err)
	}
}

type scriptedQueryer struct {
	calls  int
	status string
	err    error
}

func (q *scriptedQueryer) GetProfileStatus(context.Context, string) (string, error) {
	q.calls++
	return q.status, q.err
}

func TestCachingProfileQueryer(t *testing.T) {
	now := time.Unix(1_700_000_000, 0)
	inner := &scriptedQueryer{status: "active"}
	c := newCachingProfileQueryer(inner, 30*time.Second)
	c.now = func() time.Time { return now }

	get := func() string {
		t.Helper()
		got, err := c.GetProfileStatus(context.Background(), statusTestUserID)
		if err != nil {
			t.Fatalf("GetProfileStatus() error = %v", err)
		}
		return got
	}

	if get() != "active" || get() != "active" || inner.calls != 1 {
		t.Fatalf("expected one upstream call within TTL, got %d", inner.calls)
	}

	// A revocation becomes visible once the entry expires.
	inner.status = "revoked"
	now = now.Add(29 * time.Second)
	if get() != "active" {
		t.Fatal("entry should still be cached before the TTL")
	}
	now = now.Add(2 * time.Second)
	if get() != "revoked" || inner.calls != 2 {
		t.Fatalf("expected refresh after TTL, calls = %d", inner.calls)
	}
}

func TestCachingProfileQueryer_DoesNotCacheErrors(t *testing.T) {
	inner := &scriptedQueryer{err: errors.New("supabase down")}
	c := newCachingProfileQueryer(inner, time.Minute)

	if _, err := c.GetProfileStatus(context.Background(), statusTestUserID); err == nil {
		t.Fatal("expected error")
	}
	inner.err, inner.status = nil, "active"
	if got, err := c.GetProfileStatus(context.Background(), statusTestUserID); err != nil || got != "active" {
		t.Fatalf("after recovery = %q, %v", got, err)
	}
	if inner.calls != 2 {
		t.Fatalf("calls = %d, want 2", inner.calls)
	}
}

func TestCachingProfileQueryer_BoundedSize(t *testing.T) {
	inner := &scriptedQueryer{status: "active"}
	c := newCachingProfileQueryer(inner, time.Hour)
	for i := 0; i < profileStatusCacheMax+10; i++ {
		id := time.Duration(i).String()
		if _, err := c.GetProfileStatus(context.Background(), id); err != nil {
			t.Fatal(err)
		}
	}
	if len(c.entries) > profileStatusCacheMax {
		t.Fatalf("cache size = %d, want <= %d", len(c.entries), profileStatusCacheMax)
	}
}
