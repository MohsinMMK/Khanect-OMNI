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
