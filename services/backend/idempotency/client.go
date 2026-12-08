// Package idempotency provides a client for services to interact with idempotency keys.
package idempotency

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

// Client provides high-level idempotency operations for service use.
type Client struct {
	svc *Service
}

// NewClient creates a new idempotency client.
func NewClient(svc *Service) *Client {
	return &Client{svc: svc}
}

// ProcessRequest handles the full idempotency lifecycle for a request.
// It checks for existing keys, validates the request, and tracks the operation.
//
// Usage:
//
//	func (s *Service) CreateResource(ctx context.Context, req *CreateRequest) (*Resource, error) {
//	    key := idempotency.KeyFromRequest(ctx)
//	    result, err := s.idempotencyClient.ProcessRequest(ctx, key, tenantID, userID,
//	        "resource:create", "resource", func() (interface{}, error) {
//	            return s.createResourceInternal(ctx, req)
//	        })
//	    if err != nil {
//	        return nil, err
//	    }
//	    return result.(*Resource), nil
//	}
func (c *Client) ProcessRequest(
	ctx context.Context,
	key string,
	tenantID, userID uuid.UUID,
	operation, resourceType string,
	processor func() (any, error),
) (any, error) {
	// If no key provided, just process without idempotency
	if key == "" {
		return processor()
	}

	// Validate key format
	if err := ValidateKey(key); err != nil {
		return nil, err
	}

	// Check for existing completed request
	existing, err := c.svc.GetKeyInfo(ctx, key)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("failed to check idempotency key: %w", err)
	}

	if existing != nil {
		// Validate tenant matches
		if existing.TenantID != tenantID {
			return nil, &errs.Error{
				Code:    errs.PermissionDenied,
				Message: "idempotency key belongs to different tenant",
			}
		}

		// Return cached result for completed requests
		if existing.Status == "completed" {
			return &CachedResult{
				ResourceID:   existing.ResourceID,
				ResourceType: existing.ResourceType,
				IsCached:     true,
			}, nil
		}

		// If pending, this is a concurrent request - return conflict
		if existing.Status == "pending" {
			return nil, &errs.Error{
				Code:    errs.AlreadyExists,
				Message: "request with this idempotency key is already in progress",
			}
		}

		// If failed, allow retry - delete the old record
		if existing.Status == "failed" {
			// Continue to create new record
		}
	}

	// Store the request
	_, err = c.svc.StoreRequest(ctx, key, tenantID, userID, operation, resourceType, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to store idempotency key: %w", err)
	}

	// Process the request
	result, err := processor()
	if err != nil {
		// Mark as failed
		_ = c.svc.MarkFailed(ctx, key)
		return nil, err
	}

	// Extract resource ID from result
	var resourceID uuid.UUID
	if r, ok := result.(ResourceIdentifiable); ok {
		resourceID = r.GetResourceID()
	}

	// Mark as completed
	if resourceID != uuid.Nil {
		if err := c.svc.CompleteRequest(ctx, key, resourceID); err != nil {
			// Log but don't fail - the resource was created
			_ = err
		}
	}

	return &CachedResult{
		Resource:     result,
		ResourceID:   resourceID,
		ResourceType: resourceType,
		IsCached:     false,
	}, nil
}

// ResourceIdentifiable is an interface for resources that can provide their ID.
type ResourceIdentifiable interface {
	GetResourceID() uuid.UUID
}

// CachedResult represents the result of an idempotent operation.
type CachedResult struct {
	Resource     any       `json:"resource,omitempty"`
	ResourceID   uuid.UUID `json:"resource_id,omitempty"`
	ResourceType string    `json:"resource_type"`
	IsCached     bool      `json:"is_cached"`
}

// KeyFromRequest extracts the idempotency key from the request context.
// Returns empty string if no key is present.
func KeyFromRequest(ctx context.Context) string {
	key, _ := KeyFrom(ctx)
	return key
}

// GenerateKeyForRequest generates a new idempotency key for a request.
// Use this when the client doesn't provide a key but you want to track the operation.
func GenerateKeyForRequest(operation string, tenantID, userID uuid.UUID) string {
	return GenerateScopedKey(operation, tenantID, userID)
}

// IsDuplicateRequest checks if a request with the given key already completed.
func (c *Client) IsDuplicateRequest(ctx context.Context, key string, tenantID uuid.UUID) (*CachedResult, error) {
	if key == "" {
		return nil, nil
	}

	existing, err := c.svc.GetKeyInfo(ctx, key)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}

	if existing.TenantID != tenantID {
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "idempotency key belongs to different tenant",
		}
	}

	if existing.Status == "completed" {
		return &CachedResult{
			ResourceID:   existing.ResourceID,
			ResourceType: existing.ResourceType,
			IsCached:     true,
		}, nil
	}

	return nil, nil
}

// MarkRequestCompleted marks an idempotency key as completed with the resource ID.
func (c *Client) MarkRequestCompleted(ctx context.Context, key string, resourceID uuid.UUID) error {
	if key == "" {
		return nil
	}
	return c.svc.CompleteRequest(ctx, key, resourceID)
}

// MarkRequestFailed marks an idempotency key as failed.
func (c *Client) MarkRequestFailed(ctx context.Context, key string) error {
	if key == "" {
		return nil
	}
	return c.svc.MarkFailed(ctx, key)
}
