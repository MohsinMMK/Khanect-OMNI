package agent

import (
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
)

// ABDMQueryContext holds the ABDM state extracted from a Clinical Agent query
// context payload. All fields are optional; missing fields indicate unknown state.
type ABDMQueryContext struct {
	// ABDMStatus is the canonical ABDM patient status: unlinked, linking,
	// consent_pending, records_syncing, ready, or error.
	ABDMStatus string
	// ConsentState is the ABDM consent artifact status: REQUESTED, GRANTED,
	// DENIED, REVOKED, or EXPIRED.
	ConsentState string
}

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
	// When the Clinical Agent receives a query with an explicit abdm_status, delegate
	// to the ABDM-aware path so the response honestly reflects the retrieval state
	// rather than returning a generic compatibility message.
	if agentName == "clinical_copilot" {
		if abdmCtx := extractABDMContext(req.Context); abdmCtx.ABDMStatus != "" {
			return buildABDMQueryResponse(agentName, req)
		}
	}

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

// buildABDMQueryResponse builds a Clinical Agent response that honestly
// represents the current ABDM retrieval state. When records are ready it
// acknowledges availability; when retrieval is still in progress it returns a
// structured pending summary containing the current ABDM status, consent state,
// and next-update guidance. This function never fabricates record content.
func buildABDMQueryResponse(agentName string, req AgentQueryRequest) *AgentQueryResponse {
	sessionID := req.SessionID
	if strings.TrimSpace(sessionID) == "" {
		sessionID = uuid.NewString()
	}

	abdmCtx := extractABDMContext(req.Context)
	content := buildABDMContent(abdmCtx)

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

// extractABDMContext pulls ABDM state fields from a generic context map.
func extractABDMContext(ctx map[string]any) ABDMQueryContext {
	if ctx == nil {
		return ABDMQueryContext{}
	}
	result := ABDMQueryContext{}
	if v, ok := ctx["abdm_status"].(string); ok {
		result.ABDMStatus = strings.TrimSpace(v)
	}
	if v, ok := ctx["consent_state"].(string); ok {
		result.ConsentState = strings.TrimSpace(v)
	}
	return result
}

// buildABDMContent returns a structured response string based on the ABDM
// retrieval state. Each branch provides: current status, consent state context,
// and next-update guidance where relevant.
func buildABDMContent(ctx ABDMQueryContext) string {
	status := strings.ToLower(ctx.ABDMStatus)
	consent := strings.ToUpper(ctx.ConsentState)

	switch status {
	case "ready":
		return fmt.Sprintf(
			"ABDM health records are available for this patient. "+
				"Consent state: %s. "+
				"You can use the get_abdm_health_records tool to retrieve the ABDM-backed clinical records.",
			consentStateLabel(consent),
		)

	case "records_syncing":
		return fmt.Sprintf(
			"ABDM health record retrieval is in progress (current status: records_syncing). "+
				"Consent state: %s. "+
				"Records are not yet available — the sync job is still running. "+
				"Check back in a few minutes or use get_abdm_record_status to get an update on progress.",
			consentStateLabel(consent),
		)

	case "consent_pending":
		return fmt.Sprintf(
			"ABDM records cannot be retrieved yet because consent has not been granted "+
				"(consent state: %s). "+
				"The patient must approve the consent request before record retrieval can begin. "+
				"Ask the patient to review and approve the ABDM consent request.",
			consentStateLabel(consent),
		)

	case "linking", "pending":
		return "ABDM records cannot be retrieved yet because the patient's ABHA account is still being linked. " +
			"Wait for the linking process to complete before requesting records."

	case "unlinked":
		return "This patient does not have an ABHA account linked. " +
			"ABDM health records require a valid ABHA link before consent and retrieval can begin. " +
			"Use the patient ABHA linking workflow to initiate the link."

	case "error":
		return fmt.Sprintf(
			"ABDM health record retrieval encountered an error (status: error, consent state: %s). "+
				"Review the ABDM status in the patient record for details and retry or escalate as needed.",
			consentStateLabel(consent),
		)

	default:
		// No abdm_status in context — return the standard clinical compat message.
		return "Clinical compatibility mode is active. " +
			"ABDM health records are available when the patient is linked and consent is active. " +
			"Provide abdm_status and consent_state in the query context to receive a specific ABDM summary."
	}
}

// consentStateLabel returns a human-readable label for a consent status string.
func consentStateLabel(state string) string {
	switch state {
	case "GRANTED":
		return "granted"
	case "REQUESTED":
		return "pending patient approval"
	case "DENIED":
		return "denied by patient"
	case "REVOKED":
		return "revoked"
	case "EXPIRED":
		return "expired"
	default:
		if state == "" {
			return "unknown"
		}
		return strings.ToLower(state)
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
