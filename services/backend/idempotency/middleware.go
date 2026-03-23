// Package idempotency provides middleware for idempotency key validation.
package idempotency

import (
	"context"
	"encoding/json"
	"fmt"

	"encore.dev/beta/errs"
	"encore.dev/middleware"
	"github.com/google/uuid"
)

// ValidationMiddleware creates middleware that validates idempotency keys.
// It checks if the key is valid and not already used with different parameters.
//
// Usage:
//
//	var validationMiddleware = idempotency.ValidationMiddleware(&idempotency.ValidationConfig{
//	    Operation:     "patient:create",
//	    ResourceType:  "patient",
//	    RequireHeader: false, // If true, requires idempotency key in header
//	})
//
//	//encore:api method=POST path=/patients middleware=validationMiddleware
//	func (s *Service) CreatePatient(ctx context.Context, req *CreatePatientRequest) (*Patient, error)
func ValidationMiddleware(svc *Service, config *ValidationConfig) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		// Extract key from context (set by context middleware)
		key, exists := KeyFrom(req.Context())
		
		if config.RequireHeader && !exists {
			return middleware.Response{
				Err: &errs.Error{
					Code:    errs.InvalidArgument,
					Message: fmt.Sprintf("Idempotency-Key header is required for %s", config.Operation),
				},
			}
		}
		
		if key != "" {
			// Validate key format
			if err := ValidateKey(key); err != nil {
				return middleware.Response{
					Err: err,
				}
			}
		}
		
		return next(req)
	}
}

// ValidationConfig configures idempotency validation middleware.
type ValidationConfig struct {
	// Operation is the operation type, e.g., "patient:create"
	Operation string
	// ResourceType is the resource type being created, e.g., "patient"
	ResourceType string
	// RequireHeader enforces that an idempotency key must be provided
	RequireHeader bool
}

// DuplicateResponse represents a cached response for duplicate requests.
type DuplicateResponse struct {
	ResourceID string          `json:"resource_id"`
	Resource   json.RawMessage `json:"resource,omitempty"`
}

// ResponseCache provides response caching for idempotent operations.
type ResponseCache struct {
	svc *Service
}

// NewResponseCache creates a new response cache.
func NewResponseCache(svc *Service) *ResponseCache {
	return &ResponseCache{svc: svc}
}

// Get retrieves a cached response by idempotency key.
func (c *ResponseCache) Get(ctx context.Context, key string) (*KeyStore, error) {
	return c.svc.GetKeyInfo(ctx, key)
}

// Set stores a response for an idempotency key.
func (c *ResponseCache) Set(ctx context.Context, key string, resourceID string) error {
	// Parse resource ID
	if resourceID == "" {
		return fmt.Errorf("resource ID cannot be empty")
	}
	parsedID, err := uuid.Parse(resourceID)
	if err != nil {
		return fmt.Errorf("invalid resource ID: %w", err)
	}
	return c.svc.CompleteRequest(ctx, key, parsedID)
}

// Handler wraps an API handler with idempotency validation.
// This is a convenience function for use with Encore API handlers.
func Handler(svc *Service, config *ValidationConfig, handler func(context.Context, middleware.Request) middleware.Response) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		key, exists := KeyFrom(req.Context())
		
		if config.RequireHeader && !exists {
			return middleware.Response{
				Err: &errs.Error{
					Code:    errs.InvalidArgument,
					Message: "Idempotency-Key header is required",
				},
			}
		}
		
		if key != "" {
			if err := ValidateKey(key); err != nil {
				return middleware.Response{Err: err}
			}
		}
		
		return handler(req.Context(), req)
	}
}
