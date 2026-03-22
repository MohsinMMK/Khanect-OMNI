package agent

import (
	"strings"
	"testing"
)

func TestSelectQueryAgentName(t *testing.T) {
	tests := []struct {
		name    string
		context map[string]any
		query   string
		want    string
	}{
		{name: "explicit context agent", context: map[string]any{"agent_name": "triage"}, query: "hello", want: "triage_agent"},
		{name: "booking by keywords", context: nil, query: "book appointment slot", want: "booking_agent"},
		{name: "billing by keywords", context: nil, query: "invoice and payment status", want: "billing_copilot"},
		{name: "default orchestrator", context: nil, query: "hello", want: "agno_agent"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := selectQueryAgentName(tt.context, tt.query); got != tt.want {
				t.Fatalf("selectQueryAgentName() = %q, want %q", got, tt.want)
			}
		})
	}
}

func TestBuildDeterministicQueryResponse(t *testing.T) {
	response := buildDeterministicQueryResponse("triage_agent", AgentQueryRequest{
		Query:     "I have chest pain",
		SessionID: "session-123",
	})

	if response.SessionID != "session-123" {
		t.Fatalf("SessionID = %q, want session-123", response.SessionID)
	}
	if response.AgentName != "triage_agent" {
		t.Fatalf("AgentName = %q, want triage_agent", response.AgentName)
	}
	if response.Provider == "" || response.Model == "" {
		t.Fatal("expected provider/model metadata")
	}
	if !response.SafetyChecksPassed {
		t.Fatal("expected safety checks to pass")
	}
}

// TestQueryAgentABDMReady verifies that when the ABDM context indicates a linked
// patient with active consent and completed sync, the Clinical Agent response
// signals that records are available.
func TestQueryAgentABDMReady(t *testing.T) {
	req := AgentQueryRequest{
		Query:     "Show me the patient's ABDM health records",
		SessionID: "session-abdm-ready",
		Context: map[string]any{
			"agent_name":    "clinical_copilot",
			"abdm_status":   "ready",
			"consent_state": "GRANTED",
		},
	}

	response := buildDeterministicQueryResponse("clinical_copilot", req)

	if response.AgentName != "clinical_copilot" {
		t.Fatalf("AgentName = %q, want clinical_copilot", response.AgentName)
	}

	content := strings.ToLower(response.Content)
	if strings.Contains(content, "pending") || strings.Contains(content, "in progress") {
		t.Fatalf("expected ready-state content, got pending indicator: %q", response.Content)
	}
	if !strings.Contains(content, "abdm") {
		t.Fatalf("expected ABDM context in response content, got: %q", response.Content)
	}
}

// TestQueryAgentABDMPendingSummary verifies that when ABDM records are still
// syncing the Clinical Agent returns a structured pending summary that includes
// the current ABDM status, consent state, and next-update context.
func TestQueryAgentABDMPendingSummary(t *testing.T) {
	req := AgentQueryRequest{
		Query:     "Show me the patient's ABDM health records",
		SessionID: "session-abdm-pending",
		Context: map[string]any{
			"agent_name":    "clinical_copilot",
			"abdm_status":   "records_syncing",
			"consent_state": "GRANTED",
		},
	}

	response := buildABDMQueryResponse("clinical_copilot", req)

	if response.AgentName != "clinical_copilot" {
		t.Fatalf("AgentName = %q, want clinical_copilot", response.AgentName)
	}
	if response.SessionID != "session-abdm-pending" {
		t.Fatalf("SessionID = %q, want session-abdm-pending", response.SessionID)
	}

	content := strings.ToLower(response.Content)

	// Must contain current ABDM status.
	if !strings.Contains(content, "records_syncing") && !strings.Contains(content, "syncing") {
		t.Errorf("pending summary must include current ABDM status, got: %q", response.Content)
	}

	// Must contain consent state.
	if !strings.Contains(content, "granted") {
		t.Errorf("pending summary must include consent state, got: %q", response.Content)
	}

	// Must indicate that records are not yet available.
	if !strings.Contains(content, "pending") && !strings.Contains(content, "in progress") && !strings.Contains(content, "not yet") {
		t.Errorf("pending summary must indicate in-progress state, got: %q", response.Content)
	}

	// Must include next-update context.
	if !strings.Contains(content, "check back") && !strings.Contains(content, "update") && !strings.Contains(content, "retry") {
		t.Errorf("pending summary must include next-update guidance, got: %q", response.Content)
	}
}

// TestQueryAgentABDMNoConsent verifies that when consent has not been granted
// the Clinical Agent explains the state clearly rather than attempting retrieval.
func TestQueryAgentABDMNoConsent(t *testing.T) {
	req := AgentQueryRequest{
		Query:     "Show me the patient's ABDM health records",
		SessionID: "session-abdm-no-consent",
		Context: map[string]any{
			"agent_name":    "clinical_copilot",
			"abdm_status":   "consent_pending",
			"consent_state": "REQUESTED",
		},
	}

	response := buildABDMQueryResponse("clinical_copilot", req)

	content := strings.ToLower(response.Content)

	// Must reference consent state.
	if !strings.Contains(content, "consent") {
		t.Errorf("response must reference consent state when consent is pending, got: %q", response.Content)
	}
	// Must not claim records are available.
	if strings.Contains(content, "records are available") || strings.Contains(content, "ready") {
		t.Errorf("response must not claim records are available when consent is pending, got: %q", response.Content)
	}
}

// TestQueryAgentABDMUnlinked verifies that when a patient has no ABHA linkage
// the Clinical Agent response explains the linkage requirement.
func TestQueryAgentABDMUnlinked(t *testing.T) {
	req := AgentQueryRequest{
		Query:     "Show me the patient's ABDM health records",
		SessionID: "session-abdm-unlinked",
		Context: map[string]any{
			"agent_name":  "clinical_copilot",
			"abdm_status": "unlinked",
		},
	}

	response := buildABDMQueryResponse("clinical_copilot", req)

	content := strings.ToLower(response.Content)

	// Must mention linking or ABHA.
	if !strings.Contains(content, "link") && !strings.Contains(content, "abha") {
		t.Errorf("unlinked response must mention ABHA linkage requirement, got: %q", response.Content)
	}
}
