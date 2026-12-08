package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"

	genai "github.com/firebase/genkit/go/ai"
	genapi "github.com/firebase/genkit/go/core/api"
	"github.com/firebase/genkit/go/genkit"
	genanthropic "github.com/firebase/genkit/go/plugins/anthropic"
	googlegenai "github.com/firebase/genkit/go/plugins/googlegenai"
	"github.com/google/uuid"
)

const (
	ProviderAnthropic = "anthropic"
	ProviderGoogle    = "google"

	defaultAnthropicModel = "anthropic/claude-3-7-sonnet-20250219"
	defaultGoogleModel    = "googleai/gemini-2.5-flash"
)

type QueryRuntime interface {
	Generate(ctx context.Context, identity *Identity, agentName string, req AgentQueryRequest) (*AgentQueryResponse, error)
	Stream(ctx context.Context, identity *Identity, agentName string, req AgentQueryRequest, emit func(StreamChunk) error) (*AgentQueryResponse, error)
}

type runtimeRoute struct {
	AgentName    string
	Provider     string
	Model        string
	SystemPrompt string
}

type DeterministicQueryRuntime struct{}

type GenkitQueryRuntime struct {
	g                  *genkit.Genkit
	availableProviders map[string]struct{}
}

func NewDefaultQueryRuntime(ctx context.Context) QueryRuntime {
	if strings.EqualFold(strings.TrimSpace(os.Getenv("AI_PROVIDER_MODE")), "mock") {
		return &DeterministicQueryRuntime{}
	}

	plugins := make([]genapi.Plugin, 0, 2)
	availableProviders := make(map[string]struct{}, 2)

	if apiKey := strings.TrimSpace(os.Getenv("ANTHROPIC_API_KEY")); apiKey != "" {
		plugins = append(plugins, &genanthropic.Anthropic{
			APIKey:  apiKey,
			BaseURL: strings.TrimSpace(os.Getenv("ANTHROPIC_BASE_URL")),
		})
		availableProviders[ProviderAnthropic] = struct{}{}
	}

	if apiKey := firstEnvValue("GOOGLE_AI_API_KEY", "GEMINI_API_KEY", "GOOGLE_API_KEY"); apiKey != "" {
		plugins = append(plugins, &googlegenai.GoogleAI{
			APIKey: apiKey,
		})
		availableProviders[ProviderGoogle] = struct{}{}
	}

	if len(plugins) == 0 {
		return &DeterministicQueryRuntime{}
	}

	g, ok := safeInitGenkit(ctx, plugins...)
	if !ok || g == nil {
		return &DeterministicQueryRuntime{}
	}

	return &GenkitQueryRuntime{
		g:                  g,
		availableProviders: availableProviders,
	}
}

func (r *DeterministicQueryRuntime) Generate(_ context.Context, _ *Identity, agentName string, req AgentQueryRequest) (*AgentQueryResponse, error) {
	return buildDeterministicQueryResponse(agentName, req), nil
}

func (r *DeterministicQueryRuntime) Stream(ctx context.Context, identity *Identity, agentName string, req AgentQueryRequest, emit func(StreamChunk) error) (*AgentQueryResponse, error) {
	response, err := r.Generate(ctx, identity, agentName, req)
	if err != nil {
		return nil, err
	}
	if err := emit(StreamChunk{
		Type:    "content",
		Content: response.Content,
	}); err != nil {
		return nil, err
	}
	return response, nil
}

func (r *GenkitQueryRuntime) Generate(ctx context.Context, identity *Identity, agentName string, req AgentQueryRequest) (*AgentQueryResponse, error) {
	startedAt := time.Now().UTC()
	route := resolveRuntimeRoute(agentName, r.availableProviders)

	resp, err := genkit.Generate(ctx, r.g, buildGenerateOptions(route, identity, req)...)
	if err != nil {
		return nil, fmt.Errorf("generate agent response: %w", err)
	}

	return buildRuntimeQueryResponse(startedAt, route, req, resp), nil
}

func (r *GenkitQueryRuntime) Stream(ctx context.Context, identity *Identity, agentName string, req AgentQueryRequest, emit func(StreamChunk) error) (*AgentQueryResponse, error) {
	startedAt := time.Now().UTC()
	route := resolveRuntimeRoute(agentName, r.availableProviders)

	var (
		finalResponse *genai.ModelResponse
		emittedChunk  bool
	)

	for value, err := range genkit.GenerateStream(ctx, r.g, buildGenerateOptions(route, identity, req)...) {
		if err != nil {
			return nil, fmt.Errorf("stream agent response: %w", err)
		}
		if value.Done {
			finalResponse = value.Response
			break
		}
		if value == nil || value.Chunk == nil {
			continue
		}

		chunkText := value.Chunk.Text()
		if strings.TrimSpace(chunkText) == "" {
			continue
		}
		emittedChunk = true
		if err := emit(StreamChunk{
			Type:    "content",
			Content: chunkText,
		}); err != nil {
			return nil, err
		}
	}

	if finalResponse == nil {
		return nil, fmt.Errorf("stream agent response: no final response returned")
	}

	response := buildRuntimeQueryResponse(startedAt, route, req, finalResponse)
	if !emittedChunk && strings.TrimSpace(response.Content) != "" {
		if err := emit(StreamChunk{
			Type:    "content",
			Content: response.Content,
		}); err != nil {
			return nil, err
		}
	}
	return response, nil
}

func safeInitGenkit(ctx context.Context, plugins ...genapi.Plugin) (g *genkit.Genkit, ok bool) {
	defer func() {
		if recover() != nil {
			g = nil
			ok = false
		}
	}()

	return genkit.Init(ctx, genkit.WithPlugins(plugins...)), true
}

func resolveRuntimeRoute(agentName string, availableProviders map[string]struct{}) runtimeRoute {
	normalizedAgentName := normalizeAgentName(agentName)
	provider := preferredProviderForAgent(normalizedAgentName)

	if _, ok := availableProviders[provider]; !ok {
		switch provider {
		case ProviderAnthropic:
			if _, ok := availableProviders[ProviderGoogle]; ok {
				provider = ProviderGoogle
			}
		case ProviderGoogle:
			if _, ok := availableProviders[ProviderAnthropic]; ok {
				provider = ProviderAnthropic
			}
		}
	}

	return runtimeRoute{
		AgentName:    normalizedAgentName,
		Provider:     provider,
		Model:        modelForRoute(normalizedAgentName, provider),
		SystemPrompt: systemPromptForAgent(normalizedAgentName),
	}
}

func preferredProviderForAgent(agentName string) string {
	switch normalizeAgentName(agentName) {
	case "booking_agent", "billing_copilot", "voice_agent":
		return ProviderGoogle
	default:
		return ProviderAnthropic
	}
}

func modelForRoute(agentName, provider string) string {
	agentKey := agentModelEnvKey(agentName)
	if agentKey != "" {
		switch provider {
		case ProviderAnthropic:
			if override := firstEnvValue(
				"AI_MODEL_"+agentKey+"_ANTHROPIC",
				"AI_MODEL_"+agentKey+"_CLAUDE",
				"AI_MODEL_"+agentKey,
			); override != "" {
				return normalizeModelName(provider, override)
			}
		case ProviderGoogle:
			if override := firstEnvValue(
				"AI_MODEL_"+agentKey+"_GOOGLE",
				"AI_MODEL_"+agentKey+"_GEMINI",
				"AI_MODEL_"+agentKey,
			); override != "" {
				return normalizeModelName(provider, override)
			}
		}
	}

	switch provider {
	case ProviderAnthropic:
		return normalizeModelName(provider, firstEnvValue("ANTHROPIC_MODEL", "CLAUDE_MODEL", defaultAnthropicModel))
	case ProviderGoogle:
		return normalizeModelName(provider, firstEnvValue("GOOGLE_AI_MODEL", "GEMINI_MODEL", "GOOGLE_MODEL", defaultGoogleModel))
	default:
		return defaultAnthropicModel
	}
}

func normalizeModelName(provider, model string) string {
	trimmed := strings.TrimSpace(model)
	if trimmed == "" {
		if provider == ProviderGoogle {
			return defaultGoogleModel
		}
		return defaultAnthropicModel
	}
	if strings.Contains(trimmed, "/") {
		return trimmed
	}
	switch provider {
	case ProviderGoogle:
		return "googleai/" + trimmed
	default:
		return "anthropic/" + trimmed
	}
}

func agentModelEnvKey(agentName string) string {
	switch normalizeAgentName(agentName) {
	case "triage_agent":
		return "TRIAGE"
	case "booking_agent":
		return "BOOKING"
	case "billing_copilot":
		return "BILLING"
	case "clinical_copilot":
		return "CLINICAL"
	case "compliance_copilot":
		return "COMPLIANCE"
	case "voice_agent":
		return "VOICE"
	case "agno_agent":
		return "ORCHESTRATOR"
	default:
		return strings.ToUpper(strings.TrimSpace(agentName))
	}
}

func systemPromptForAgent(agentName string) string {
	switch normalizeAgentName(agentName) {
	case "triage_agent":
		return "You are a hospital triage assistant for India. Give safe, concise guidance, recommend care escalation when symptoms suggest emergency risk, and avoid definitive diagnosis."
	case "booking_agent":
		return "You are a hospital booking assistant. Help with slot search, appointment booking, cancellation, and rescheduling. Do not claim an appointment was changed unless the system confirms it."
	case "billing_copilot":
		return "You are a hospital billing assistant. Explain invoices, payments, and billing terminology clearly, and never fabricate account-specific facts."
	case "clinical_copilot":
		return "You are a clinical copilot. Summarize information conservatively, avoid diagnosis claims, and tell the user when clinician review is required."
	case "compliance_copilot":
		return "You are a healthcare compliance assistant. Give policy-oriented guidance, highlight uncertainty, and avoid inventing regulations."
	case "voice_agent":
		return voiceAgentSystemPrompt()
	default:
		return "You are Khanect Omni Health's healthcare operations assistant. Be concise, safe, and explicit about uncertainty."
	}
}

func buildGenerateOptions(route runtimeRoute, identity *Identity, req AgentQueryRequest) []genai.GenerateOption {
	return []genai.GenerateOption{
		genai.WithModelName(route.Model),
		genai.WithSystem(route.SystemPrompt),
		genai.WithPrompt(buildRuntimePrompt(identity, req.Context, req.Query)),
		genai.WithConfig(&genai.GenerationCommonConfig{
			Temperature:     runtimeTemperature(),
			MaxOutputTokens: runtimeMaxOutputTokens(),
		}),
	}
}

func buildRuntimePrompt(identity *Identity, contextPayload map[string]any, query string) string {
	if contextPayload == nil {
		contextPayload = map[string]any{}
	}

	enrichedContext := map[string]any{
		"tenant_id":   "",
		"tenant_slug": "",
		"user_id":     "",
		"role":        "",
		"context":     contextPayload,
	}
	if identity != nil {
		enrichedContext["tenant_id"] = identity.TenantID
		enrichedContext["tenant_slug"] = identity.TenantSlug
		enrichedContext["user_id"] = identity.UserID
		enrichedContext["role"] = identity.Role
	}

	contextJSON, err := json.Marshal(enrichedContext)
	if err != nil {
		contextJSON = []byte(`{"context_error":"failed_to_encode_context"}`)
	}

	return fmt.Sprintf("Context JSON: %s\n\nUser request: %s", string(contextJSON), query)
}

func buildRuntimeQueryResponse(startedAt time.Time, route runtimeRoute, req AgentQueryRequest, response *genai.ModelResponse) *AgentQueryResponse {
	sessionID := req.SessionID
	if strings.TrimSpace(sessionID) == "" {
		sessionID = uuid.NewString()
	}

	var (
		totalTokens      int
		promptTokens     int
		completionTokens int
	)
	if response != nil && response.Usage != nil {
		totalTokens = response.Usage.TotalTokens
		promptTokens = response.Usage.InputTokens
		completionTokens = response.Usage.OutputTokens
	}

	content := ""
	if response != nil {
		content = strings.TrimSpace(response.Text())
	}

	safety := DetectSensitiveContent(req.Query)
	return &AgentQueryResponse{
		Content:            content,
		SessionID:          sessionID,
		ToolCalls:          []ToolCall{},
		TokensUsed:         totalTokens,
		PromptTokens:       promptTokens,
		CompletionTokens:   completionTokens,
		Model:              route.Model,
		AgentName:          route.AgentName,
		Provider:           route.Provider,
		ProviderModel:      route.Model,
		TraceID:            uuid.NewString(),
		SafetyChecksPassed: !safety.HasBlockedContent,
		ProcessingTimeMS:   float64(time.Since(startedAt).Milliseconds()),
		CreatedAt:          time.Now().UTC(),
	}
}

func runtimeTemperature() float64 {
	return parseFloatEnv(0.2, "AI_TEMPERATURE", "OPENAI_TEMPERATURE")
}

func runtimeMaxOutputTokens() int {
	return parseIntEnv(1024, "AI_MAX_TOKENS", "OPENAI_MAX_TOKENS", "MAX_TOKENS_PER_REQUEST")
}

func firstEnvValue(keys ...string) string {
	for _, key := range keys {
		if value := strings.TrimSpace(os.Getenv(key)); value != "" {
			return value
		}
	}
	return ""
}

func parseFloatEnv(fallback float64, keys ...string) float64 {
	for _, key := range keys {
		value := strings.TrimSpace(os.Getenv(key))
		if value == "" {
			continue
		}
		parsed, err := strconv.ParseFloat(value, 64)
		if err == nil {
			return parsed
		}
	}
	return fallback
}

func parseIntEnv(fallback int, keys ...string) int {
	for _, key := range keys {
		value := strings.TrimSpace(os.Getenv(key))
		if value == "" {
			continue
		}
		parsed, err := strconv.Atoi(value)
		if err == nil {
			return parsed
		}
	}
	return fallback
}
