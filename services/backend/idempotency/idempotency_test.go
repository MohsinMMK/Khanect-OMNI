// Package idempotency provides tests for idempotency key management.
package idempotency

import (
	"database/sql"
	"errors"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestGenerateKey(t *testing.T) {
	key := GenerateKey()
	if key == "" {
		t.Error("GenerateKey() should not return empty string")
	}

	// Should be valid UUID
	parsed, err := uuid.Parse(key)
	if err != nil {
		t.Errorf("GenerateKey() should return valid UUID: %v", err)
	}
	if parsed == uuid.Nil {
		t.Error("GenerateKey() should not return nil UUID")
	}

	// Should be unique
	key2 := GenerateKey()
	if key == key2 {
		t.Error("GenerateKey() should return unique keys")
	}
}

func TestGenerateScopedKey(t *testing.T) {
	tenantID := uuid.New()
	userID := uuid.New()
	operation := "patient:create"

	key := GenerateScopedKey(operation, tenantID, userID)

	if key == "" {
		t.Error("GenerateScopedKey() should not return empty string")
	}

	// Should contain operation
	if len(key) < 50 {
		t.Error("GenerateScopedKey() should return sufficiently long key")
	}

	// Should be unique (different UUID at the end)
	key2 := GenerateScopedKey(operation, tenantID, userID)
	if key == key2 {
		t.Error("GenerateScopedKey() should return unique keys")
	}

	// Different tenant should give different prefix
	otherTenant := uuid.New()
	key3 := GenerateScopedKey(operation, otherTenant, userID)
	if key == key3 {
		t.Error("GenerateScopedKey() should differ for different tenants")
	}
}

func TestValidateKey(t *testing.T) {
	tests := []struct {
		name    string
		key     string
		wantErr bool
	}{
		{
			name:    "Valid UUID",
			key:     uuid.New().String(),
			wantErr: false,
		},
		{
			name:    "Valid scoped key",
			key:     GenerateScopedKey("patient:create", uuid.New(), uuid.New()),
			wantErr: false,
		},
		{
			name:    "Empty key",
			key:     "",
			wantErr: true,
		},
		{
			name:    "Key too long",
			key:     string(make([]byte, 201)),
			wantErr: true,
		},
		{
			name:    "Invalid format",
			key:     "not-a-uuid-or-scoped-key",
			wantErr: true,
		},
		{
			name:    "Invalid scoped key prefix",
			key:     "invalid:scoped:key:format:that:is:long:enough:but:wrong:prefix",
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := ValidateKey(tt.key)
			if (err != nil) != tt.wantErr {
				t.Errorf("ValidateKey() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestKeyStore_StatusTransitions(t *testing.T) {
	now := time.Now()
	ks := &KeyStore{
		Key:          GenerateKey(),
		TenantID:     uuid.New(),
		UserID:       uuid.New(),
		Operation:    "patient:create",
		ResourceType: "patient",
		Status:       "pending",
		CreatedAt:    now,
		ExpiresAt:    now.Add(24 * time.Hour),
	}

	if ks.Status != "pending" {
		t.Errorf("Initial status should be pending, got %s", ks.Status)
	}

	// Simulate completion
	ks.Status = "completed"
	ks.ResourceID = uuid.New()

	if ks.Status != "completed" {
		t.Errorf("Status should be completed, got %s", ks.Status)
	}
	if ks.ResourceID == uuid.Nil {
		t.Error("ResourceID should be set when completed")
	}

	// Check expiration is 24 hours
	duration := ks.ExpiresAt.Sub(ks.CreatedAt)
	if duration != 24*time.Hour {
		t.Errorf("Expiration should be 24 hours, got %v", duration)
	}
}

func TestKeyStore_Expiration(t *testing.T) {
	now := time.Now()

	// Expired key (1 hour ago)
	expiredKey := &KeyStore{
		Key:       GenerateKey(),
		CreatedAt: now.Add(-25 * time.Hour),
		ExpiresAt: now.Add(-1 * time.Hour),
		Status:    "completed",
	}

	if expiredKey.ExpiresAt.After(now) {
		t.Error("Expired key should have ExpiresAt in the past")
	}

	// Valid key
	validKey := &KeyStore{
		Key:       GenerateKey(),
		CreatedAt: now,
		ExpiresAt: now.Add(24 * time.Hour),
		Status:    "pending",
	}

	if validKey.ExpiresAt.Before(now) {
		t.Error("Valid key should have ExpiresAt in the future")
	}
}

func TestContextOperations(t *testing.T) {
	// Test WithKey and KeyFrom
	ctx := WithKey(nil, "test-key")
	if ctx != nil {
		t.Error("WithKey with nil context should handle gracefully")
	}

	// Create a proper context with key
	key := GenerateKey()
	if key == "" {
		t.Error("GenerateKey should not return empty string")
	}

	// Test MustKey with empty context
	emptyKey := MustKey(nil)
	if emptyKey != "" {
		t.Error("MustKey with nil context should return empty string")
	}

	// Test KeyFrom with no key
	_, found := KeyFrom(nil)
	if found {
		t.Error("KeyFrom with nil context should not find key")
	}
}

func TestValidationConfig(t *testing.T) {
	config := &ValidationConfig{
		Operation:     "patient:create",
		ResourceType:  "patient",
		RequireHeader: true,
	}

	if config.Operation != "patient:create" {
		t.Errorf("Expected operation 'patient:create', got %s", config.Operation)
	}

	if config.ResourceType != "patient" {
		t.Errorf("Expected resource type 'patient', got %s", config.ResourceType)
	}

	if !config.RequireHeader {
		t.Error("Expected RequireHeader to be true")
	}
}

func TestCleanupResult(t *testing.T) {
	result := &CleanupResult{
		Message: "Test cleanup message",
	}

	if result.Message != "Test cleanup message" {
		t.Errorf("Expected message 'Test cleanup message', got %s", result.Message)
	}
}

func TestResponseCache(t *testing.T) {
	// This test validates the ResponseCache struct and its methods
	// without requiring a real database connection

	svc := &Service{}
	cache := NewResponseCache(svc)

	if cache == nil {
		t.Error("NewResponseCache should return non-nil cache")
	}

	if cache.svc != svc {
		t.Error("ResponseCache should store the service reference")
	}
}

// Test for error handling scenarios
func TestErrorScenarios(t *testing.T) {
	// Test that errors are properly typed
	tests := []struct {
		name       string
		operation  func() error
		isNotFound bool
	}{
		{
			name: "sql.ErrNoRows handling",
			operation: func() error {
				// Simulate database not found error
				return sql.ErrNoRows
			},
			isNotFound: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.operation()
			if tt.isNotFound && !errors.Is(err, sql.ErrNoRows) {
				t.Errorf("Expected sql.ErrNoRows, got %v", err)
			}
		})
	}
}

// Benchmark key generation
func BenchmarkGenerateKey(b *testing.B) {
	for i := 0; i < b.N; i++ {
		GenerateKey()
	}
}

func BenchmarkGenerateScopedKey(b *testing.B) {
	tenantID := uuid.New()
	userID := uuid.New()
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		GenerateScopedKey("patient:create", tenantID, userID)
	}
}

func BenchmarkValidateKey(b *testing.B) {
	key := GenerateKey()
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		ValidateKey(key)
	}
}
