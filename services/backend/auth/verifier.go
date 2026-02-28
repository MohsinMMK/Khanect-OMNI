package auth

import (
	"crypto/rsa"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"errors"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// TokenVerifier handles JWT token verification with caching.
type TokenVerifier struct {
	// Configuration
	expectedIssuer   string
	expectedAudience string
	supabaseURL      string

	// JWKS handling
	jwksCache      *JWKS
	jwksCacheMu    sync.RWMutex
	jwksLastFetch  time.Time
	jwksCacheTTL   time.Duration
	httpClient     *http.Client

	// Replay protection
	seenTokens     map[string]time.Time // Token ID -> Expiration
	seenTokensMu   sync.RWMutex
	tokenCleanupInterval time.Duration
}

// JWKS represents a JSON Web Key Set.
type JWKS struct {
	Keys []JWK `json:"keys"`
}

// JWK represents a JSON Web Key.
type JWK struct {
	KeyType   string   `json:"kty"`
	KeyID     string   `json:"kid"`
	Algorithm string   `json:"alg"`
	Usage     string   `json:"use"`
	Modulus   string   `json:"n"`
	Exponent  string   `json:"e"`
}

// NewTokenVerifier creates a new TokenVerifier with the given configuration.
func NewTokenVerifier(supabaseURL, expectedAudience string) *TokenVerifier {
	v := &TokenVerifier{
		expectedIssuer:       supabaseURL,
		expectedAudience:     expectedAudience,
		supabaseURL:          supabaseURL,
		jwksCacheTTL:         1 * time.Hour,
		httpClient:           &http.Client{Timeout: 10 * time.Second},
		seenTokens:           make(map[string]time.Time),
		tokenCleanupInterval: 5 * time.Minute,
	}
	
	// Start cleanup goroutine for replay protection
	go v.cleanupSeenTokens()
	
	return v
}

// NewTokenVerifierWithJWKS creates a verifier with a pre-configured JWKS.
// Useful for testing or when JWKS is loaded from environment/config.
func NewTokenVerifierWithJWKS(supabaseURL, expectedAudience string, jwks *JWKS) *TokenVerifier {
	v := &TokenVerifier{
		expectedIssuer:       supabaseURL,
		expectedAudience:     expectedAudience,
		supabaseURL:          supabaseURL,
		jwksCache:            jwks,
		jwksCacheTTL:         1 * time.Hour,
		httpClient:           &http.Client{Timeout: 10 * time.Second},
		seenTokens:           make(map[string]time.Time),
		tokenCleanupInterval: 5 * time.Minute,
	}
	go v.cleanupSeenTokens()
	return v
}

// VerifyToken verifies a JWT token and returns the parsed claims.
func (v *TokenVerifier) VerifyToken(tokenString string) (*Claims, error) {
	// Parse the token without verification first to get the key ID
	token, _, err := new(jwt.Parser).ParseUnverified(tokenString, jwt.MapClaims{})
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrMalformedToken, err)
	}

	// Extract key ID from header
	kid, ok := token.Header["kid"].(string)
	if !ok || kid == "" {
		return nil, fmt.Errorf("%w: missing key ID", ErrMalformedToken)
	}

	// Get the public key for this kid
	publicKey, err := v.getPublicKey(kid)
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrInvalidSignature, err)
	}

	// Parse and verify the token
	parsedToken, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		// Verify signing method
		if _, ok := token.Method.(*jwt.SigningMethodRSA); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return publicKey, nil
	}, jwt.WithValidMethods([]string{"RS256"}))

	if err != nil {
		var validationErr *jwt.ValidationError
		if errors.As(err, &validationErr) {
			if validationErr.Errors&jwt.ValidationErrorExpired != 0 {
				return nil, ErrExpiredToken
			}
			if validationErr.Errors&jwt.ValidationErrorNotValidYet != 0 {
				return nil, ErrTokenNotYetValid
			}
			if validationErr.Errors&jwt.ValidationErrorSignatureInvalid != 0 {
				return nil, ErrInvalidSignature
			}
		}
		return nil, fmt.Errorf("%w: %v", ErrMalformedToken, err)
	}

	if !parsedToken.Valid {
		return nil, ErrInvalidSignature
	}

	// Extract claims
	claims, err := v.extractClaims(parsedToken)
	if err != nil {
		return nil, err
	}

	// Validate issuer
	if claims.Issuer != v.expectedIssuer {
		return nil, ErrInvalidIssuer
	}

	// Validate audience
	if !v.validateAudience(claims.Audience) {
		return nil, ErrInvalidAudience
	}

	// Check for replay
	if err := v.checkReplay(claims.TokenID, claims.ExpiresAt); err != nil {
		return nil, err
	}

	return claims, nil
}

// getPublicKey retrieves the RSA public key for the given key ID.
func (v *TokenVerifier) getPublicKey(kid string) (*rsa.PublicKey, error) {
	// Try cache first
	v.jwksCacheMu.RLock()
	jwks := v.jwksCache
	v.jwksCacheMu.RUnlock()

	if jwks != nil {
		if key := v.findKey(jwks, kid); key != nil {
			return v.jwkToRSAPublicKey(key)
		}
	}

	// Check if cache needs refresh
	shouldFetch := false
	v.jwksCacheMu.Lock()
	if v.jwksCache == nil || time.Since(v.jwksLastFetch) > v.jwksCacheTTL {
		shouldFetch = true
	}
	v.jwksCacheMu.Unlock()

	if shouldFetch {
		if err := v.fetchJWKS(); err != nil {
			return nil, err
		}
		v.jwksCacheMu.RLock()
		jwks = v.jwksCache
		v.jwksCacheMu.RUnlock()
	}

	if jwks == nil {
		return nil, errors.New("JWKS not available")
	}

	key := v.findKey(jwks, kid)
	if key == nil {
		return nil, fmt.Errorf("key %s not found in JWKS", kid)
	}

	return v.jwkToRSAPublicKey(key)
}

// findKey searches for a key by ID in the JWKS.
func (v *TokenVerifier) findKey(jwks *JWKS, kid string) *JWK {
	for i := range jwks.Keys {
		if jwks.Keys[i].KeyID == kid {
			return &jwks.Keys[i]
		}
	}
	return nil
}

// jwkToRSAPublicKey converts a JWK to an RSA public key.
func (v *TokenVerifier) jwkToRSAPublicKey(jwk *JWK) (*rsa.PublicKey, error) {
	if jwk.KeyType != "RSA" {
		return nil, fmt.Errorf("unsupported key type: %s", jwk.KeyType)
	}

	// Decode modulus
	nBytes, err := base64.RawURLEncoding.DecodeString(jwk.Modulus)
	if err != nil {
		return nil, fmt.Errorf("failed to decode modulus: %w", err)
	}

	// Decode exponent
	eBytes, err := base64.RawURLEncoding.DecodeString(jwk.Exponent)
	if err != nil {
		return nil, fmt.Errorf("failed to decode exponent: %w", err)
	}

	return &rsa.PublicKey{
		N: new(big.Int).SetBytes(nBytes),
		E: int(new(big.Int).SetBytes(eBytes).Int64()),
	}, nil
}

// fetchJWKS fetches the JWKS from the Supabase endpoint.
func (v *TokenVerifier) fetchJWKS() error {
	v.jwksCacheMu.Lock()
	defer v.jwksCacheMu.Unlock()

	// Double-check after acquiring lock
	if v.jwksCache != nil && time.Since(v.jwksLastFetch) <= v.jwksCacheTTL {
		return nil
	}

	jwksURL := fmt.Sprintf("%s/rest/v1/?apikey=", v.supabaseURL)
	// Actually, Supabase JWKS is at /auth/v1/certs or we use the secret
	// For this implementation, we'll fetch from the standard Supabase JWKS endpoint
	jwksURL = fmt.Sprintf("%s/auth/v1/certs", v.supabaseURL)

	req, err := http.NewRequest("GET", jwksURL, nil)
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}

	resp, err := v.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to fetch JWKS: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("JWKS endpoint returned %d", resp.StatusCode)
	}

	var jwks JWKS
	if err := json.NewDecoder(resp.Body).Decode(&jwks); err != nil {
		return fmt.Errorf("failed to decode JWKS: %w", err)
	}

	v.jwksCache = &jwks
	v.jwksLastFetch = time.Now()

	return nil
}

// extractClaims extracts our custom Claims from a JWT token.
func (v *TokenVerifier) extractClaims(token *jwt.Token) (*Claims, error) {
	mapClaims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, ErrInvalidClaims
	}

	claims := &Claims{}

	// Extract standard claims
	if sub, ok := mapClaims["sub"].(string); ok {
		claims.Subject = sub
	}
	if iss, ok := mapClaims["iss"].(string); ok {
		claims.Issuer = iss
	}
	if jti, ok := mapClaims["jti"].(string); ok {
		claims.TokenID = jti
	}

	// Handle audience (can be string or []string)
	switch aud := mapClaims["aud"].(type) {
	case string:
		claims.Audience = []string{aud}
	case []interface{}:
		claims.Audience = make([]string, 0, len(aud))
		for _, a := range aud {
			if s, ok := a.(string); ok {
				claims.Audience = append(claims.Audience, s)
			}
		}
	}

	// Parse time claims
	if exp, ok := mapClaims["exp"].(float64); ok {
		claims.ExpiresAt = time.Unix(int64(exp), 0)
	}
	if iat, ok := mapClaims["iat"].(float64); ok {
		claims.IssuedAt = time.Unix(int64(iat), 0)
	}
	if nbf, ok := mapClaims["nbf"].(float64); ok {
		claims.NotBefore = time.Unix(int64(nbf), 0)
	}

	// Extract custom claims
	if userID, ok := mapClaims["x-user-id"].(string); ok {
		claims.UserID = userID
	}
	if tenantID, ok := mapClaims["x-tenant-id"].(string); ok {
		claims.TenantID = tenantID
	}
	if role, ok := mapClaims["x-role"].(string); ok {
		claims.Role = role
	}
	if email, ok := mapClaims["email"].(string); ok {
		claims.Email = email
	}

	// Fallback: use subject as user ID if x-user-id is not present
	if claims.UserID == "" && claims.Subject != "" {
		claims.UserID = claims.Subject
	}

	// Validate required claims
	if claims.UserID == "" {
		return nil, fmt.Errorf("%w: user ID not found in claims", ErrInvalidClaims)
	}

	return claims, nil
}

// validateAudience checks if the expected audience is in the token's audience list.
func (v *TokenVerifier) validateAudience(audiences []string) bool {
	for _, aud := range audiences {
		if aud == v.expectedAudience {
			return true
		}
	}
	return false
}

// checkReplay checks for token replay attacks.
func (v *TokenVerifier) checkReplay(tokenID string, expiresAt time.Time) error {
	if tokenID == "" {
		// Token doesn't have jti, skip replay check but log warning
		return nil
	}

	v.seenTokensMu.Lock()
	defer v.seenTokensMu.Unlock()

	if _, seen := v.seenTokens[tokenID]; seen {
		return ErrReplayDetected
	}

	// Store token ID with expiration
	v.seenTokens[tokenID] = expiresAt
	return nil
}

// cleanupSeenTokens periodically removes expired tokens from the replay cache.
func (v *TokenVerifier) cleanupSeenTokens() {
	ticker := time.NewTicker(v.tokenCleanupInterval)
	defer ticker.Stop()

	for range ticker.C {
		v.seenTokensMu.Lock()
		now := time.Now()
		for tokenID, expiresAt := range v.seenTokens {
			if now.After(expiresAt) {
				delete(v.seenTokens, tokenID)
			}
		}
		v.seenTokensMu.Unlock()
	}
}

// ParseRSAPublicKeyFromPEM parses an RSA public key from PEM format.
// This is useful for loading keys from environment variables.
func ParseRSAPublicKeyFromPEM(pemString string) (*rsa.PublicKey, error) {
	// Clean up the PEM string
	pemString = strings.TrimSpace(pemString)
	
	block, _ := pem.Decode([]byte(pemString))
	if block == nil {
		return nil, errors.New("failed to parse PEM block")
	}

	pub, err := x509.ParsePKIXPublicKey(block.Bytes)
	if err != nil {
		return nil, fmt.Errorf("failed to parse public key: %w", err)
	}

	rsaPub, ok := pub.(*rsa.PublicKey)
	if !ok {
		return nil, errors.New("key is not an RSA public key")
	}

	return rsaPub, nil
}
