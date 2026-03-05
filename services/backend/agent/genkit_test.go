package agent

import (
	"context"
	"testing"
)

func TestNewDefaultQueryRuntimeUsesDeterministicWhenProvidersUnavailable(t *testing.T) {
	t.Setenv("AI_PROVIDER_MODE", "")
	t.Setenv("ANTHROPIC_API_KEY", "")
	t.Setenv("GOOGLE_AI_API_KEY", "")
	t.Setenv("GEMINI_API_KEY", "")
	t.Setenv("GOOGLE_API_KEY", "")

	runtime := NewDefaultQueryRuntime(context.Background())
	if _, ok := runtime.(*DeterministicQueryRuntime); !ok {
		t.Fatalf("runtime type = %T, want *DeterministicQueryRuntime", runtime)
	}
}

func TestResolveRuntimeRouteUsesAgentProviderSplit(t *testing.T) {
	t.Setenv("AI_MODEL_TRIAGE_ANTHROPIC", "anthropic/claude-custom")

	triageRoute := resolveRuntimeRoute("triage_agent", map[string]struct{}{
		ProviderAnthropic: {},
		ProviderGoogle:    {},
	})
	if triageRoute.Provider != ProviderAnthropic {
		t.Fatalf("triageRoute.Provider = %q, want anthropic", triageRoute.Provider)
	}
	if triageRoute.Model != "anthropic/claude-custom" {
		t.Fatalf("triageRoute.Model = %q, want anthropic/claude-custom", triageRoute.Model)
	}

	bookingRoute := resolveRuntimeRoute("booking_agent", map[string]struct{}{
		ProviderAnthropic: {},
		ProviderGoogle:    {},
	})
	if bookingRoute.Provider != ProviderGoogle {
		t.Fatalf("bookingRoute.Provider = %q, want google", bookingRoute.Provider)
	}
}

func TestResolveRuntimeRouteFallsBackToAvailableProvider(t *testing.T) {
	route := resolveRuntimeRoute("triage_agent", map[string]struct{}{
		ProviderGoogle: {},
	})
	if route.Provider != ProviderGoogle {
		t.Fatalf("route.Provider = %q, want google", route.Provider)
	}
	if route.Model == "" {
		t.Fatal("expected fallback model")
	}
}
