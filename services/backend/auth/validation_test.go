package auth

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"math/big"
	"net/http"
	"net/http/httptest"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// jwksTestServer serves a JWKS for the given key and counts fetches.
func jwksTestServer(t *testing.T, key *rsa.PrivateKey, kid string) (*httptest.Server, *atomic.Int32) {
	t.Helper()
	var hits atomic.Int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/.well-known/jwks.json" {
			http.NotFound(w, r)
			return
		}
		hits.Add(1)
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(JWKSResponse{Keys: []JWK{{
			Kty: "RSA",
			Kid: kid,
			Alg: "RS256",
			Use: "sig",
			N:   base64.RawURLEncoding.EncodeToString(key.PublicKey.N.Bytes()),
			E:   base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key.PublicKey.E)).Bytes()),
		}}})
	}))
	t.Cleanup(server.Close)
	return server, &hits
}

// useFreshJWKSCache isolates the shared cache for one test.
func useFreshJWKSCache(t *testing.T, client *http.Client) *jwksCache {
	t.Helper()
	original := sharedJWKSCache
	cache := newJWKSCache(client)
	sharedJWKSCache = cache
	t.Cleanup(func() { sharedJWKSCache = original })
	return cache
}

func signRS256(t *testing.T, key *rsa.PrivateKey, kid string) string {
	t.Helper()
	token := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{
		"sub": "6f1c2b8e-2d4a-4c1e-9a77-3f5b2e8d9c10",
		"aud": "authenticated",
		"exp": time.Now().Add(time.Hour).Unix(),
		"iat": time.Now().Unix(),
	})
	token.Header["kid"] = kid
	signed, err := token.SignedString(key)
	if err != nil {
		t.Fatalf("SignedString() error = %v", err)
	}
	return signed
}

func newRSAKey(t *testing.T) *rsa.PrivateKey {
	t.Helper()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatalf("rsa.GenerateKey() error = %v", err)
	}
	return key
}

func TestSharedJWKSCache_UsesTimeoutClient(t *testing.T) {
	if sharedJWKSCache.client == http.DefaultClient {
		t.Fatal("JWKS fetches must not use http.DefaultClient (no timeout)")
	}
	if got := sharedJWKSCache.client.Timeout; got != 5*time.Second {
		t.Fatalf("JWKS client timeout = %v, want 5s", got)
	}
}

func TestValidateToken_JWKSFetchedOnceAcrossRequests(t *testing.T) {
	key := newRSAKey(t)
	server, hits := jwksTestServer(t, key, "kid-1")
	useFreshJWKSCache(t, server.Client())
	config := &AuthGatewayConfig{SupabaseURL: server.URL, TokenExpiryBuffer: time.Minute}

	for i := 0; i < 5; i++ {
		if _, err := ValidateToken(context.Background(), signRS256(t, key, "kid-1"), config); err != nil {
			t.Fatalf("ValidateToken() #%d error = %v", i, err)
		}
	}
	if got := hits.Load(); got != 1 {
		t.Fatalf("JWKS fetched %d times, want 1", got)
	}
}

func TestValidateToken_ConcurrentRequestsShareOneFetch(t *testing.T) {
	key := newRSAKey(t)
	server, hits := jwksTestServer(t, key, "kid-1")
	useFreshJWKSCache(t, server.Client())
	config := &AuthGatewayConfig{SupabaseURL: server.URL, TokenExpiryBuffer: time.Minute}
	token := signRS256(t, key, "kid-1")

	var wg sync.WaitGroup
	errCh := make(chan error, 20)
	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if _, err := ValidateToken(context.Background(), token, config); err != nil {
				errCh <- err
			}
		}()
	}
	wg.Wait()
	close(errCh)
	for err := range errCh {
		t.Fatalf("ValidateToken() error = %v", err)
	}
	if got := hits.Load(); got != 1 {
		t.Fatalf("JWKS fetched %d times, want 1", got)
	}
}

func TestJWKSCache_UnknownKidRefetchIsRateLimited(t *testing.T) {
	key := newRSAKey(t)
	server, hits := jwksTestServer(t, key, "kid-1")
	cache := useFreshJWKSCache(t, server.Client())
	now := time.Date(2026, 12, 1, 12, 0, 0, 0, time.UTC)
	cache.now = func() time.Time { return now }
	jwksURL := server.URL + "/.well-known/jwks.json"

	if _, err := cache.key(context.Background(), jwksURL, "kid-1"); err != nil {
		t.Fatalf("key(kid-1) error = %v", err)
	}
	for i := 0; i < 10; i++ {
		if _, err := cache.key(context.Background(), jwksURL, "kid-unknown"); err == nil {
			t.Fatal("key(kid-unknown) error = nil")
		}
	}
	if got := hits.Load(); got != 1 {
		t.Fatalf("unknown kids within the refresh interval caused %d fetches, want 1", got)
	}

	now = now.Add(jwksMinRefreshInterval)
	if _, err := cache.key(context.Background(), jwksURL, "kid-unknown"); err == nil {
		t.Fatal("key(kid-unknown) error = nil after refresh")
	}
	if got := hits.Load(); got != 2 {
		t.Fatalf("fetches after refresh interval = %d, want 2", got)
	}

	now = now.Add(jwksCacheTTL)
	if _, err := cache.key(context.Background(), jwksURL, "kid-1"); err != nil {
		t.Fatalf("key(kid-1) after TTL error = %v", err)
	}
	if got := hits.Load(); got != 3 {
		t.Fatalf("fetches after TTL expiry = %d, want 3", got)
	}
}

func TestJWKSCache_FetchTimeout(t *testing.T) {
	release := make(chan struct{})
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		<-release
	}))
	t.Cleanup(func() {
		close(release)
		server.Close()
	})

	cache := newJWKSCache(&http.Client{Timeout: 50 * time.Millisecond})
	start := time.Now()
	_, err := cache.key(context.Background(), server.URL+"/.well-known/jwks.json", "kid-1")
	if err == nil {
		t.Fatal("key() error = nil for a hung JWKS endpoint")
	}
	if elapsed := time.Since(start); elapsed > 2*time.Second {
		t.Fatalf("JWKS fetch took %v; the client timeout was not applied", elapsed)
	}
}

func TestValidateToken_JWKSRejectsWrongKeyAndMissingKid(t *testing.T) {
	key := newRSAKey(t)
	server, _ := jwksTestServer(t, key, "kid-1")
	useFreshJWKSCache(t, server.Client())
	config := &AuthGatewayConfig{SupabaseURL: server.URL, TokenExpiryBuffer: time.Minute}

	other := newRSAKey(t)
	if _, err := ValidateToken(context.Background(), signRS256(t, other, "kid-1"), config); err == nil {
		t.Fatal("token signed by a different key was accepted")
	}
	if _, err := ValidateToken(context.Background(), signRS256(t, key, ""), config); err == nil {
		t.Fatal("token without kid was accepted")
	}
}
