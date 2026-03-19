package agent

import (
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
)

func canQueryAgent(agentName string, role CompatRole, flags FeatureFlags) bool {
	agentType := restrictedAgentType(agentName)
	if agentType == "" {
		return true
	}
	return flags.IsAgentEnabled(agentType, role)
}

func restrictedAgentType(agentName string) string {
	switch normalizeAgentName(agentName) {
	case "clinical_copilot":
		return "clinical"
	case "billing_copilot":
		return "billing"
	case "compliance_copilot":
		return "compliance"
	default:
		return ""
	}
}

func selectQueryAgentName(context map[string]any, query string) string {
	if context != nil {
		if rawAgent, ok := context["agent_name"].(string); ok && strings.TrimSpace(rawAgent) != "" {
			return normalizeAgentName(rawAgent)
		}
	}

	lower := strings.ToLower(query)
	switch {
	case strings.Contains(lower, "book") || strings.Contains(lower, "appointment") || strings.Contains(lower, "slot"):
		return "booking_agent"
	case strings.Contains(lower, "invoice") || strings.Contains(lower, "payment") || strings.Contains(lower, "bill"):
		return "billing_copilot"
	case strings.Contains(lower, "symptom") || strings.Contains(lower, "pain") || strings.Contains(lower, "fever") || strings.Contains(lower, "breathing"):
		return "triage_agent"
	case strings.Contains(lower, "clinical") || strings.Contains(lower, "diagnosis") || strings.Contains(lower, "medication"):
		return "clinical_copilot"
	case strings.Contains(lower, "policy") || strings.Contains(lower, "compliance") || strings.Contains(lower, "audit"):
		return "compliance_copilot"
	default:
		return "agno_agent"
	}
}

func normalizeAgentName(agentName string) string {
	normalized := strings.ToLower(strings.TrimSpace(agentName))
	aliases := map[string]string{
		"triage":     "triage_agent",
		"booking":    "booking_agent",
		"billing":    "billing_copilot",
		"clinical":   "clinical_copilot",
		"compliance": "compliance_copilot",
		"agno":       "agno_agent",
	}
	if mapped, ok := aliases[normalized]; ok {
		return mapped
	}
	if normalized == "" {
		return "agno_agent"
	}
	return normalized
}

func buildDeterministicQueryResponse(agentName string, req AgentQueryRequest) *AgentQueryResponse {
	sessionID := req.SessionID
	if strings.TrimSpace(sessionID) == "" {
		sessionID = uuid.NewString()
	}

	content := deterministicQueryContent(agentName, req.Query)
	return &AgentQueryResponse{
		Content:            content,
		SessionID:          sessionID,
		ToolCalls:          []ToolCall{},
		TokensUsed:         0,
		PromptTokens:       0,
		CompletionTokens:   0,
		Model:              "compat-deterministic",
		AgentName:          agentName,
		Provider:           "internal",
		ProviderModel:      "compat-deterministic-v1",
		TraceID:            uuid.NewString(),
		SafetyChecksPassed: true,
		ProcessingTimeMS:   0,
		CreatedAt:          time.Now().UTC(),
	}
}

func deterministicQueryContent(agentName, query string) string {
	switch agentName {
	case "triage_agent":
		engine := NewTriageEngine()
		assessment, err := engine.Assess([]string{query}, "")
		if err != nil {
			return "I can help with triage guidance, but I need symptom details to assess urgency."
		}
		return fmt.Sprintf(
			"Triage summary: urgency=%s, routing=%s. %s",
			assessment.Urgency,
			assessment.RoutingRecommendation,
			assessment.Disclaimer,
		)
	case "booking_agent":
		return "Booking assistant compatibility mode is active. Use the booking endpoints to search slots, create bookings, cancel, or reschedule appointments."
	case "billing_copilot":
		return "Billing compatibility mode is active. I can help summarize invoice and payment questions, but live billing tool execution is not wired yet."
	case "clinical_copilot":
		return "Clinical compatibility mode is active. Deterministic responses are enabled until the Genkit runtime is wired."
	case "compliance_copilot":
		return "Compliance compatibility mode is active. Deterministic responses are enabled until the Genkit runtime is wired."
	default:
		return fmt.Sprintf("Compatibility response: %s", strings.TrimSpace(query))
	}
}
