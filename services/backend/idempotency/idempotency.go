// Package idempotency provides idempotency key management for API operations.
// Keys are stored in PostgreSQL with 24-hour expiration and include tenant/user
// association for proper multi-tenant isolation.
package idempotency

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

// Service provides idempotency key operations.
//
//encore:service
type Service struct {
	db *sqldb.Database
}

var dbIdempotency = sqldb.NewDatabase("idempotency", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the idempotency service.
func initService() (*Service, error) {
	return &Service{
		db: dbIdempotency,
	}, nil
}

// KeyStore stores idempotency key metadata.
type KeyStore struct {
	Key          string    `json:"key"`
	TenantID     uuid.UUID `json:"tenant_id"`
	UserID       uuid.UUID `json:"user_id"`
	Operation    string    `json:"operation"`              // e.g., "patient:create", "inventory:create"
	ResourceType string    `json:"resource_type"`          // e.g., "patient", "inventory_item"
	ResourceID   uuid.UUID `json:"resource_id"`            // ID of created resource
	Status       string    `json:"status"`                 // "pending", "completed", "failed"
	RequestHash  *string   `json:"request_hash,omitempty"` // Hash of request body for verification
	CreatedAt    time.Time `json:"created_at"`
	ExpiresAt    time.Time `json:"expires_at"`
}

// GenerateKey creates a new unique idempotency key.
// Returns a UUID v4 string that is guaranteed to be unique.
func GenerateKey() string {
	return uuid.New().String()
}

// GenerateScopedKey creates a scoped idempotency key with operation and tenant context.
// Format: "op:{operation}:tenant:{tenantID}:user:{userID}:{uuid}"
// This helps with debugging and tracking while maintaining uniqueness.
func GenerateScopedKey(operation string, tenantID, userID uuid.UUID) string {
	return fmt.Sprintf("op:%s:tenant:%s:user:%s:%s",
		operation, tenantID.String(), userID.String(), uuid.New().String())
}

// StoreRequest stores an idempotency key for a pending request.
// Returns error if the key already exists with different parameters.
func (s *Service) StoreRequest(ctx context.Context, key string, tenantID, userID uuid.UUID,
	operation, resourceType string, requestHash *string) (*KeyStore, error) {

	// Check if key already exists
	existing, err := s.GetKeyInfo(ctx, key)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("failed to check existing key: %w", err)
	}

	if existing != nil {
		// Key exists - verify it matches the same request
		if existing.TenantID != tenantID {
			return nil, &errs.Error{
				Code:    errs.PermissionDenied,
				Message: "idempotency key belongs to different tenant",
			}
		}
		if requestHash != nil && existing.RequestHash != nil &&
			*existing.RequestHash != *requestHash {
			return nil, &errs.Error{
				Code:    errs.InvalidArgument,
				Message: "idempotency key already used with different request parameters",
			}
		}
		// Return existing key info (duplicate request)
		return existing, nil
	}

	// Store new key
	ks := &KeyStore{
		Key:          key,
		TenantID:     tenantID,
		UserID:       userID,
		Operation:    operation,
		ResourceType: resourceType,
		Status:       "pending",
		RequestHash:  requestHash,
		CreatedAt:    time.Now(),
		ExpiresAt:    time.Now().Add(24 * time.Hour), // 24-hour expiration
	}

	query := `
		INSERT INTO idempotency_keys (
			key, tenant_id, user_id, operation, resource_type, status,
			request_hash, created_at, expires_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
	`

	_, err = s.db.Exec(ctx, query,
		ks.Key, ks.TenantID, ks.UserID, ks.Operation, ks.ResourceType,
		ks.Status, ks.RequestHash, ks.CreatedAt, ks.ExpiresAt)
	if err != nil {
		return nil, fmt.Errorf("failed to store idempotency key: %w", err)
	}

	return ks, nil
}

// CompleteRequest marks an idempotency key as completed with the resource ID.
func (s *Service) CompleteRequest(ctx context.Context, key string, resourceID uuid.UUID) error {
	query := `
		UPDATE idempotency_keys 
		SET status = 'completed', resource_id = $1 
		WHERE key = $2
	`
	_, err := s.db.Exec(ctx, query, resourceID, key)
	if err != nil {
		return fmt.Errorf("failed to complete idempotency request: %w", err)
	}
	return nil
}

// MarkFailed marks an idempotency key as failed.
func (s *Service) MarkFailed(ctx context.Context, key string) error {
	query := `UPDATE idempotency_keys SET status = 'failed' WHERE key = $1`
	_, err := s.db.Exec(ctx, query, key)
	if err != nil {
		return fmt.Errorf("failed to mark idempotency request as failed: %w", err)
	}
	return nil
}

// GetKeyInfo retrieves idempotency key information.
func (s *Service) GetKeyInfo(ctx context.Context, key string) (*KeyStore, error) {
	query := `
		SELECT key, tenant_id, user_id, operation, resource_type, resource_id,
		       status, request_hash, created_at, expires_at
		FROM idempotency_keys
		WHERE key = $1 AND expires_at > NOW()
	`

	var ks KeyStore
	var resourceID uuid.NullUUID

	err := s.db.QueryRow(ctx, query, key).Scan(
		&ks.Key, &ks.TenantID, &ks.UserID, &ks.Operation, &ks.ResourceType,
		&resourceID, &ks.Status, &ks.RequestHash, &ks.CreatedAt, &ks.ExpiresAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, sql.ErrNoRows
		}
		return nil, fmt.Errorf("failed to get key info: %w", err)
	}

	if resourceID.Valid {
		ks.ResourceID = resourceID.UUID
	}

	return &ks, nil
}

// IsKeyValid checks if an idempotency key is valid and not expired.
func (s *Service) IsKeyValid(ctx context.Context, key string) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM idempotency_keys WHERE key = $1 AND expires_at > NOW())`
	var exists bool
	err := s.db.QueryRow(ctx, query, key).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("failed to check key validity: %w", err)
	}
	return exists, nil
}

// CleanupExpired removes expired idempotency keys.
// Called periodically to prevent table bloat.
//
//encore:api method=POST path=/idempotency/cleanup private
func (s *Service) CleanupExpired(ctx context.Context) (*CleanupResult, error) {
	query := `DELETE FROM idempotency_keys WHERE expires_at <= NOW()`
	_, err := s.db.Exec(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to cleanup expired keys: %w", err)
	}

	// Note: RowsAffected is not reliably supported by all PostgreSQL drivers
	// in all contexts, so we make this best-effort
	return &CleanupResult{
		Message: "Expired idempotency keys cleaned up successfully",
	}, nil
}

// CleanupResult represents the result of a cleanup operation.
type CleanupResult struct {
	Message string `json:"message"`
}

// ValidateKey validates an idempotency key format.
func ValidateKey(key string) error {
	if key == "" {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "idempotency key cannot be empty",
		}
	}
	if len(key) > 200 {
		return &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "idempotency key too long (max 200 characters)",
		}
	}
	// Check if key is a valid UUID or scoped key format
	if _, err := uuid.Parse(key); err != nil {
		// Check scoped key format: op:{operation}:tenant:{tenantID}:user:{userID}:{uuid}
		if len(key) < 50 || key[:3] != "op:" {
			return &errs.Error{
				Code:    errs.InvalidArgument,
				Message: "invalid idempotency key format",
			}
		}
	}
	return nil
}
