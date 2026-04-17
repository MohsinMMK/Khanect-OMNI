package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	genai "github.com/firebase/genkit/go/ai"
	"github.com/firebase/genkit/go/genkit"
	"github.com/google/uuid"
)

// VoicePipelineState holds in-memory state that flows through the voice pipeline steps.
// This is NOT persisted to Redis — it lives for the duration of the voice session.
type VoicePipelineState struct {
	SessionID uuid.UUID         `json:"session_id"`
	TenantID  uuid.UUID         `json:"tenant_id"`
	UserID    string            `json:"user_id"`
	Language  string            `json:"language"`
	Intent    string            `json:"intent,omitempty"`
	Entities  map[string]string `json:"entities,omitempty"`
	Turns     []Turn            `json:"turns,omitempty"`
	// ToolResults holds results from tool calls (booking, triage, etc.)
	ToolResults map[string]any `json:"tool_results,omitempty"`
}

// VoiceFlowPipeline orchestrates the voice processing pipeline:
// transcript → intent + entities → context → tool calling → response → TTS
type VoiceFlowPipeline struct {
	runtime QueryRuntime
	triage  *TriageEngine
	booking AppointmentService
}

// NewVoiceFlowPipeline creates a new voice flow pipeline.
func NewVoiceFlowPipeline(runtime QueryRuntime, triage *TriageEngine, booking AppointmentService) *VoiceFlowPipeline {
	return &VoiceFlowPipeline{
		runtime: runtime,
		triage:  triage,
		booking: booking,
	}
}

// Process runs the full voice pipeline on a transcript and returns the response text.
func (p *VoiceFlowPipeline) Process(ctx context.Context, state *VoicePipelineState, transcript string) (string, error) {
	// Add user turn
	state.Turns = append(state.Turns, Turn{
		Role:      "user",
		Content:   transcript,
		Tokens:    EstimateTokens(transcript),
		Timestamp: time.Now().UTC(),
	})

	// Step 1: Intent classification + entity extraction (single LLM call for speed)
	intent, entities, err := p.classifyIntent(ctx, state, transcript)
	if err != nil {
		// Fallback: treat as general query
		intent = "general_query"
		entities = map[string]string{}
	}
	state.Intent = intent
	state.Entities = entities

	// Step 2: Execute tool calls based on intent
	toolResults, err := p.executeTool(ctx, state)
	if err != nil {
		// Non-fatal: continue without tool results
		toolResults = map[string]any{"error": err.Error()}
	}
	state.ToolResults = toolResults

	// Step 3: Generate natural language response
	response, err := p.generateResponse(ctx, state, transcript)
	if err != nil {
		return p.fallbackResponse(state), nil
	}

	// Add assistant turn
	state.Turns = append(state.Turns, Turn{
		Role:      "assistant",
		Content:   response,
		Tokens:    EstimateTokens(response),
		Timestamp: time.Now().UTC(),
	})

	// Trim history to keep last 10 turns for voice budget
	if len(state.Turns) > 10 {
		state.Turns = state.Turns[len(state.Turns)-10:]
	}

	return response, nil
}

// classifyIntent uses a fast LLM call to determine user intent and extract entities.
func (p *VoiceFlowPipeline) classifyIntent(ctx context.Context, state *VoicePipelineState, transcript string) (string, map[string]string, error) {
	if p.runtime == nil {
		return classifyIntentDeterministic(transcript), map[string]string{}, nil
	}

	identity := &Identity{
		TenantID: state.TenantID.String(),
		UserID:   state.UserID,
		Role:     "patient",
	}

	systemPrompt := `You are an intent classifier for a hospital voice assistant. Classify the user's utterance and extract entities.

Respond with ONLY valid JSON (no markdown, no explanation):
{
  "intent": "<one of: book_appointment, cancel_appointment, reschedule_appointment, check_slots, triage, greeting, farewell, general_query>",
  "entities": {
    "doctor": "<doctor name if mentioned>",
    "department": "<department if mentioned>",
    "date": "<date if mentioned, ISO format>",
    "time": "<time if mentioned>",
    "symptoms": "<symptoms if mentioned>"
  }
}

Only include entity keys that were actually mentioned. Language: ` + state.Language

	req := AgentQueryRequest{
		Query:     transcript,
		SessionID: state.SessionID.String(),
		Context: map[string]any{
			"system_prompt": systemPrompt,
			"agent_name":    "voice_intent",
			"max_tokens":    128,
		},
	}

	resp, err := p.runtime.Generate(ctx, identity, "voice_agent", req)
	if err != nil {
		return classifyIntentDeterministic(transcript), map[string]string{}, nil
	}

	return parseIntentResponse(resp.Content)
}

// executeTool runs the appropriate tool based on the classified intent.
func (p *VoiceFlowPipeline) executeTool(ctx context.Context, state *VoicePipelineState) (map[string]any, error) {
	switch state.Intent {
	case "check_slots":
		return p.executeSlotCheck(ctx, state)
	case "triage":
		return p.executeTriage(state)
	case "book_appointment":
		// Booking requires confirmation — return draft details for the response step
		return map[string]any{
			"action":  "booking_draft",
			"message": "I'll need to confirm the details with you before booking.",
		}, nil
	default:
		return map[string]any{}, nil
	}
}

func (p *VoiceFlowPipeline) executeSlotCheck(ctx context.Context, state *VoicePipelineState) (map[string]any, error) {
	if p.booking == nil {
		return map[string]any{"error": "booking service unavailable"}, nil
	}

	department := state.Entities["department"]
	if department == "" {
		department = "general"
	}
	date := state.Entities["date"]
	if date == "" {
		date = time.Now().Format("2006-01-02")
	}

	slots, err := p.booking.GetSlots(ctx, &SlotsRequest{
		Department: department,
		Date:       date,
	})
	if err != nil {
		return nil, err
	}

	return map[string]any{
		"slots":      slots,
		"department": department,
		"date":       date,
	}, nil
}

func (p *VoiceFlowPipeline) executeTriage(state *VoicePipelineState) (map[string]any, error) {
	if p.triage == nil {
		return map[string]any{"error": "triage unavailable"}, nil
	}

	symptoms := state.Entities["symptoms"]
	if symptoms == "" {
		return map[string]any{}, nil
	}

	symptomList := strings.Split(symptoms, ",")
	for i := range symptomList {
		symptomList[i] = strings.TrimSpace(symptomList[i])
	}

	result, err := p.triage.Assess(symptomList, "")
	if err != nil {
		return nil, err
	}

	dept := p.triage.RecommendDepartment(symptomList, result.Urgency)

	return map[string]any{
		"urgency":    result.Urgency,
		"department": dept.RecommendedDepartment,
		"red_flags":  result.RedFlags,
	}, nil
}

// generateResponse creates a natural language voice response using the full pipeline state.
func (p *VoiceFlowPipeline) generateResponse(ctx context.Context, state *VoicePipelineState, transcript string) (string, error) {
	if p.runtime == nil {
		return p.fallbackResponse(state), nil
	}

	identity := &Identity{
		TenantID: state.TenantID.String(),
		UserID:   state.UserID,
		Role:     "patient",
	}

	// Build context with conversation history and tool results
	contextMap := map[string]any{
		"language":     state.Language,
		"intent":       state.Intent,
		"entities":     state.Entities,
		"tool_results": state.ToolResults,
	}

	// Include recent turns for context
	if len(state.Turns) > 0 {
		recentTurns := state.Turns
		if len(recentTurns) > 6 {
			recentTurns = recentTurns[len(recentTurns)-6:]
		}
		contextMap["recent_turns"] = recentTurns
	}

	req := AgentQueryRequest{
		Query:     transcript,
		Context:   contextMap,
		SessionID: state.SessionID.String(),
	}

	resp, err := p.runtime.Generate(ctx, identity, "voice_agent", req)
	if err != nil {
		return "", err
	}

	return resp.Content, nil
}

// fallbackResponse generates a response without LLM when the pipeline is unavailable.
func (p *VoiceFlowPipeline) fallbackResponse(state *VoicePipelineState) string {
	switch state.Intent {
	case "greeting":
		return "Hello! Welcome to Khanect Health. How can I help you today?"
	case "farewell":
		return "Thank you for calling. Have a good day!"
	case "check_slots":
		if results, ok := state.ToolResults["slots"]; ok {
			if slots, ok := results.([]SlotInfo); ok && len(slots) > 0 {
				return fmt.Sprintf("I found %d available slots. The earliest is with Dr. %s at %s.",
					len(slots), slots[0].DoctorName, slots[0].StartTime)
			}
		}
		return "Let me check available slots for you. Which department are you looking for?"
	case "triage":
		if urgency, ok := state.ToolResults["urgency"]; ok {
			return fmt.Sprintf("Based on your symptoms, the recommended urgency level is %v. Please visit the hospital for a proper evaluation.", urgency)
		}
		return "Could you describe your symptoms so I can help assess the urgency?"
	case "book_appointment":
		return "I'd be happy to help you book an appointment. Which department or doctor would you prefer?"
	default:
		return "I'm here to help with appointments, health queries, and hospital services. What would you like to do?"
	}
}

// classifyIntentDeterministic provides fast keyword-based intent classification.
func classifyIntentDeterministic(transcript string) string {
	lower := strings.ToLower(transcript)

	greetings := []string{"hello", "hi", "hey", "good morning", "good afternoon", "good evening", "namaste", "namaskar"}
	for _, g := range greetings {
		if strings.Contains(lower, g) {
			return "greeting"
		}
	}

	farewells := []string{"bye", "goodbye", "thank you", "thanks", "see you", "alvida", "dhanyavaad"}
	for _, f := range farewells {
		if strings.Contains(lower, f) {
			return "farewell"
		}
	}

	cancelKeywords := []string{"cancel", "remove", "delete"}
	for _, k := range cancelKeywords {
		if strings.Contains(lower, k) {
			return "cancel_appointment"
		}
	}

	bookingKeywords := []string{"book", "appointment", "schedule", "reserve"}
	for _, k := range bookingKeywords {
		if strings.Contains(lower, k) {
			return "book_appointment"
		}
	}

	slotKeywords := []string{"available", "slot", "when can", "timing", "free"}
	for _, k := range slotKeywords {
		if strings.Contains(lower, k) {
			return "check_slots"
		}
	}

	triageKeywords := []string{"pain", "fever", "headache", "cough", "sick", "hurt", "symptom", "bleeding"}
	for _, k := range triageKeywords {
		if strings.Contains(lower, k) {
			return "triage"
		}
	}

	return "general_query"
}

// parseIntentResponse parses the JSON response from the intent classification LLM call.
func parseIntentResponse(content string) (string, map[string]string, error) {
	// Strip markdown code fences if present
	content = strings.TrimSpace(content)
	content = strings.TrimPrefix(content, "```json")
	content = strings.TrimPrefix(content, "```")
	content = strings.TrimSuffix(content, "```")
	content = strings.TrimSpace(content)

	var result struct {
		Intent   string            `json:"intent"`
		Entities map[string]string `json:"entities"`
	}

	if err := json.Unmarshal([]byte(content), &result); err != nil {
		return "general_query", map[string]string{}, err
	}

	if result.Intent == "" {
		result.Intent = "general_query"
	}
	if result.Entities == nil {
		result.Entities = map[string]string{}
	}

	return result.Intent, result.Entities, nil
}

// voiceAgentSystemPrompt returns the system prompt for voice response generation.
func voiceAgentSystemPrompt() string {
	return `You are Khanect Health's voice assistant for hospitals in Hyderabad, India. You help patients with appointments, health queries, and hospital navigation.

Rules:
- Keep responses SHORT (1-3 sentences max) — this is a voice conversation
- Be warm, professional, and reassuring
- Support Hindi-English code-mixing naturally
- For medical symptoms, recommend visiting the hospital — never diagnose
- For booking, confirm details before proceeding
- If unsure, ask a clarifying question
- Use the tool results provided in context to give accurate information
- End with a clear next step or question`
}

// voiceIntentSystemPrompt returns the system prompt for intent classification.
func voiceIntentSystemPrompt() string {
	return `You are an intent classifier for a hospital voice assistant.`
}

// ProcessWithGenkit provides direct Genkit integration for voice responses when
// the GenkitQueryRuntime is available.
func ProcessWithGenkit(ctx context.Context, g *genkit.Genkit, state *VoicePipelineState, transcript string) (string, error) {
	if g == nil {
		return "", fmt.Errorf("genkit not initialized")
	}

	contextJSON, _ := json.Marshal(map[string]any{
		"session_id":   state.SessionID.String(),
		"tenant_id":    state.TenantID.String(),
		"user_id":      state.UserID,
		"language":     state.Language,
		"intent":       state.Intent,
		"entities":     state.Entities,
		"tool_results": state.ToolResults,
	})

	prompt := fmt.Sprintf("Context: %s\n\nPatient said: %s", string(contextJSON), transcript)

	resp, err := genkit.Generate(ctx, g,
		genai.WithModelName(defaultGoogleModel),
		genai.WithSystem(voiceAgentSystemPrompt()),
		genai.WithPrompt(prompt),
		genai.WithConfig(&genai.GenerationCommonConfig{
			Temperature:     0.3,
			MaxOutputTokens: 256, // Keep voice responses short
		}),
	)
	if err != nil {
		return "", fmt.Errorf("genkit generate: %w", err)
	}

	return strings.TrimSpace(resp.Text()), nil
}
