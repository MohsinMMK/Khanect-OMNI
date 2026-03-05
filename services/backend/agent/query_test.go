package agent

import "testing"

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
