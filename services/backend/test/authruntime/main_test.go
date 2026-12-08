// Package authruntime holds runtime-level auth tests: requests go over real
// HTTP through the Encore runtime (auth handler -> service middleware ->
// handler -> database), exactly as in production, instead of calling handler
// methods with a prepared context.
package authruntime

import (
	"context"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"
	"time"

	"encore.dev/appruntime/apisdk/api"
	"encore.dev/storage/sqldb"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"

	"backend/internal/dbtest"

	// Services under test. An Encore test binary only hosts the services its
	// package imports.
	_ "backend/agent"
	_ "backend/appointments"
	_ "backend/auth"
	_ "backend/billing"
	_ "backend/compliance"
	_ "backend/engagement"
	_ "backend/mobile"
	_ "backend/patients"
)

// testJWTSecret signs the Supabase-style HS256 access tokens used here.
const testJWTSecret = "authruntime-test-supabase-jwt-secret-0123456789"

// engagementDB is used only to mirror production's database role setup
// (see dbtest.MirrorProductionRole).
var engagementDB = sqldb.Named("engagement")

var (
	// baseURL is the address of the Encore API server under test.
	baseURL string
	// profiles is the fake Supabase profiles.status store.
	profiles = &profileStore{status: map[string]string{}}
)

// TestMain serves the app's public router on a local port and points the
// auth handler at a fake Supabase PostgREST for account status. The server
// must start here, not inside a test: goroutines started by a test inherit
// that test's request tracking and the runtime rejects them.
func TestMain(m *testing.M) {
	statusAPI := httptest.NewServer(profiles)

	os.Setenv("SUPABASE_JWT_SECRET", testJWTSecret)
	os.Setenv("EMERGENCY_JWT_SECRET", "")
	os.Setenv("SUPABASE_URL", statusAPI.URL)
	os.Setenv("SUPABASE_SERVICE_ROLE_KEY", "test-service-role-key")

	if err := dbtest.MirrorProductionRole(context.Background(), engagementDB); err != nil {
		panic(err)
	}

	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		panic(err)
	}
	baseURL = "http://" + ln.Addr().String()
	go func() { _ = api.Singleton.Serve(ln) }()

	code := m.Run()
	statusAPI.Close()
	os.Exit(code)
}

// profileStore fakes GET /rest/v1/profiles?select=status&id=eq.<uuid>.
type profileStore struct {
	mu      sync.Mutex
	status  map[string]string // user id -> status; absent = no profile row
	failFor map[string]bool   // user ids whose lookup returns HTTP 500
}

func (p *profileStore) set(userID, status string) {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.status[userID] = status
}

func (p *profileStore) fail(userID string) {
	p.mu.Lock()
	defer p.mu.Unlock()
	if p.failFor == nil {
		p.failFor = map[string]bool{}
	}
	p.failFor[userID] = true
}

func (p *profileStore) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/rest/v1/profiles" || r.Header.Get("apikey") != "test-service-role-key" {
		http.Error(w, `{"message":"bad request"}`, http.StatusUnauthorized)
		return
	}
	id := strings.TrimPrefix(r.URL.Query().Get("id"), "eq.")

	p.mu.Lock()
	status, found := p.status[id]
	failing := p.failFor[id]
	p.mu.Unlock()

	if failing {
		http.Error(w, `{"message":"boom"}`, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if !found {
		_, _ = w.Write([]byte(`[]`))
		return
	}
	_ = json.NewEncoder(w).Encode([]map[string]string{{"status": status}})
}

// user is a caller identity; each test creates fresh users so the auth
// handler's status cache never leaks between scenarios.
type user struct {
	ID        string
	TenantID  string
	Role      string
	PatientID string
}

func newUser(tenantID, role string) user {
	return user{ID: uuid.NewString(), TenantID: tenantID, Role: role}
}

// token mints a Supabase-shaped access token: aud "authenticated", the
// Postgres role in the top-level "role" claim, and the application role and
// tenant in administrator-controlled app_metadata.
func (u user) token(t *testing.T, mutate ...func(jwt.MapClaims)) string {
	t.Helper()
	appMeta := map[string]any{"role": u.Role, "tenant_id": u.TenantID}
	if u.PatientID != "" {
		appMeta["patient_id"] = u.PatientID
	}
	claims := jwt.MapClaims{
		"sub":          u.ID,
		"aud":          "authenticated",
		"role":         "authenticated",
		"iss":          "https://db.example.test/auth/v1",
		"exp":          time.Now().Add(time.Hour).Unix(),
		"iat":          time.Now().Unix(),
		"email":        u.ID + "@example.test",
		"app_metadata": appMeta,
	}
	for _, m := range mutate {
		m(claims)
	}
	signed, err := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString([]byte(testJWTSecret))
	if err != nil {
		t.Fatalf("sign token: %v", err)
	}
	return signed
}

type response struct {
	Status int
	Body   map[string]any
	Raw    string
}

// call performs an HTTP request against the server under test. token may be
// empty for an unauthenticated request.
func call(t *testing.T, method, path, token string, body any, headers ...string) response {
	t.Helper()
	var reader *strings.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			t.Fatal(err)
		}
		reader = strings.NewReader(string(b))
	} else {
		reader = strings.NewReader("")
	}
	req, err := http.NewRequest(method, baseURL+path, reader)
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	for i := 0; i+1 < len(headers); i += 2 {
		req.Header.Set(headers[i], headers[i+1])
	}

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatalf("%s %s: %v", method, path, err)
	}
	defer resp.Body.Close()

	var raw strings.Builder
	buf := make([]byte, 4096)
	for {
		n, rerr := resp.Body.Read(buf)
		raw.Write(buf[:n])
		if rerr != nil {
			break
		}
	}
	out := response{Status: resp.StatusCode, Raw: raw.String()}
	_ = json.Unmarshal([]byte(out.Raw), &out.Body)
	return out
}

func expectStatus(t *testing.T, r response, want int, context string) {
	t.Helper()
	if r.Status != want {
		t.Fatalf("%s: HTTP %d, want %d; body: %s", context, r.Status, want, r.Raw)
	}
}

// expectNoInternals asserts an error body carries only the safe message,
// never SQL, Go error chains or token contents.
func expectNoInternals(t *testing.T, r response) {
	t.Helper()
	lower := strings.ToLower(r.Raw)
	for _, leak := range []string{"sql", "pq:", "jwt", "signature", "select ", "goroutine"} {
		if strings.Contains(lower, leak) {
			t.Fatalf("error body leaks internals (%q): %s", leak, r.Raw)
		}
	}
}

func path(format string, args ...any) string { return fmt.Sprintf(format, args...) }
