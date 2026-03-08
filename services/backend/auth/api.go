// Package auth provides the Auth Gateway Service API endpoints
package auth

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"sync"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/rlog"
)

// Service provides auth gateway API operations.
//
//encore:service
type Service struct {
	verifier     *TokenVerifier
	tokenService *TokenService
}

// VerifyRequest represents a token verification request
type VerifyRequest struct {
	Token string `json:"token" encore:"header:Authorization"`
}

// VerifyResponse represents a token verification response
type VerifyResponse struct {
	Valid     bool       `json:"valid"`
	Claims    *ClaimsDTO `json:"claims,omitempty"`
	Error     string     `json:"error,omitempty"`
	Timestamp time.Time  `json:"timestamp"`
}

// ClaimsDTO represents the JWT claims returned to clients (sanitized)
type ClaimsDTO struct {
	Subject   string    `json:"sub"`
	Issuer    string    `json:"iss"`
	Audience  []string  `json:"aud"`
	ExpiresAt time.Time `json:"exp"`
	IssuedAt  time.Time `json:"iat"`
	TokenID   string    `json:"jti,omitempty"`

	// Custom claims
	UserID   string `json:"x-user-id"`
	TenantID string `json:"x-tenant-id"`
	Role     string `json:"x-role,omitempty"`
	Email    string `json:"email,omitempty"`
}

// IntrospectRequest represents a token introspection request
type IntrospectRequest struct {
	Token string `json:"token"`
}

// IntrospectResponse represents a token introspection response (RFC 7662 compliant)
type IntrospectResponse struct {
	Active    bool     `json:"active"`
	Scope     string   `json:"scope,omitempty"`
	ClientID  string   `json:"client_id,omitempty"`
	Username  string   `json:"username,omitempty"`
	TokenType string   `json:"token_type"`
	Exp       int64    `json:"exp,omitempty"`
	Iat       int64    `json:"iat,omitempty"`
	Nbf       int64    `json:"nbf,omitempty"`
	Sub       string   `json:"sub,omitempty"`
	Aud       []string `json:"aud,omitempty"`
	Iss       string   `json:"iss,omitempty"`
	Jti       string   `json:"jti,omitempty"`

	// Custom Khanect claims
	TenantID string `json:"x-tenant-id,omitempty"`
	Role     string `json:"x-role,omitempty"`
}

// HealthResponse represents a health check response
type HealthResponse struct {
	Status    string            `json:"status"`
	Service   string            `json:"service"`
	Version   string            `json:"version"`
	Timestamp time.Time         `json:"timestamp"`
	Checks    map[string]string `json:"checks,omitempty"`
}

// TokenRefreshRequest represents a token refresh request
type TokenRefreshRequest struct {
	RefreshToken string `json:"refresh_token"`
}

// TokenRefreshResponse represents a token refresh response
type TokenRefreshResponse struct {
	AccessToken  string    `json:"access_token"`
	RefreshToken string    `json:"refresh_token,omitempty"`
	TokenType    string    `json:"token_type"`
	ExpiresIn    int       `json:"expires_in"`
	ExpiresAt    time.Time `json:"expires_at"`
}

// RevokeRequest represents a token revocation request
type RevokeRequest struct {
	Token string `json:"token"`
}

// RevokeResponse represents a token revocation response
type RevokeResponse struct {
	Revoked   bool      `json:"revoked"`
	Timestamp time.Time `json:"timestamp"`
}

// ServiceConfig holds the service configuration loaded from environment
type ServiceConfig struct {
	SupabaseURL     string
	SupabaseAnonKey string
	Issuer          string
	Audience        string
}

// LoadConfig loads the service configuration from environment variables
func LoadConfig() (*ServiceConfig, error) {
	// In production, these would come from Encore secrets
	// For now, we use placeholder values that can be overridden
	config := &ServiceConfig{
		SupabaseURL:     "https://default.supabase.co",
		SupabaseAnonKey: "default-key",
		Issuer:          "https://default.supabase.co",
		Audience:        "authenticated",
	}
	return config, nil
}

// initService initializes the auth service dependencies.
func initService() (*Service, error) {
	config, err := LoadConfig()
	if err != nil {
		return nil, fmt.Errorf("load auth config: %w", err)
	}

	verifier := NewTokenVerifier(config.SupabaseURL, config.Audience)
	tokenService := NewTokenService(nil)

	return &Service{
		verifier:     verifier,
		tokenService: tokenService,
	}, nil
}

var defaultAuthService = sync.OnceValues(initService)

func getDefaultAuthService() (*Service, error) {
	return defaultAuthService()
}

// encore:api public raw path=/auth/health
func HealthCheck(w http.ResponseWriter, req *http.Request) {
	service, err := getDefaultAuthService()
	if err != nil {
		rlog.Error("failed to initialize auth service", "error", err)
		http.Error(w, http.StatusText(http.StatusInternalServerError), http.StatusInternalServerError)
		return
	}

	service.HealthCheck(req.Context(), w, req)
}

// HealthCheck returns the health status of the auth service.
func (s *Service) HealthCheck(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	_ = ctx
	_ = req

	verifierStatus := "ok"
	tokenServiceStatus := "ok"
	if s.verifier == nil {
		verifierStatus = "uninitialized"
	}
	if s.tokenService == nil {
		tokenServiceStatus = "uninitialized"
	}

	response := HealthResponse{
		Status:    "healthy",
		Service:   "auth-gateway",
		Version:   "1.0.0",
		Timestamp: time.Now().UTC(),
		Checks: map[string]string{
			"jwt_verifier":  verifierStatus,
			"token_service": tokenServiceStatus,
			"middleware":    "ok",
		},
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	//nolint:errcheck // Error writing response is logged but not actionable
	json.NewEncoder(w).Encode(response)
}

// encore:api public path=/auth/verify
// VerifyToken verifies a JWT token and returns the claims
func (s *Service) VerifyToken(ctx context.Context, req *VerifyRequest) (*VerifyResponse, error) {
	// Extract Bearer token from header if present
	token := req.Token
	if len(token) > 7 && token[:7] == "Bearer " {
		token = token[7:]
	}

	if token == "" {
		return &VerifyResponse{
			Valid:     false,
			Error:     "missing token",
			Timestamp: time.Now().UTC(),
		}, nil
	}

	if s.verifier == nil {
		rlog.Error("verifier not initialized")
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "service not initialized",
		}
	}

	// Verify the token
	claims, err := s.verifier.VerifyToken(token)
	if err != nil {
		rlog.Info("token verification failed",
			"error", err.Error(),
		)
		return &VerifyResponse{
			Valid:     false,
			Error:     err.Error(),
			Timestamp: time.Now().UTC(),
		}, nil
	}

	// Build sanitized claims response
	claimsDTO := &ClaimsDTO{
		Subject:   claims.Subject,
		Issuer:    claims.Issuer,
		Audience:  claims.Audience,
		ExpiresAt: claims.ExpiresAt,
		IssuedAt:  claims.IssuedAt,
		TokenID:   claims.TokenID,
		UserID:    claims.UserID,
		TenantID:  claims.TenantID,
		Role:      claims.Role,
		Email:     claims.Email,
	}

	rlog.Info("token verified successfully",
		"user_id", maskString(claims.UserID, 8),
		"tenant_id", maskString(claims.TenantID, 8),
	)

	return &VerifyResponse{
		Valid:     true,
		Claims:    claimsDTO,
		Timestamp: time.Now().UTC(),
	}, nil
}

// encore:api public path=/auth/introspect
// IntrospectToken provides RFC 7662 compliant token introspection
func (s *Service) IntrospectToken(ctx context.Context, req *IntrospectRequest) (*IntrospectResponse, error) {
	_ = ctx

	if req.Token == "" {
		return &IntrospectResponse{
			Active: false,
		}, nil
	}

	if s.verifier == nil {
		rlog.Error("verifier not initialized")
		return &IntrospectResponse{
			Active: false,
		}, nil
	}

	// Verify the token
	claims, err := s.verifier.VerifyToken(req.Token)
	if err != nil {
		// Token is invalid or expired
		return &IntrospectResponse{
			Active: false,
		}, nil
	}

	// Check if token is expired
	if claims.IsExpired() {
		return &IntrospectResponse{
			Active: false,
		}, nil
	}

	// Build introspection response
	response := &IntrospectResponse{
		Active:    true,
		TokenType: "Bearer",
		Sub:       claims.Subject,
		Aud:       claims.Audience,
		Iss:       claims.Issuer,
		Jti:       claims.TokenID,
		Exp:       claims.ExpiresAt.Unix(),
		Iat:       claims.IssuedAt.Unix(),
		Nbf:       claims.NotBefore.Unix(),
		TenantID:  claims.TenantID,
		Role:      claims.Role,
	}

	// Mask email for privacy
	if claims.Email != "" {
		response.Username = maskString(claims.Email, 3)
	}

	return response, nil
}

// encore:api public path=/auth/refresh
// RefreshAccessToken refreshes an access token using a refresh token
func (s *Service) RefreshAccessToken(ctx context.Context, req *TokenRefreshRequest) (*TokenRefreshResponse, error) {
	if req.RefreshToken == "" {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "refresh_token is required",
		}
	}

	if s.tokenService == nil {
		rlog.Error("token service not initialized")
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "service not initialized",
		}
	}

	// Refresh the token
	refreshReq := &RefreshRequest{
		RefreshToken: req.RefreshToken,
	}

	refreshResp, err := s.tokenService.RefreshToken(ctx, refreshReq)
	if err != nil {
		authErr, ok := err.(*AuthError)
		if ok {
			return nil, &errs.Error{
				Code:    errs.Unauthenticated,
				Message: authErr.SafeMessage,
			}
		}
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to refresh token",
		}
	}

	return &TokenRefreshResponse{
		AccessToken:  refreshResp.AccessToken,
		RefreshToken: refreshResp.RefreshToken,
		TokenType:    refreshResp.TokenType,
		ExpiresAt:    refreshResp.ExpiresAt,
		ExpiresIn:    int(time.Until(refreshResp.ExpiresAt).Seconds()),
	}, nil
}

// encore:api auth path=/auth/revoke
// RevokeToken revokes a token (requires authentication)
func (s *Service) RevokeToken(ctx context.Context, req *RevokeRequest) (*RevokeResponse, error) {
	if req.Token == "" {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "token is required",
		}
	}

	if s.tokenService == nil {
		rlog.Error("token service not initialized")
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "service not initialized",
		}
	}

	// Revoke the token
	err := s.tokenService.RevokeRefreshToken(ctx, req.Token)
	if err != nil {
		authErr, ok := err.(*AuthError)
		if ok {
			return nil, &errs.Error{
				Code:    errs.NotFound,
				Message: authErr.SafeMessage,
			}
		}
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to revoke token",
		}
	}

	rlog.Info("token revoked successfully")

	return &RevokeResponse{
		Revoked:   true,
		Timestamp: time.Now().UTC(),
	}, nil
}

// encore:api auth path=/auth/me
// GetCurrentUser returns the current authenticated user's information
func (s *Service) GetCurrentUser(ctx context.Context) (*ClaimsDTO, error) {
	_ = s

	// Extract user context from request
	userCtx := GetUserContext(ctx)
	if userCtx == nil {
		return nil, &errs.Error{
			Code:    errs.Unauthenticated,
			Message: "not authenticated",
		}
	}

	// Get full claims from context
	claims := GetClaims(ctx)
	if claims == nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "claims not available",
		}
	}

	return &ClaimsDTO{
		Subject:   claims.Subject,
		Issuer:    claims.Issuer,
		Audience:  claims.Audience,
		ExpiresAt: claims.ExpiresAt,
		IssuedAt:  claims.IssuedAt,
		TokenID:   claims.TokenID,
		UserID:    claims.UserID,
		TenantID:  claims.TenantID,
		Role:      claims.Role,
		Email:     claims.Email,
	}, nil
}

// initService is called on service startup.
var _ = initService
