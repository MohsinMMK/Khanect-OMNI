// Package auth provides JWT token validation.
package auth

import (
	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rsa"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// TokenValidator validates JWT tokens.
type TokenValidator struct {
	config     *AuthGatewayConfig
	jwksCache  *JWKSResponse
	lastFetch  time.Time
	cacheTTL   time.Duration
}

// NewTokenValidator creates a new token validator.
func NewTokenValidator(config *AuthGatewayConfig) *TokenValidator {
	return &TokenValidator{
		config:   config,
		cacheTTL: 1 * time.Hour,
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
	if appMeta, ok := claims["app_metadata"].(map[string]interface{}); ok {
		jwtClaims.AppMetadata = appMeta
	}

	// Extract user_metadata
	if userMeta, ok := claims["user_metadata"].(map[string]interface{}); ok {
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
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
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
	// Fetch JWKS if needed
	if err := v.fetchJWKS(ctx); err != nil {
		return fmt.Errorf("failed to fetch JWKS: %w", err)
	}

	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		// Get the key ID from the token header
		kid, ok := token.Header["kid"].(string)
		if !ok {
			return nil, fmt.Errorf("token missing key ID")
		}

		// Find the matching key
		var jwk *JWK
		for _, key := range v.jwksCache.Keys {
			if key.Kid == kid {
				jwk = &key
				break
			}
		}

		if jwk == nil {
			return nil, fmt.Errorf("key not found in JWKS")
		}

		// Convert JWK to RSA public key
		return jwkToRSAPublicKey(jwk)
	})

	if err != nil {
		return err
	}

	if !token.Valid {
		return fmt.Errorf("invalid token")
	}

	return nil
}

// fetchJWKS fetches and caches the JWKS from Supabase.
func (v *TokenValidator) fetchJWKS(ctx context.Context) error {
	// Check cache
	if v.jwksCache != nil && time.Since(v.lastFetch) < v.cacheTTL {
		return nil
	}

	if v.config.SupabaseURL == "" {
		return fmt.Errorf("supabase URL not configured")
	}

	jwksURL := strings.TrimSuffix(v.config.SupabaseURL, "/") + "/.well-known/jwks.json"

	req, err := http.NewRequestWithContext(ctx, "GET", jwksURL, nil)
	if err != nil {
		return err
	}

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("failed to fetch JWKS: status %d", resp.StatusCode)
	}

	var jwks JWKSResponse
	if err := json.NewDecoder(resp.Body).Decode(&jwks); err != nil {
		return fmt.Errorf("failed to decode JWKS: %w", err)
	}

	v.jwksCache = &jwks
	v.lastFetch = time.Now()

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

// jwkToECDSAPublicKey converts a JWK to an ECDSA public key.
func jwkToECDSAPublicKey(jwk *JWK) (*ecdsa.PublicKey, error) {
	if jwk.Kty != "EC" {
		return nil, fmt.Errorf("unsupported key type: %s", jwk.Kty)
	}

	var curve elliptic.Curve
	switch jwk.Crv {
	case "P-256":
		curve = elliptic.P256()
	case "P-384":
		curve = elliptic.P384()
	case "P-521":
		curve = elliptic.P521()
	default:
		return nil, fmt.Errorf("unsupported curve: %s", jwk.Crv)
	}

	xBytes, err := base64.RawURLEncoding.DecodeString(jwk.X)
	if err != nil {
		return nil, fmt.Errorf("failed to decode x coordinate: %w", err)
	}

	yBytes, err := base64.RawURLEncoding.DecodeString(jwk.Y)
	if err != nil {
		return nil, fmt.Errorf("failed to decode y coordinate: %w", err)
	}

	x := new(big.Int).SetBytes(xBytes)
	y := new(big.Int).SetBytes(yBytes)

	if !curve.IsOnCurve(x, y) {
		return nil, fmt.Errorf("ECDSA public key is not on curve")
	}

	return &ecdsa.PublicKey{
		Curve: curve,
		X:     x,
		Y:     y,
	}, nil
}

// getStringClaim extracts a string claim from map claims.
func getStringClaim(claims jwt.MapClaims, key string) string {
	if val, ok := claims[key].(string); ok {
		return val
	}
	return ""
}

// parseRSAPublicKeyFromPEM parses an RSA public key from PEM format.
func parseRSAPublicKeyFromPEM(pemString string) (*rsa.PublicKey, error) {
	block, _ := pem.Decode([]byte(pemString))
	if block == nil {
		return nil, fmt.Errorf("failed to parse PEM block")
	}

	pub, err := x509.ParsePKIXPublicKey(block.Bytes)
	if err != nil {
		return nil, fmt.Errorf("failed to parse public key: %w", err)
	}

	rsaPub, ok := pub.(*rsa.PublicKey)
	if !ok {
		return nil, fmt.Errorf("not an RSA public key")
	}

	return rsaPub, nil
}
