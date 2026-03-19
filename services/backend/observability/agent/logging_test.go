package agent

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"strings"
	"testing"
)

func TestNewLogger(t *testing.T) {
	var buf bytes.Buffer
	logger := NewLogger(&buf)

	logger.Info("test message")

	output := buf.String()
	if !strings.Contains(output, "test message") {
		t.Errorf("Expected output to contain 'test message', got: %s", output)
	}
	if !strings.Contains(output, "severity") {
		t.Errorf("Expected output to contain 'severity' field, got: %s", output)
	}
}

func TestWithFields(t *testing.T) {
	var buf bytes.Buffer
	logger := NewLogger(&buf)

	fields := LogFields{
		CorrelationID: "corr-123",
		SessionID:     "sess-456",
		TenantID:      "tenant-789",
		UserID:        "user-abc",
		Operation:     "test_op",
	}

	logger.WithFields(fields).Info("test")

	output := buf.String()
	var result map[string]interface{}
	if err := json.Unmarshal([]byte(output), &result); err != nil {
		t.Fatalf("Failed to parse JSON: %v", err)
	}

	if result["operation"] != "test_op" {
		t.Errorf("Expected operation='test_op', got %v", result["operation"])
	}
}

func TestHashID(t *testing.T) {
	tests := []struct {
		input    string
		expected string
	}{
		{"", ""},
		{"abc", "hash:abc"},
		{"1234567890", "hash:12345678"},
		{"short", "hash:short"},
	}

	for _, tt := range tests {
		result := HashID(tt.input)
		if result != tt.expected {
			t.Errorf("HashID(%q) = %q, want %q", tt.input, result, tt.expected)
		}
	}
}

func TestCorrelationIDContext(t *testing.T) {
	ctx := context.Background()

	// Test setting and getting
	ctx = WithCorrelationID(ctx, "test-correlation-id")
	got := GetCorrelationID(ctx)

	if got != "test-correlation-id" {
		t.Errorf("Expected correlation ID 'test-correlation-id', got %q", got)
	}
}

func TestGetCorrelationIDGeneratesNew(t *testing.T) {
	ctx := context.Background()

	id1 := GetCorrelationID(ctx)
	id2 := GetCorrelationID(ctx)

	if id1 == "" {
		t.Error("Expected generated correlation ID to not be empty")
	}
	if id1 == id2 {
		t.Error("Expected different correlation IDs for different calls")
	}
}

func TestErrorLogging(t *testing.T) {
	var buf bytes.Buffer
	logger := NewLogger(&buf)

	testErr := errors.New("test error")
	logger.Error("something failed", testErr)

	output := buf.String()
	if !strings.Contains(output, "something failed") {
		t.Errorf("Expected message in output, got: %s", output)
	}
	if !strings.Contains(output, "test error") {
		t.Errorf("Expected error in output, got: %s", output)
	}
}
