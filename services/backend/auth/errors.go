// Package auth provides JWT authentication middleware for the Encore backend.
package auth

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
)

// Common authentication errors.
var (
	// ErrMissingToken is returned when no authorization header is present.
	ErrMissingToken = errors.New("authorization token required")

	// ErrInvalidTokenFormat is returned when the token format is invalid.
	ErrInvalidTokenFormat = errors.New("invalid token format")

	// ErrExpiredToken is returned when the token has expired.
	ErrExpiredToken = errors.New("token has expired")

	// ErrInvalidSignature is returned when the token signature is invalid.
	ErrInvalidSignature = errors.New("invalid token signature")

	// ErrInvalidClaims is returned when required claims are missing or invalid.
	ErrInvalidClaims = errors.New("invalid token claims")

	// ErrMalformedToken is returned when the JWT is malformed.
	ErrMalformedToken = errors.New("malformed JWT")

	// ErrTokenNotYetValid is returned when the token is used before its validity period.
	ErrTokenNotYetValid = errors.New("token not yet valid")

	// ErrInvalidIssuer is returned when the token issuer is invalid.
	ErrInvalidIssuer = errors.New("invalid token issuer")

	// ErrInvalidAudience is returned when the token audience is invalid.
	ErrInvalidAudience = errors.New("invalid token audience")

	// ErrReplayDetected is returned when a token replay is detected.
	ErrReplayDetected = errors.New("token replay detected")

	// ErrAccountInactive is returned when a user's account has been revoked, suspended, or deactivated.
	ErrAccountInactive = errors.New("account access revoked")
)

// AuthError represents an authentication error with HTTP status code and safe message.
type AuthError struct {
	// Err is the underlying error (not exposed to clients).
	Err error

	// StatusCode is the HTTP status code to return.
	StatusCode int

	// SafeMessage is a safe error message that can be exposed to clients.
	SafeMessage string

	// CorrelationID is the request correlation ID for tracing.
	CorrelationID string

	// RequiresRefresh indicates if the client should attempt token refresh.
	RequiresRefresh bool
}

// Error implements the error interface.
func (e *AuthError) Error() string {
	if e.Err != nil {
		return fmt.Sprintf("auth error [%d]: %s (correlation_id: %s)",
			e.StatusCode, e.Err.Error(), e.CorrelationID)
	}
	return fmt.Sprintf("auth error [%d]: %s (correlation_id: %s)",
		e.StatusCode, e.SafeMessage, e.CorrelationID)
}

// Unwrap returns the underlying error for errors.Is/As support.
func (e *AuthError) Unwrap() error {
	return e.Err
}

// WriteHTTP writes the error as an HTTP response.
func (e *AuthError) WriteHTTP(w http.ResponseWriter) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(e.StatusCode)

	// Include refresh hint for expired tokens
	if e.RequiresRefresh {
		w.Header().Set("X-Token-Expired", "true")
	}

	response := map[string]any{
		"error": map[string]any{
			"code":    http.StatusText(e.StatusCode),
			"message": e.SafeMessage,
		},
	}

	// Include correlation ID for debugging (safe, no PII)
	if e.CorrelationID != "" {
		response["error"].(map[string]any)["correlation_id"] = e.CorrelationID
	}

	//nolint:errcheck // Response write errors can't be reasonably handled here
	json.NewEncoder(w).Encode(response)
}

// NewAuthError creates a new AuthError with the given parameters.
func NewAuthError(err error, statusCode int, safeMessage string) *AuthError {
	return &AuthError{
		Err:         err,
		StatusCode:  statusCode,
		SafeMessage: safeMessage,
	}
}

// WithCorrelationID sets the correlation ID on the error.
func (e *AuthError) WithCorrelationID(id string) *AuthError {
	e.CorrelationID = id
	return e
}

// WithRefreshHint marks the error as requiring token refresh.
func (e *AuthError) WithRefreshHint() *AuthError {
	e.RequiresRefresh = true
	return e
}

// IsAuthError checks if an error is an AuthError.
func IsAuthError(err error) bool {
	var authErr *AuthError
	return errors.As(err, &authErr)
}

// MapJWTError maps JWT validation errors to AuthErrors with safe messages.
func MapJWTError(err error, correlationID string) *AuthError {
	if err == nil {
		return nil
	}

	// Default error
	authErr := &AuthError{
		Err:             err,
		StatusCode:      http.StatusUnauthorized,
		SafeMessage:     "Authentication failed",
		CorrelationID:   correlationID,
		RequiresRefresh: false,
	}

	// Map specific error types
	switch {
	case errors.Is(err, ErrMissingToken):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Authorization token required"

	case errors.Is(err, ErrInvalidTokenFormat):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Invalid authorization format"

	case errors.Is(err, ErrExpiredToken):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Token has expired"
		authErr.RequiresRefresh = true

	case errors.Is(err, ErrInvalidSignature):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Invalid token signature"

	case errors.Is(err, ErrInvalidClaims):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Invalid token claims"

	case errors.Is(err, ErrMalformedToken):
		authErr.StatusCode = http.StatusBadRequest
		authErr.SafeMessage = "Malformed authorization token"

	case errors.Is(err, ErrTokenNotYetValid):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Token not yet valid"

	case errors.Is(err, ErrInvalidIssuer):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Invalid token issuer"

	case errors.Is(err, ErrInvalidAudience):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Invalid token audience"

	case errors.Is(err, ErrReplayDetected):
		authErr.StatusCode = http.StatusUnauthorized
		authErr.SafeMessage = "Token replay detected"
	}

	return authErr
}
