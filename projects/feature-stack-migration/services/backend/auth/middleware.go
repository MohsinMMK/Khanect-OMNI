/**
 * Auth Middleware - Phase 11 Implementation
 * Encore.go backend auth middleware with JWT verification for Supabase Auth
 */

package auth

import (
	"context"
	"crypto/rsa"
	"crypto/x509"
	"encoding/base64"
	"encoding/pem"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/middleware"
	"github.com/golang-jwt/jwt/v5"
)

// AuthClaims represents the JWT claims from Supabase
type AuthClaims struct {
	jwt.RegisteredClaims
	Email      string `json:"email,omitempty"`
	Role       string `json:"role,omitempty"`
	TenantID   string `json:"tenant_id,omitempty"`
	TenantSlug string `json:"tenant_slug,omitempty"`
	TenantName string `json:"tenant_name,omitempty"`
	Name       string `json:"name,omitempty"`
	Avatar     string `json:"avatar,omitempty"`
}

// RequestContext holds the authenticated user context
type RequestContext struct {
	UserID     string
	Email      string
	Role       string
	TenantID   string
	TenantSlug string
	TenantName string
	Name       string
	Avatar     string
	TokenID    string
	IssuedAt   time.Time
	ExpiresAt  time.Time
}

// contextKey is a private type for context keys to avoid collisions
type contextKey string

const authContextKey contextKey = "authContext"

// JWKSResponse represents the JSON Web Key Set from Supabase
type JWKSResponse struct {
	Keys []JWK `json:"keys"`
}

// JWK represents a single JSON Web Key
type JWK struct {
	Kty string `json:"kty"`
	Kid string `json:"kid"`
	Use string `json:"use"`
	Alg string `json:"alg"`
	N   string `json:"n"`
	E   string `json:"e"`
}

// AuthMiddlewareConfig holds configuration for the auth middleware
type AuthMiddlewareConfig struct {
	// Supabase JWT Secret for HS256 verification
	JWTSecret string
	// Supabase URL for JWKS endpoint (RS256)
	SupabaseURL string
	// Expected issuer (typically Supabase URL)
	Issuer string
	// Expected audiences
	Audience []string
	// Clock skew tolerance (default: 5 minutes)
	ClockSkew time.Duration
	// Public routes that don't require authentication
	PublicRoutes []string
}

// Config holds the global auth middleware configuration
var Config = &AuthMiddlewareConfig{
	ClockSkew: 5 * time.Minute,
	Audience:  []string{"authenticated", "khanect-api"},
}

// InitConfig initializes the auth configuration from environment variables
func InitConfig(jwtSecret, supabaseURL string) {
	Config.JWTSecret = jwtSecret
	Config.SupabaseURL = supabaseURL
	Config.Issuer = supabaseURL
}

// AuthMiddleware validates JWT tokens and injects request context
var AuthMiddleware = middleware.New("auth", func(req middleware.Request, next middleware.Next) middleware.Response {
	// Check if route is public
	if isPublicRoute(req.Request()) {
		return next(req)
	}

	// Extract token from Authorization header
	token, err := extractTokenFromHeader(req.Request().Header.Get("Authorization"))
	if err != nil {
		return middleware.Response{
			Err: &errs.Error{
				Code:    errs.Unauthenticated,
				Message: "Authentication required",
				Details: errs.ErrDetails{"code": "token_missing"},
			},
		}
	}

	// Verify JWT
	claims, err := verifyJWT(token)
	if err != nil {
		return handleAuthError(err)
	}

	// Build request context
	ctx := buildRequestContext(claims)

	// Inject context into request
	newReq := req.Request().WithContext(WithAuthContext(req.Request().Context(), ctx))
	wrappedReq := middleware.Request{
		HTTP:    newReq,
		Context: req.Context(),
	}

	return next(wrappedReq)
})

// extractTokenFromHeader extracts the Bearer token from the Authorization header
func extractTokenFromHeader(authHeader string) (string, error) {
	if authHeader == "" {
		return "", fmt.Errorf("authorization header missing")
	}

	parts := strings.Fields(authHeader)
	if len(parts) != 2 {
		return "", fmt.Errorf("invalid authorization header format")
	}

	if strings.ToLower(parts[0]) != "bearer" {
		return "", fmt.Errorf("authorization scheme must be Bearer")
	}

	token := parts[1]

	// Basic JWT format validation (3 parts separated by dots)
	if len(strings.Split(token, ".")) != 3 {
		return "", fmt.Errorf("invalid JWT format")
	}

	return token, nil
}

// verifyJWT validates the JWT token and returns the claims
func verifyJWT(tokenString string) (*AuthClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &AuthClaims{}, func(token *jwt.Token) (interface{}, error) {
		// Check signing method
		switch token.Method.(type) {
		case *jwt.SigningMethodHMAC:
			// HS256 - use JWT secret
			if Config.JWTSecret == "" {
				return nil, fmt.Errorf("JWT secret not configured")
			}
			return []byte(Config.JWTSecret), nil
		case *jwt.SigningMethodRSA:
			// RS256 - would fetch from JWKS in production
			// For now, return error if we don't have the public key
			return nil, fmt.Errorf("RS256 verification requires JWKS implementation")
		default:
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
	}, jwt.WithLeeway(Config.ClockSkew))

	if err != nil {
		return nil, err
	}

	if !token.Valid {
		return nil, fmt.Errorf("invalid token")
	}

	claims, ok := token.Claims.(*AuthClaims)
	if !ok {
		return nil, fmt.Errorf("invalid claims structure")
	}

	// Validate issuer
	if Config.Issuer != "" && claims.Issuer != Config.Issuer {
		return nil, fmt.Errorf("invalid issuer: got %s, want %s", claims.Issuer, Config.Issuer)
	}

	// Validate audience
	if len(Config.Audience) > 0 {
		hasValidAudience := false
		for _, aud := range Config.Audience {
			if claims.VerifyAudience(aud, false) {
				hasValidAudience = true
				break
			}
		}
		if !hasValidAudience {
			return nil, fmt.Errorf("invalid audience")
		}
	}

	// Validate subject (user ID) is present
	if claims.Subject == "" {
		return nil, fmt.Errorf("missing subject claim")
	}

	return claims, nil
}

// buildRequestContext creates a RequestContext from JWT claims
func buildRequestContext(claims *AuthClaims) *RequestContext {
	return &RequestContext{
		UserID:     claims.Subject,
		Email:      claims.Email,
		Role:       claims.Role,
		TenantID:   claims.TenantID,
		TenantSlug: claims.TenantSlug,
		TenantName: claims.TenantName,
		Name:       claims.Name,
		Avatar:     claims.Avatar,
		TokenID:    claims.ID,
		IssuedAt:   time.Unix(claims.IssuedAt.Unix(), 0),
		ExpiresAt:  time.Unix(claims.ExpiresAt.Unix(), 0),
	}
}

// handleAuthError converts JWT errors to proper HTTP error responses
func handleAuthError(err error) middleware.Response {
	var code string
	var message string

	switch {
	case isTokenExpiredError(err):
		code = "token_expired"
		message = "Token has expired"
	case isTokenMalformedError(err):
		code = "token_malformed"
		message = "Invalid token format"
	case isTokenInvalidSignatureError(err):
		code = "token_invalid_signature"
		message = "Invalid token signature"
	case isTokenInvalidIssuerError(err):
		code = "token_invalid_issuer"
		message = "Authentication required" // Mask internal details
	case isTokenInvalidAudienceError(err):
		code = "token_invalid_audience"
		message = "Authentication required" // Mask internal details
	default:
		code = "token_invalid"
		message = "Authentication required" // Generic error for security
	}

	return middleware.Response{
		Err: &errs.Error{
			Code:    errs.Unauthenticated,
			Message: message,
			Details: errs.ErrDetails{"code": code},
		},
	}
}

// Error checking helpers

func isTokenExpiredError(err error) bool {
	if err == nil {
		return false
	}
	return strings.Contains(err.Error(), "token is expired") ||
		strings.Contains(err.Error(), "Token is expired")
}

func isTokenMalformedError(err error) bool {
	if err == nil {
		return false
	}
	return strings.Contains(err.Error(), "token is malformed") ||
		strings.Contains(err.Error(), "token contains an invalid number of segments") ||
		strings.Contains(err.Error(), "invalid JWT format") ||
		strings.Contains(err.Error(), "invalid authorization header")
}

func isTokenInvalidSignatureError(err error) bool {
	if err == nil {
		return false
	}
	return strings.Contains(err.Error(), "signature is invalid") ||
		strings.Contains(err.Error(), "illegal base64 data")
}

func isTokenInvalidIssuerError(err error) bool {
	if err == nil {
		return false
	}
	return strings.Contains(err.Error(), "invalid issuer")
}

func isTokenInvalidAudienceError(err error) bool {
	if err == nil {
		return false
	}
	return strings.Contains(err.Error(), "invalid audience")
}

// isPublicRoute checks if the request path is a public route
func isPublicRoute(r *http.Request) bool {
	path := r.URL.Path
	for _, route := range Config.PublicRoutes {
		if route == path {
			return true
		}
		// Handle wildcards
		if strings.HasSuffix(route, "/*") {
			prefix := strings.TrimSuffix(route, "/*")
			if strings.HasPrefix(path, prefix) {
				return true
			}
		}
	}
	return false
}

// WithAuthContext adds the auth context to the context
func WithAuthContext(ctx context.Context, authCtx *RequestContext) context.Context {
	return context.WithValue(ctx, authContextKey, authCtx)
}

// GetAuthContext retrieves the auth context from the context
func GetAuthContext(ctx context.Context) (*RequestContext, bool) {
	authCtx, ok := ctx.Value(authContextKey).(*RequestContext)
	return authCtx, ok
}

// RequireAuth middleware wrapper that ensures authentication
func RequireAuth(next middleware.Next) middleware.Next {
	return func(req middleware.Request) middleware.Response {
		_, ok := GetAuthContext(req.Request().Context())
		if !ok {
			return middleware.Response{
				Err: &errs.Error{
					Code:    errs.Unauthenticated,
					Message: "Authentication required",
				},
			}
		}
		return next(req)
	}
}

// RequireRole creates a middleware that checks for specific roles
func RequireRole(allowedRoles ...string) middleware.Middleware {
	return middleware.New("auth-role", func(req middleware.Request, next middleware.Next) middleware.Response {
		authCtx, ok := GetAuthContext(req.Request().Context())
		if !ok {
			return middleware.Response{
				Err: &errs.Error{
					Code:    errs.Unauthenticated,
					Message: "Authentication required",
				},
			}
		}

		for _, role := range allowedRoles {
			if authCtx.Role == role {
				return next(req)
			}
		}

		return middleware.Response{
			Err: &errs.Error{
				Code:    errs.PermissionDenied,
				Message: "Insufficient permissions",
				Details: errs.ErrDetails{
					"required_roles": allowedRoles,
					"user_role":      authCtx.Role,
				},
			},
		}
	})
}

// ParseRSAPublicKeyFromJWK converts a JWK to an RSA public key
func ParseRSAPublicKeyFromJWK(jwk JWK) (*rsa.PublicKey, error) {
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

	// Convert bytes to integers
	n := new(big.Int).SetBytes(nBytes)
	e := new(big.Int).SetBytes(eBytes)

	return &rsa.PublicKey{
		N: n,
		E: int(e.Int64()),
	}, nil
}

// PEMToRSAPublicKey converts a PEM-encoded public key to RSA public key
func PEMToRSAPublicKey(pemString string) (*rsa.PublicKey, error) {
	block, _ := pem.Decode([]byte(pemString))
	if block == nil {
		return nil, fmt.Errorf("failed to decode PEM block")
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
