// Package auth provides the Auth Gateway Service API endpoints
package auth

import (
	"context"
	"encoding/json"
	"net/http"
	"sync"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/rlog"
)

// Service provides auth gateway API operations.
//
// Token verification is done by EncoreAuthHandler; the former mock
// /auth/verify, /auth/introspect, /auth/refresh and /auth/revoke endpoints were
// removed (no clients used them, and they ran on placeholder configuration).
//
//encore:service
type Service struct{}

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

// HealthResponse represents a health check response
type HealthResponse struct {
	Status    string            `json:"status"`
	Service   string            `json:"service"`
	Version   string            `json:"version"`
	Timestamp time.Time         `json:"timestamp"`
	Checks    map[string]string `json:"checks,omitempty"`
}

// initService initializes the auth service.
func initService() (*Service, error) {
	return &Service{}, nil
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

	response := HealthResponse{
		Status:    "healthy",
		Service:   "auth-gateway",
		Version:   "1.0.0",
		Timestamp: time.Now().UTC(),
		Checks: map[string]string{
			"middleware": "ok",
		},
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	//nolint:errcheck // Error writing response is logged but not actionable
	json.NewEncoder(w).Encode(response)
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
