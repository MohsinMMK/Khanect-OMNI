package agent

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"testing"
)

func TestRetellWebhookVerifier(t *testing.T) {
	payload := map[string]any{
		"event_id":   "evt-1",
		"event_type": "book_appointment",
	}
	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("json.Marshal() error = %v", err)
	}

	digest := hmac.New(sha256.New, []byte("retell-secret"))
	digest.Write(body)
	signature := fmt.Sprintf("sha256=%x", digest.Sum(nil))

	verifier := RetellWebhookVerifier{Secret: "retell-secret"}
	if !verifier.Verify(body, signature) {
		t.Fatal("expected valid signature")
	}
	if verifier.Verify(body, "sha256=invalid") {
		t.Fatal("expected invalid signature to fail")
	}
}

func TestRetellEventDeduplicator(t *testing.T) {
	deduplicator := NewRetellEventDeduplicator()

	if deduplicator.SeenOrMark("evt-1") {
		t.Fatal("first event should not be duplicate")
	}
	if !deduplicator.SeenOrMark("evt-1") {
		t.Fatal("second event should be duplicate")
	}
}

func TestMapRetellEventToBookingAction(t *testing.T) {
	mapped := MapRetellEventToBookingAction(map[string]any{
		"event_id": "evt-2",
		"intent":   "book",
		"data": map[string]any{
			"patient_id": "patient-123",
			"department": "cardiology",
			"date":       "2026-03-20",
		},
	})

	if mapped.Action != "book" {
		t.Fatalf("Action = %q, want book", mapped.Action)
	}
	if mapped.Department != "cardiology" {
		t.Fatalf("Department = %q, want cardiology", mapped.Department)
	}
}
