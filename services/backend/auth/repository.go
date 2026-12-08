package auth

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync"
	"time"

	"encore.dev"
	"encore.dev/rlog"
	"github.com/google/uuid"
)

// Account status lives in the Supabase web database (public.profiles.status),
// which the web admin UI writes. The auth handler reads it through Supabase's
// REST API (PostgREST) with the service-role key, and caches each answer for a
// short time so a revocation takes effect within profileStatusCacheTTL without
// a network round trip on every request.
//
// A missing profile row is treated as active: rows are created by a signup
// trigger, but users that predate it may have none, and denying them would
// lock out every such user. Revocation therefore requires a profile row, which
// is how the admin UI revokes access anyway.

const (
	// profileStatusCacheTTL bounds how long a revoked user can keep using a
	// still-valid token.
	profileStatusCacheTTL = 30 * time.Second
	// profileStatusCacheMax bounds memory; expired entries are pruned first.
	profileStatusCacheMax = 10000
	// profileStatusTimeout bounds how long authentication can block on Supabase.
	profileStatusTimeout = 3 * time.Second
)

// errProfileStatusNotConfigured is returned in production when the Supabase
// REST credentials are missing, so access is denied rather than unchecked.
var errProfileStatusNotConfigured = errors.New("profile status source not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)")

// profileStatusQueryer abstracts the status lookup for testability.
type profileStatusQueryer interface {
	GetProfileStatus(ctx context.Context, userID string) (string, error)
}

// supabaseProfileQueryer reads profiles.status through Supabase PostgREST.
type supabaseProfileQueryer struct {
	baseURL    string
	apiKey     string
	httpClient *http.Client
}

// newSupabaseProfileQueryer returns nil when the credentials are not set.
func newSupabaseProfileQueryer(baseURL, apiKey string) *supabaseProfileQueryer {
	baseURL = strings.TrimSuffix(strings.TrimSpace(baseURL), "/")
	apiKey = strings.TrimSpace(apiKey)
	if baseURL == "" || apiKey == "" {
		return nil
	}
	return &supabaseProfileQueryer{
		baseURL:    baseURL,
		apiKey:     apiKey,
		httpClient: &http.Client{Timeout: profileStatusTimeout},
	}
}

func (q *supabaseProfileQueryer) GetProfileStatus(ctx context.Context, userID string) (string, error) {
	// userID is interpolated into a PostgREST filter, so it must be a UUID.
	id, err := uuid.Parse(userID)
	if err != nil {
		return "", fmt.Errorf("invalid user id: %w", err)
	}

	endpoint := q.baseURL + "/rest/v1/profiles?select=status&id=eq." + url.QueryEscape(id.String())
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return "", err
	}
	req.Header.Set("apikey", q.apiKey)
	req.Header.Set("Authorization", "Bearer "+q.apiKey)
	req.Header.Set("Accept", "application/json")

	resp, err := q.httpClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("profile status lookup returned HTTP %d", resp.StatusCode)
	}

	var rows []struct {
		Status *string `json:"status"`
	}
	if err := json.NewDecoder(io.LimitReader(resp.Body, 64<<10)).Decode(&rows); err != nil {
		return "", fmt.Errorf("decode profile status: %w", err)
	}
	if len(rows) == 0 || rows[0].Status == nil || *rows[0].Status == "" {
		return "active", nil
	}
	return *rows[0].Status, nil
}

// unconfiguredProfileQueryer is used when the Supabase REST credentials are
// absent. Production fails closed; other environments (local dev, tests) skip
// the check with a warning so they work without Supabase.
type unconfiguredProfileQueryer struct {
	production bool
	warnOnce   sync.Once
}

func (q *unconfiguredProfileQueryer) GetProfileStatus(context.Context, string) (string, error) {
	if q.production {
		return "", errProfileStatusNotConfigured
	}
	q.warnOnce.Do(func() {
		rlog.Warn("account status check disabled: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set")
	})
	return "active", nil
}

type cachedStatus struct {
	status  string
	expires time.Time
}

// cachingProfileQueryer caches successful lookups for a short TTL. Errors are
// never cached, so an outage does not outlive itself.
type cachingProfileQueryer struct {
	next profileStatusQueryer
	ttl  time.Duration
	now  func() time.Time

	mu      sync.Mutex
	entries map[string]cachedStatus
}

func newCachingProfileQueryer(next profileStatusQueryer, ttl time.Duration) *cachingProfileQueryer {
	return &cachingProfileQueryer{
		next:    next,
		ttl:     ttl,
		now:     time.Now,
		entries: make(map[string]cachedStatus),
	}
}

func (c *cachingProfileQueryer) GetProfileStatus(ctx context.Context, userID string) (string, error) {
	now := c.now()

	c.mu.Lock()
	if entry, ok := c.entries[userID]; ok && now.Before(entry.expires) {
		c.mu.Unlock()
		return entry.status, nil
	}
	c.mu.Unlock()

	status, err := c.next.GetProfileStatus(ctx, userID)
	if err != nil {
		return "", err
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	if len(c.entries) >= profileStatusCacheMax {
		for id, entry := range c.entries {
			if !now.Before(entry.expires) {
				delete(c.entries, id)
			}
		}
		if len(c.entries) >= profileStatusCacheMax {
			c.entries = make(map[string]cachedStatus)
		}
	}
	c.entries[userID] = cachedStatus{status: status, expires: now.Add(c.ttl)}
	return status, nil
}

// newDefaultProfileQueryer builds the production queryer from the environment.
func newDefaultProfileQueryer() profileStatusQueryer {
	if q := newSupabaseProfileQueryer(os.Getenv("SUPABASE_URL"), os.Getenv("SUPABASE_SERVICE_ROLE_KEY")); q != nil {
		return newCachingProfileQueryer(q, profileStatusCacheTTL)
	}
	return &unconfiguredProfileQueryer{production: encore.Meta().Environment.Type == encore.EnvProduction}
}

var (
	// defaultQueryer is the status source; tests may replace it. It is built
	// from the environment on first use rather than at package init, so the
	// configuration present when requests start being served is what counts.
	defaultQueryer   profileStatusQueryer
	defaultQueryerMu sync.Mutex
)

func profileQueryer() profileStatusQueryer {
	defaultQueryerMu.Lock()
	defer defaultQueryerMu.Unlock()
	if defaultQueryer == nil {
		defaultQueryer = newDefaultProfileQueryer()
	}
	return defaultQueryer
}

// getProfileStatus returns the account status for userID ("active" when the
// user has no profile row or no status).
func getProfileStatus(ctx context.Context, userID string) (string, error) {
	if userID == "" {
		return "", fmt.Errorf("user ID required")
	}
	status, err := profileQueryer().GetProfileStatus(ctx, userID)
	if err != nil {
		return "", fmt.Errorf("failed to query profile status: %w", err)
	}
	return status, nil
}
