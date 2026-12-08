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

// CurrentUserResponse describes the authenticated caller, as established by
// EncoreAuthHandler.
type CurrentUserResponse struct {
	UserID      string `json:"user_id"`
	TenantID    string `json:"tenant_id"`
	Role        string `json:"role"`
	Email       string `json:"email,omitempty"`
	PatientID   string `json:"patient_id,omitempty"`
	StaffID     string `json:"staff_id,omitempty"`
	Status      string `json:"status,omitempty"`
	IsEmergency bool   `json:"is_emergency"`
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

//encore:api public raw method=GET path=/auth/health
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

// GetCurrentUser returns the authenticated caller's identity.
//
//encore:api auth method=GET path=/auth/me
func (s *Service) GetCurrentUser(ctx context.Context) (*CurrentUserResponse, error) {
	uc, ok := UserContextFrom(ctx)
	if !ok {
		return nil, &errs.Error{Code: errs.Unauthenticated, Message: "not authenticated"}
	}
	return &CurrentUserResponse{
		UserID:      uc.UserID,
		TenantID:    uc.TenantID,
		Role:        uc.Role,
		Email:       uc.Email,
		PatientID:   uc.PatientID,
		StaffID:     uc.StaffID,
		Status:      uc.Status,
		IsEmergency: uc.IsEmergency,
	}, nil
}
