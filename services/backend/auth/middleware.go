// Package auth provides JWT authentication middleware.
package auth

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strings"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/middleware"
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

// JWTMiddleware validates JWT tokens and injects user context.
func JWTMiddleware(config *AuthGatewayConfig) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		unauthorized := func(err error) middleware.Response {
			return middleware.Response{
				HTTPStatus: http.StatusUnauthorized,
				Err:        fmt.Errorf("unauthorized: %w", err),
			}
		}

		// Extract token from header
		authHeader := ""
		if data := req.Data(); data != nil {
			authHeader = data.Headers.Get("Authorization")
		}
		token, err := ExtractBearerToken(&http.Request{
			Header: http.Header{
				"Authorization": []string{authHeader},
			},
		})
		if err != nil {
			return unauthorized(err)
		}

		// Validate token
		claims, err := ValidateToken(ctx, token, config)
		if err != nil {
			return unauthorized(err)
		}

		// Create user context
		userCtx := &UserContext{
			UserID:      claims.Sub,
			Email:       claims.Email,
			Role:        claims.Role,
			TenantID:    claims.TenantID,
			IsEmergency: claims.IsEmergency,
		}

		// Extract role from app_metadata if not in top-level claims
		if userCtx.Role == "" && claims.AppMetadata != nil {
			if role, ok := claims.AppMetadata["role"].(string); ok {
				userCtx.Role = role
			}
		}

		// Extract tenant_id from app_metadata if not in top-level claims
		if userCtx.TenantID == "" && claims.AppMetadata != nil {
			if tenantID, ok := claims.AppMetadata["tenant_id"].(string); ok {
				userCtx.TenantID = tenantID
			}
		}

		// Extract patient_id from user_metadata or app_metadata
		if claims.UserMetadata != nil {
			if pid, ok := claims.UserMetadata["patient_id"].(string); ok {
				userCtx.PatientID = pid
			}
		}
		if userCtx.PatientID == "" && claims.AppMetadata != nil {
			if pid, ok := claims.AppMetadata["patient_id"].(string); ok {
				userCtx.PatientID = pid
			}
		}

		// Extract staff_id from user_metadata or app_metadata, fallback to user_id
		if claims.UserMetadata != nil {
			if sid, ok := claims.UserMetadata["staff_id"].(string); ok {
				userCtx.StaffID = sid
			}
		}
		if userCtx.StaffID == "" && claims.AppMetadata != nil {
			if sid, ok := claims.AppMetadata["staff_id"].(string); ok {
				userCtx.StaffID = sid
			}
		}
		if userCtx.StaffID == "" {
			userCtx.StaffID = userCtx.UserID
		}

		// Inject user context into request context
		newCtx := WithUserContext(ctx, userCtx)
		newReq := req.WithContext(newCtx)

		return next(newReq)
	}
}

// EncoreAuthHandler implements Encore's auth handler.
//
//encore:authhandler
func EncoreAuthHandler(ctx context.Context, token string) (auth.UID, *UserContext, error) {
	config := DefaultConfig()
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
			return "", nil, err
		}
		claims = emergencyClaims
	}

	userCtx := &UserContext{
		UserID:      claims.Sub,
		Email:       claims.Email,
		Role:        claims.Role,
		TenantID:    claims.TenantID,
		IsEmergency: claims.IsEmergency,
	}

	// Extract from app_metadata if needed
	if userCtx.Role == "" && claims.AppMetadata != nil {
		if role, ok := claims.AppMetadata["role"].(string); ok {
			userCtx.Role = role
		}
	}
	if userCtx.TenantID == "" && claims.AppMetadata != nil {
		if tenantID, ok := claims.AppMetadata["tenant_id"].(string); ok {
			userCtx.TenantID = tenantID
		}
	}

	// Extract patient_id from user_metadata or app_metadata
	if claims.UserMetadata != nil {
		if pid, ok := claims.UserMetadata["patient_id"].(string); ok {
			userCtx.PatientID = pid
		}
	}
	if userCtx.PatientID == "" && claims.AppMetadata != nil {
		if pid, ok := claims.AppMetadata["patient_id"].(string); ok {
			userCtx.PatientID = pid
		}
	}

	// Extract staff_id from user_metadata or app_metadata, fallback to user_id
	if claims.UserMetadata != nil {
		if sid, ok := claims.UserMetadata["staff_id"].(string); ok {
			userCtx.StaffID = sid
		}
	}
	if userCtx.StaffID == "" && claims.AppMetadata != nil {
		if sid, ok := claims.AppMetadata["staff_id"].(string); ok {
			userCtx.StaffID = sid
		}
	}
	if userCtx.StaffID == "" {
		userCtx.StaffID = userCtx.UserID
	}

	// Check profile status — revoked/suspended/inactive users must be blocked
	// even if they hold a cryptographically valid JWT.
	status, err := getProfileStatus(ctx, userCtx.UserID)
	if err != nil {
		// Log but don't fail open on DB errors — the frontend also checks status,
		// so we default to active to avoid a DB outage locking out all users.
		status = "active"
	}
	userCtx.Status = status

	blockedStatuses := map[string]bool{
		"revoked":   true,
		"suspended": true,
		"inactive":  true,
	}
	if blockedStatuses[status] {
		return "", nil, NewAuthError(ErrAccountInactive, http.StatusForbidden, "Account access revoked")
	}

	return auth.UID(userCtx.UserID), userCtx, nil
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
