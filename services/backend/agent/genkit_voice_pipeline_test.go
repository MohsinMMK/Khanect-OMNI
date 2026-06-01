package agent

import (
	"context"
	"errors"
	"strings"
	"testing"

	"github.com/google/uuid"
)

type failingVoiceRuntime struct {
	err error
}

func (r *failingVoiceRuntime) Generate(context.Context, *Identity, string, AgentQueryRequest) (*AgentQueryResponse, error) {
	return nil, r.err
}

func (r *failingVoiceRuntime) Stream(context.Context, *Identity, string, AgentQueryRequest, func(StreamChunk) error) (*AgentQueryResponse, error) {
	return nil, r.err
}

func TestVoiceFlowPipelineGenerationErrorReturnsSafeFallback(t *testing.T) {
	pipeline := NewVoiceFlowPipeline(&failingVoiceRuntime{
		err: errors.New("internal provider failure: secret-key-123 patient diagnosis leaked"),
	}, nil, nil)
	state := &VoicePipelineState{
		SessionID: uuid.New(),
		TenantID:  uuid.New(),
		UserID:    "patient-123",
		Language:  "en-IN",
	}

	response, err := pipeline.Process(context.Background(), state, "hello")
	if err != nil {
		t.Fatalf("Process() error = %v", err)
	}
	if response == "" {
		t.Fatal("expected fallback response")
	}

	lower := strings.ToLower(response)
	for _, forbidden := range []string{"secret-key", "provider failure", "diagnosis leaked", "internal"} {
		if strings.Contains(lower, forbidden) {
			t.Fatalf("fallback response leaked %q: %q", forbidden, response)
		}
	}
	if got := len(state.Turns); got != 1 {
		t.Fatalf("turn count = %d, want only user turn when generation fallback is used", got)
	}
}
