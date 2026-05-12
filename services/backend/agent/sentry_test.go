package agent

import (
	"context"
	"errors"
	"testing"

	"github.com/getsentry/sentry-go"
)

func TestTruncateForSentry(t *testing.T) {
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
		result := truncateForSentry(tt.input)
		if result != tt.expected {
			t.Errorf("truncateForSentry(%q) = %q, want %q", tt.input, result, tt.expected)
		}
	}
}

func TestSanitizeSentryEvent(t *testing.T) {
	event := &sentry.Event{
		Tags: map[string]string{
			"session_id": "session-123-uuid",
			"tenant_id":  "tenant-456-uuid",
			"user_id":    "user-789-uuid",
			"component":  "voice_agent",
		},
		Message: "Test message",
	}

	sanitized := sanitizeSentryEvent(event)

	if sanitized.Tags["session_id"] != "hash:session-" {
		t.Errorf("Expected session_id to be hashed, got %q", sanitized.Tags["session_id"])
	}
	if sanitized.Tags["tenant_id"] != "hash:tenant-4" {
		t.Errorf("Expected tenant_id to be hashed, got %q", sanitized.Tags["tenant_id"])
	}
	if sanitized.Tags["component"] != "voice_agent" {
		t.Errorf("Expected component tag unchanged, got %q", sanitized.Tags["component"])
	}
}

func TestSanitizeSentryEvent_Nil(t *testing.T) {
	result := sanitizeSentryEvent(nil)
	if result != nil {
		t.Error("Expected nil for nil input")
	}
}

func TestRecoverPanic(t *testing.T) {
	// Test that RecoverPanic catches panics and swallows them after capture.
	// The Encore runtime handles panics at the request boundary, so we capture
	// for observability and return normally.
	ctx := context.Background()

	var recovered bool
	func() {
		defer func() {
			if r := recover(); r != nil {
				recovered = true
			}
		}()
		defer RecoverPanic(ctx, "test-session")
		panic("test panic")
	}()

	// RecoverPanic swallows the panic (does not re-panic) so outer recover is nil.
	if recovered {
		t.Error("RecoverPanic should swallow panic, not re-panic")
	}
}

func TestCaptureAgentError_DoesNotPanic(t *testing.T) {
	// Ensure CaptureAgentError doesn't panic without Sentry init
	ctx := context.Background()
	err := errors.New("test error")

	// Should not panic
	CaptureAgentError(ctx, err, "session-123", "tenant-456", "user-789", nil)
}
