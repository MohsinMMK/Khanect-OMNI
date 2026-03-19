package agent

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"
)

type fakeQueryRuntime struct {
	generateResp  *AgentQueryResponse
	streamResp    *AgentQueryResponse
	streamChunks  []StreamChunk
	generateCalls int
	streamCalls   int
}

type fakeAuditWriter struct {
	entries []AgentAuditLogEntry
}

func (f *fakeAuditWriter) Write(_ context.Context, entry AgentAuditLogEntry) error {
	f.entries = append(f.entries, entry)
	return nil
}

func (f *fakeQueryRuntime) Generate(context.Context, *Identity, string, AgentQueryRequest) (*AgentQueryResponse, error) {
	f.generateCalls++
	return f.generateResp, nil
}

func (f *fakeQueryRuntime) Stream(_ context.Context, _ *Identity, _ string, _ AgentQueryRequest, emit func(StreamChunk) error) (*AgentQueryResponse, error) {
	f.streamCalls++
	for _, chunk := range f.streamChunks {
		if err := emit(chunk); err != nil {
			return nil, err
		}
	}
	return f.streamResp, nil
}

func TestQueryAgentUsesConfiguredRuntime(t *testing.T) {
	runtime := &fakeQueryRuntime{
		generateResp: &AgentQueryResponse{
			Content:            "live runtime response",
			SessionID:          "sess-123",
			Model:              "googleai/gemini-2.5-flash",
			AgentName:          "booking_agent",
			Provider:           ProviderGoogle,
			ProviderModel:      "googleai/gemini-2.5-flash",
			TraceID:            "trace-123",
			SafetyChecksPassed: true,
			CreatedAt:          time.Now().UTC(),
		},
	}
	service := &Service{queryRuntime: runtime}

	req := httptest.NewRequest(http.MethodPost, "/api/ai/query", strings.NewReader(`{"query":"book an appointment"}`))
	res := httptest.NewRecorder()

	service.QueryAgent(bookingTestContext(uuid.NewString(), uuid.NewString(), "patient"), res, req)

	if res.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", res.Code)
	}
	if !strings.Contains(res.Body.String(), "live runtime response") {
		t.Fatalf("response body = %q, want runtime content", res.Body.String())
	}
	if runtime.generateCalls != 1 {
		t.Fatalf("generateCalls = %d, want 1", runtime.generateCalls)
	}
}

func TestQueryAgentStreamUsesConfiguredRuntime(t *testing.T) {
	runtime := &fakeQueryRuntime{
		streamResp: &AgentQueryResponse{
			Content:            "streamed response",
			SessionID:          "sess-123",
			Model:              "anthropic/claude-3-7-sonnet-20250219",
			AgentName:          "triage_agent",
			Provider:           ProviderAnthropic,
			ProviderModel:      "anthropic/claude-3-7-sonnet-20250219",
			TraceID:            "trace-456",
			SafetyChecksPassed: true,
			CreatedAt:          time.Now().UTC(),
		},
		streamChunks: []StreamChunk{
			{Type: "content", Content: "first"},
			{Type: "content", Content: " second"},
		},
	}
	service := &Service{queryRuntime: runtime}

	req := httptest.NewRequest(http.MethodPost, "/api/ai/query/stream", strings.NewReader(`{"query":"I have chest pain"}`))
	res := httptest.NewRecorder()

	service.QueryAgentStream(bookingTestContext(uuid.NewString(), uuid.NewString(), "patient"), res, req)

	if res.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", res.Code)
	}
	body := res.Body.String()
	if !strings.Contains(body, `"content":"first"`) {
		t.Fatalf("body = %q, want first chunk", body)
	}
	if !strings.Contains(body, "data: [DONE]") {
		t.Fatalf("body = %q, want [DONE] terminator", body)
	}
	if runtime.streamCalls != 1 {
		t.Fatalf("streamCalls = %d, want 1", runtime.streamCalls)
	}
}

func TestQueryAgentBlocksUnauthorizedRestrictedAgent(t *testing.T) {
	runtime := &fakeQueryRuntime{
		generateResp: &AgentQueryResponse{
			Content:            "should not be returned",
			SessionID:          "sess-unauthorized",
			Model:              "compat-deterministic",
			AgentName:          "compliance_copilot",
			Provider:           "internal",
			ProviderModel:      "compat-deterministic-v1",
			TraceID:            "trace-unauthorized",
			SafetyChecksPassed: true,
			CreatedAt:          time.Now().UTC(),
		},
	}
	service := &Service{
		queryRuntime: runtime,
		featureFlags: FeatureFlags{ComplianceEnabled: true},
	}

	req := httptest.NewRequest(http.MethodPost, "/api/ai/query", strings.NewReader(`{"query":"show compliance audit report"}`))
	res := httptest.NewRecorder()

	service.QueryAgent(bookingTestContext(uuid.NewString(), uuid.NewString(), "patient"), res, req)

	if res.Code != http.StatusForbidden {
		t.Fatalf("status = %d, want 403", res.Code)
	}
	if runtime.generateCalls != 0 {
		t.Fatalf("generateCalls = %d, want 0", runtime.generateCalls)
	}
}

func TestQueryAgentBlocksUnauthorizedClinicalAgent(t *testing.T) {
	runtime := &fakeQueryRuntime{
		generateResp: &AgentQueryResponse{
			Content:            "should not be returned",
			SessionID:          "sess-clinical-denied",
			Model:              "compat-deterministic",
			AgentName:          "clinical_copilot",
			Provider:           "internal",
			ProviderModel:      "compat-deterministic-v1",
			TraceID:            "trace-clinical-denied",
			SafetyChecksPassed: true,
			CreatedAt:          time.Now().UTC(),
		},
	}
	service := &Service{
		queryRuntime: runtime,
		featureFlags: FeatureFlags{ClinicalEnabled: true},
	}

	req := httptest.NewRequest(http.MethodPost, "/api/ai/query", strings.NewReader(`{"query":"need clinical summary","context":{"agent_name":"clinical"}}`))
	res := httptest.NewRecorder()

	service.QueryAgent(bookingTestContext(uuid.NewString(), uuid.NewString(), "staff"), res, req)

	if res.Code != http.StatusForbidden {
		t.Fatalf("status = %d, want 403", res.Code)
	}
	if runtime.generateCalls != 0 {
		t.Fatalf("generateCalls = %d, want 0", runtime.generateCalls)
	}
}
func TestQueryAgentAuditsMutatingClinicalToolCalls(t *testing.T) {
	auditWriter := &fakeAuditWriter{}
	runtime := &fakeQueryRuntime{
		generateResp: &AgentQueryResponse{
			Content:            "clinical mutation recorded",
			SessionID:          uuid.NewString(),
			Model:              "compat-deterministic",
			AgentName:          "clinical_copilot",
			Provider:           "internal",
			ProviderModel:      "compat-deterministic-v1",
			TraceID:            "trace-clinical-audit",
			SafetyChecksPassed: true,
			CreatedAt:          time.Now().UTC(),
			ToolCalls: []ToolCall{{
				ToolName: "record_vitals",
				Arguments: map[string]any{
					"patient_id": uuid.NewString(),
					"note":       "contains PHI that must not reach the audit log",
				},
			}},
		},
	}
	flags := FeatureFlags{ClinicalEnabled: true}
	service := &Service{
		queryRuntime: runtime,
		featureFlags: flags,
		toolCatalog:  NewToolCatalog(flags),
		auditWriter:  auditWriter,
	}

	req := httptest.NewRequest(http.MethodPost, "/api/ai/query", strings.NewReader(`{"query":"record the latest vitals","context":{"agent_name":"clinical"}}`))
	res := httptest.NewRecorder()

	service.QueryAgent(bookingTestContext(uuid.NewString(), uuid.NewString(), "provider"), res, req)

	if res.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", res.Code)
	}
	if len(auditWriter.entries) != 1 {
		t.Fatalf("audit entries = %d, want 1", len(auditWriter.entries))
	}

	entry := auditWriter.entries[0]
	if entry.ActionSubtype != "record_vitals" {
		t.Fatalf("action subtype = %q, want record_vitals", entry.ActionSubtype)
	}

	requestPayload := string(entry.RequestPayload)
	if !strings.Contains(requestPayload, "patient_id") {
		t.Fatalf("request payload = %q, want patient_id metadata", requestPayload)
	}
	if strings.Contains(requestPayload, "contains PHI") || strings.Contains(requestPayload, "note") {
		t.Fatalf("request payload = %q, should omit raw PHI arguments", requestPayload)
	}
}
