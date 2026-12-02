// Package auth provides JWT authentication middleware.
package auth

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/rlog"
	"github.com/google/uuid"
)

// secrets holds the JWT secrets injected by Encore.
// Set via: encore secret set SupabaseJWTSecret
var secrets struct {
	SupabaseJWTSecret string
}

// JWTClaims represents the expected claims from a Supabase JWT.
type JWTClaims struct {
	Sub          string         `json:"sub"`
	Email        string         `json:"email"`
	Role         string         `json:"role"`
	TenantID     string         `json:"tenant_id"`
	Aud          string         `json:"aud"`
	Iss          string         `json:"iss"`
	Exp          int64          `json:"exp"`
	Iat          int64          `json:"iat"`
	AppMetadata  map[string]any `json:"app_metadata"`
	UserMetadata map[string]any `json:"user_metadata"`
	IsEmergency  bool           `json:"-"`
}

// AuthGatewayConfig configures the auth gateway.
type AuthGatewayConfig struct {
	SupabaseURL       string
	SupabaseAnonKey   string
	JWTSecret         string
	ExpectedAudience  string
	ExpectedIssuer    string
	TokenExpiryBuffer time.Duration
}

// DefaultConfig returns a default configuration.
func DefaultConfig() *AuthGatewayConfig {
	return &AuthGatewayConfig{
		TokenExpiryBuffer: 5 * time.Minute,
	}
}

// JWKSResponse represents the JWKS endpoint response.
type JWKSResponse struct {
	Keys []JWK `json:"keys"`
}

// JWK represents a JSON Web Key.
type JWK struct {
	Kty string `json:"kty"`
	Kid string `json:"kid"`
	Use string `json:"use"`
	N   string `json:"n"`
	E   string `json:"e"`
	Alg string `json:"alg"`
	Crv string `json:"crv"`
	X   string `json:"x"`
	Y   string `json:"y"`
}

// ExtractBearerToken extracts the bearer token from the Authorization header.
func ExtractBearerToken(r *http.Request) (string, error) {
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" {
		return "", fmt.Errorf("missing authorization header")
	}

	parts := strings.SplitN(authHeader, " ", 2)
	if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
		return "", fmt.Errorf("invalid authorization header format")
	}

	return parts[1], nil
}

// supabaseUserAudience is the "aud" claim Supabase GoTrue puts on end-user
// access tokens (GOTRUE_JWT_AUD default).
const supabaseUserAudience = "authenticated"

// postgresRoles are the values Supabase puts in the top-level "role" claim: the
// PostgREST database role, not the application role (which lives in
// app_metadata.role).
var postgresRoles = map[string]bool{
	"authenticated": true,
	"anon":          true,
	"service_role":  true,
}

// blockedStatuses are profile statuses that deny access even with a
// cryptographically valid token.
var blockedStatuses = map[string]bool{
	"revoked":   true,
	"suspended": true,
	"inactive":  true,
}

// EncoreAuthHandler implements Encore's auth handler.
//
// Error codes matter to the Encore runtime: Unauthenticated (401) means "no
// valid credentials", and on public endpoints the request then proceeds
// unauthenticated; any other code aborts the request. So bad or expired tokens
// return Unauthenticated, a revoked account PermissionDenied (403), and an
// unavailable dependency Unavailable (503).
//
//encore:authhandler
func EncoreAuthHandler(ctx context.Context, token string) (auth.UID, *UserContext, error) {
	config := DefaultConfig()
	// Only Supabase end-user access tokens are accepted. anon / service_role
	// keys carry no user identity and must never authenticate a request.
	config.ExpectedAudience = supabaseUserAudience
	// Load from environment overrides first for tests/local dev, then Encore secrets.
	config.SupabaseURL = os.Getenv("SUPABASE_URL")
	config.JWTSecret = os.Getenv("SUPABASE_JWT_SECRET")
	if config.JWTSecret == "" {
		config.JWTSecret = secrets.SupabaseJWTSecret
	}

	claims, err := ValidateToken(ctx, token, config)
	if err != nil {
		// Fallback to emergency token validation
		emergencyClaims, emErr := ValidateEmergencyToken(token)
		if emErr != nil {
			if errors.Is(err, errJWKSUnavailable) {
				rlog.Error("JWKS unavailable during token validation")
				return "", nil, &errs.Error{Code: errs.Unavailable, Message: "Authentication temporarily unavailable"}
			}
			return "", nil, &errs.Error{Code: errs.Unauthenticated, Message: "invalid or expired token"}
		}
		claims = emergencyClaims
	}

	// Every authenticated request must be attributable to a user. A token
	// without a subject is a credential problem (401), not an outage.
	// Supabase and emergency subjects are UUIDs; anything else is a
	// credential problem, not something to look up.
	if _, err := uuid.Parse(strings.TrimSpace(claims.Sub)); err != nil {
		return "", nil, &errs.Error{Code: errs.Unauthenticated, Message: "invalid token claims"}
	}

	userCtx := &UserContext{
		UserID:      claims.Sub,
		Email:       claims.Email,
		Role:        applicationRole(claims),
		TenantID:    claims.TenantID,
		IsEmergency: claims.IsEmergency,
	}
	// app_metadata is administrator-controlled (users cannot edit it), so it is
	// the authoritative tenant source for Supabase tokens.
	if tenantID, ok := claims.AppMetadata["tenant_id"].(string); ok && tenantID != "" {
		userCtx.TenantID = tenantID
	}

	// Authorization identities come only from administrator-controlled metadata.
	userCtx.PatientID, userCtx.StaffID = trustedIdentityIDs(claims.Sub, claims.AppMetadata)

	// Check profile status — revoked/suspended/inactive users must be blocked
	// even if they hold a cryptographically valid JWT.
	status, err := getProfileStatus(ctx, userCtx.UserID)
	if err != nil {
		// A valid JWT does not establish that access has not been revoked.
		// Fail closed with a retryable status when that check is unavailable.
		rlog.Error("Authentication status lookup failed", "error", err.Error())
		return "", nil, &errs.Error{Code: errs.Unavailable, Message: "Authentication status temporarily unavailable"}
	}
	userCtx.Status = status

	if blockedStatuses[status] {
		return "", nil, &errs.Error{Code: errs.PermissionDenied, Message: "Account access revoked"}
	}

	return auth.UID(userCtx.UserID), userCtx, nil
}

// applicationRole returns the caller's application role. For Supabase tokens
// it comes from app_metadata.role; the top-level "role" claim is the Postgres
// role ("authenticated") and is only used when it is not one of those, which
// is the case for emergency break-glass tokens.
func applicationRole(claims *JWTClaims) string {
	if role, ok := claims.AppMetadata["role"].(string); ok && role != "" {
		return role
	}
	if postgresRoles[claims.Role] {
		return ""
	}
	return claims.Role
}

// ErrorResponse returns a JSON error response.
func ErrorResponse(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{
		"error":   http.StatusText(status),
		"message": message,
	})
}
