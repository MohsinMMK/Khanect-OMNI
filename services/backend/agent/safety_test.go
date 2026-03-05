package agent

import (
	"strings"
	"testing"
)

func TestSafetyRedactPII(t *testing.T) {
	text := "Call me at +91 9876543210 or email test@example.com"
	redacted := RedactPII(text)

	if !strings.Contains(redacted, "[PHONE REDACTED]") {
		t.Fatalf("expected phone to be redacted, got %q", redacted)
	}
	if !strings.Contains(redacted, "[EMAIL REDACTED]") {
		t.Fatalf("expected email to be redacted, got %q", redacted)
	}
}

func TestSafetyDetectSensitiveContent(t *testing.T) {
	response := DetectSensitiveContent("my password is +91 9876543210")

	if !response.HasPII {
		t.Fatal("expected pii detection")
	}
	if len(response.SensitiveKeywords) == 0 {
		t.Fatal("expected sensitive keyword detection")
	}
	if response.Redacted == nil {
		t.Fatal("expected redacted payload")
	}
}

func TestSafetySanitizeInputRejectsBlockedContent(t *testing.T) {
	if _, err := SanitizeInput("DROP TABLE patients;"); err == nil {
		t.Fatal("expected blocked content error")
	}
}
