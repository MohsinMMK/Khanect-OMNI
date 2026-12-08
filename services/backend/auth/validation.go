// Package auth provides JWT token validation.
package auth

import (
	"context"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// TokenValidator validates JWT tokens.
type TokenValidator struct {
	config *AuthGatewayConfig
	jwks   *jwksCache
}

// NewTokenValidator creates a new token validator. Validators are cheap: the
// JWKS cache is shared process-wide, so constructing one per request does not
// refetch keys.
func NewTokenValidator(config *AuthGatewayConfig) *TokenValidator {
	return &TokenValidator{
		config: config,
		jwks:   sharedJWKSCache,
	}
}

// ValidateToken validates a JWT token and returns its claims.
func ValidateToken(ctx context.Context, tokenString string, config *AuthGatewayConfig) (*JWTClaims, error) {
	validator := NewTokenValidator(config)
	return validator.validate(ctx, tokenString)
}

// validate performs token validation.
func (v *TokenValidator) validate(ctx context.Context, tokenString string) (*JWTClaims, error) {
	// Parse the token without validation first to extract claims
	token, _, err := new(jwt.Parser).ParseUnverified(tokenString, jwt.MapClaims{})
	if err != nil {
		return nil, fmt.Errorf("invalid token format: %w", err)
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, fmt.Errorf("invalid claims format")
	}

	// Validate expiration
	exp, err := claims.GetExpirationTime()
	if err != nil {
		return nil, fmt.Errorf("invalid expiration claim: %w", err)
	}

	if exp == nil || exp.Before(time.Now().Add(-v.config.TokenExpiryBuffer)) {
		return nil, fmt.Errorf("token has expired")
	}

	// Validate issued at
	iat, err := claims.GetIssuedAt()
	if err != nil {
		return nil, fmt.Errorf("invalid issued-at claim: %w", err)
	}

	if iat != nil && iat.After(time.Now().Add(5*time.Minute)) {
		return nil, fmt.Errorf("token issued in the future")
	}

	// Validate issuer
	iss, err := claims.GetIssuer()
	if err != nil {
		return nil, fmt.Errorf("invalid issuer claim: %w", err)
	}

	if v.config.ExpectedIssuer != "" && iss != v.config.ExpectedIssuer {
		return nil, fmt.Errorf("invalid issuer")
	}

	// Validate audience
	aud, err := claims.GetAudience()
	if err != nil {
		return nil, fmt.Errorf("invalid audience claim: %w", err)
	}

	if v.config.ExpectedAudience != "" {
		found := false
		for _, a := range aud {
			if a == v.config.ExpectedAudience {
				found = true
				break
			}
		}
		if !found {
			return nil, fmt.Errorf("invalid audience")
		}
	}

	// Verify signature
	if err := v.verifySignature(ctx, tokenString); err != nil {
		return nil, fmt.Errorf("signature verification failed: %w", err)
	}

	// Extract our custom claims
	jwtClaims := &JWTClaims{
		Sub:   getStringClaim(claims, "sub"),
		Email: getStringClaim(claims, "email"),
		Role:  getStringClaim(claims, "role"),
		Aud:   getStringClaim(claims, "aud"),
		Iss:   iss,
		Exp:   exp.Unix(),
	}

	if iat != nil {
		jwtClaims.Iat = iat.Unix()
	}

	// Extract tenant_id
	jwtClaims.TenantID = getStringClaim(claims, "tenant_id")

	// Extract app_metadata
	if appMeta, ok := claims["app_metadata"].(map[string]any); ok {
		jwtClaims.AppMetadata = appMeta
	}

	// Extract user_metadata
	if userMeta, ok := claims["user_metadata"].(map[string]any); ok {
		jwtClaims.UserMetadata = userMeta
	}

	return jwtClaims, nil
}

// verifySignature verifies the token's signature.
func (v *TokenValidator) verifySignature(ctx context.Context, tokenString string) error {
	// For HMAC-based tokens (Supabase default)
	if v.config.JWTSecret != "" {
		return v.verifyHMAC(tokenString)
	}

	// For RSA-based tokens, fetch JWKS
	return v.verifyRSA(ctx, tokenString)
}

// verifyHMAC verifies HMAC-signed tokens.
func (v *TokenValidator) verifyHMAC(tokenString string) error {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (any, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(v.config.JWTSecret), nil
	})

	if err != nil {
		return err
	}

	if !token.Valid {
		return fmt.Errorf("invalid token")
	}

	return nil
}

// verifyRSA verifies RSA-signed tokens using JWKS.
func (v *TokenValidator) verifyRSA(ctx context.Context, tokenString string) error {
	if v.config.SupabaseURL == "" {
		return fmt.Errorf("%w: supabase URL not configured", errJWKSUnavailable)
	}
	jwksURL := strings.TrimSuffix(v.config.SupabaseURL, "/") + "/.well-known/jwks.json"

	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (any, error) {
		// Get the key ID from the token header
		kid, ok := token.Header["kid"].(string)
		if !ok || kid == "" {
			return nil, fmt.Errorf("token missing key ID")
		}

		jwk, err := v.jwks.key(ctx, jwksURL, kid)
		if err != nil {
			return nil, err
		}

		// Convert JWK to RSA public key
		return jwkToRSAPublicKey(jwk)
	}, jwt.WithValidMethods([]string{"RS256", "RS384", "RS512"}))

	if err != nil {
		return err
	}

	if !token.Valid {
		return fmt.Errorf("invalid token")
	}

	return nil
}

const (
	// jwksFetchTimeout bounds how long an auth request can block on Supabase.
	jwksFetchTimeout = 5 * time.Second
	// jwksCacheTTL is how long a fetched key set is trusted.
	jwksCacheTTL = time.Hour
	// jwksMinRefreshInterval rate-limits refetches triggered by unknown key IDs,
	// so tokens with random kids cannot turn every request into a JWKS fetch.
	jwksMinRefreshInterval = time.Minute
)

// errJWKSUnavailable marks a failure to fetch the signing keys, an outage
// rather than a credential problem.
var errJWKSUnavailable = errors.New("JWKS unavailable")

// sharedJWKSCache is the process-wide JWKS cache used by every TokenValidator.
var sharedJWKSCache = newJWKSCache(&http.Client{Timeout: jwksFetchTimeout})

type jwksCacheEntry struct {
	keys      *JWKSResponse
	fetchedAt time.Time
}

// jwksCache caches key sets per JWKS URL. Fetches happen under the lock, so
// concurrent requests during a refresh wait for one fetch instead of stampeding.
type jwksCache struct {
	mu      sync.Mutex
	entries map[string]*jwksCacheEntry
	client  *http.Client
	now     func() time.Time
}

func newJWKSCache(client *http.Client) *jwksCache {
	return &jwksCache{
		entries: make(map[string]*jwksCacheEntry),
		client:  client,
		now:     time.Now,
	}
}

// key returns the JWK with the given kid, fetching the key set when the cache
// is empty or expired, or (at most once per jwksMinRefreshInterval) when the
// kid is unknown, which covers key rotation.
func (c *jwksCache) key(ctx context.Context, jwksURL, kid string) (*JWK, error) {
	c.mu.Lock()
	defer c.mu.Unlock()

	now := c.now()
	entry := c.entries[jwksURL]
	fresh := entry != nil && now.Sub(entry.fetchedAt) < jwksCacheTTL

	if fresh {
		if jwk := findJWK(entry.keys, kid); jwk != nil {
			return jwk, nil
		}
		if now.Sub(entry.fetchedAt) < jwksMinRefreshInterval {
			return nil, fmt.Errorf("key not found in JWKS")
		}
	}

	keys, err := c.fetch(ctx, jwksURL)
	if err != nil {
		return nil, fmt.Errorf("%w: %w", errJWKSUnavailable, err)
	}
	c.entries[jwksURL] = &jwksCacheEntry{keys: keys, fetchedAt: now}

	if jwk := findJWK(keys, kid); jwk != nil {
		return jwk, nil
	}
	return nil, fmt.Errorf("key not found in JWKS")
}

func (c *jwksCache) fetch(ctx context.Context, jwksURL string) (*JWKSResponse, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, jwksURL, nil)
	if err != nil {
		return nil, err
	}

	resp, err := c.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("status %d", resp.StatusCode)
	}

	var jwks JWKSResponse
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&jwks); err != nil {
		return nil, fmt.Errorf("failed to decode JWKS: %w", err)
	}
	return &jwks, nil
}

func findJWK(keys *JWKSResponse, kid string) *JWK {
	if keys == nil {
		return nil
	}
	for i := range keys.Keys {
		if keys.Keys[i].Kid == kid {
			jwk := keys.Keys[i]
			return &jwk
		}
	}
	return nil
}

// jwkToRSAPublicKey converts a JWK to an RSA public key.
func jwkToRSAPublicKey(jwk *JWK) (*rsa.PublicKey, error) {
	if jwk.Kty != "RSA" {
		return nil, fmt.Errorf("unsupported key type: %s", jwk.Kty)
	}

	// Decode base64url-encoded modulus
	nBytes, err := base64.RawURLEncoding.DecodeString(jwk.N)
	if err != nil {
		return nil, fmt.Errorf("failed to decode modulus: %w", err)
	}

	// Decode base64url-encoded exponent
	eBytes, err := base64.RawURLEncoding.DecodeString(jwk.E)
	if err != nil {
		return nil, fmt.Errorf("failed to decode exponent: %w", err)
	}

	n := new(big.Int).SetBytes(nBytes)
	e := int(new(big.Int).SetBytes(eBytes).Int64())

	return &rsa.PublicKey{
		N: n,
		E: e,
	}, nil
}

// getStringClaim extracts a string claim from map claims.
func getStringClaim(claims jwt.MapClaims, key string) string {
	if val, ok := claims[key].(string); ok {
		return val
	}
	return ""
}
