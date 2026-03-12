package agent

import (
	"context"
	"strings"
	"testing"

	"github.com/google/uuid"
)

func TestNewContextManager(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)

	if cm.mode != ContextModeVoice {
		t.Errorf("mode = %v, want %v", cm.mode, ContextModeVoice)
	}
	if cm.tokenBudget != DefaultVoiceTokenBudget {
		t.Errorf("tokenBudget = %d, want %d", cm.tokenBudget, DefaultVoiceTokenBudget)
	}
	if len(cm.turns) != 0 {
		t.Errorf("turns should be empty, got %d", len(cm.turns))
	}

	// Test chat mode
	cmChat := NewContextManager(ContextModeChat)
	if cmChat.tokenBudget != DefaultChatTokenBudget {
		t.Errorf("chat tokenBudget = %d, want %d", cmChat.tokenBudget, DefaultChatTokenBudget)
	}
}

func TestContextManager_AddTurn(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)

	ctx := context.Background()
	err := cm.AddTurn(ctx, "user", "Hello")
	if err != nil {
		t.Errorf("AddTurn failed: %v", err)
	}

	if len(cm.turns) != 1 {
		t.Errorf("Expected 1 turn, got %d", len(cm.turns))
	}
	if cm.turns[0].Role != "user" {
		t.Errorf("Role = %v, want user", cm.turns[0].Role)
	}
	if cm.turns[0].Content != "Hello" {
		t.Errorf("Content = %v, want Hello", cm.turns[0].Content)
	}
	if cm.turns[0].Tokens == 0 {
		t.Error("Tokens should be > 0")
	}

	// Add another turn
	err = cm.AddTurn(ctx, "assistant", "How can I help you?")
	if err != nil {
		t.Errorf("AddTurn failed: %v", err)
	}
	if len(cm.turns) != 2 {
		t.Errorf("Expected 2 turns, got %d", len(cm.turns))
	}
}

func TestContextManager_AddTurn_ExceedsBudget(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)
	cm.tokenBudget = 10 // Very small budget for testing

	ctx := context.Background()

	// This turn should exceed budget
	err := cm.AddTurn(ctx, "user", strings.Repeat("a", 100)) // ~25 tokens
	if err == nil {
		t.Error("Expected error for turn exceeding budget, got nil")
	}
}

func TestContextManager_ShouldSummarize(t *testing.T) {
	tests := []struct {
		name     string
		tokens   int
		budget   int
		turns    int
		expected bool
	}{
		{"below threshold", 1000, 4096, 5, false},
		{"at threshold", 3277, 4096, 5, true},  // 80% of 4096
		{"above threshold", 3500, 4096, 5, true},
		{"insufficient turns", 3500, 4096, 2, false}, // Need > 3 turns
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cm := NewContextManager(ContextModeVoice)
			cm.tokenCount = tt.tokens
			cm.tokenBudget = tt.budget
			cm.turns = make([]Turn, tt.turns)

			got := cm.ShouldSummarize()
			if got != tt.expected {
				t.Errorf("ShouldSummarize() = %v, want %v", got, tt.expected)
			}
		})
	}
}

func TestContextManager_GetContext(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)
	ctx := context.Background()

	// Add some turns
	cm.AddTurn(ctx, "user", "Hello")
	cm.AddTurn(ctx, "assistant", "Hi there")

	context := cm.GetContext()

	if len(context) != 2 {
		t.Errorf("Expected 2 context items, got %d", len(context))
	}

	// Test with summary
	summary := "Previous conversation"
	cm.summary = &summary
	context = cm.GetContext()

	if len(context) != 3 {
		t.Errorf("Expected 3 context items (summary + 2 turns), got %d", len(context))
	}
	if context[0].Role != "system" {
		t.Errorf("Summary should be system role, got %v", context[0].Role)
	}
}

func TestContextManager_GetStats(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)
	cm.tokenCount = 2048
	cm.turns = make([]Turn, 5)

	stats := cm.GetStats()

	if stats.TokenCount != 2048 {
		t.Errorf("TokenCount = %d, want 2048", stats.TokenCount)
	}
	if stats.Budget != 4096 {
		t.Errorf("Budget = %d, want 4096", stats.Budget)
	}
	if stats.TurnCount != 5 {
		t.Errorf("TurnCount = %d, want 5", stats.TurnCount)
	}
	expectedUtilization := 2048.0 / 4096.0
	if stats.Utilization != expectedUtilization {
		t.Errorf("Utilization = %f, want %f", stats.Utilization, expectedUtilization)
	}
	if stats.MaxTurns != MaxVoiceTurns {
		t.Errorf("MaxTurns = %d, want %d", stats.MaxTurns, MaxVoiceTurns)
	}
}

func TestContextManager_Clear(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)
	ctx := context.Background()

	cm.AddTurn(ctx, "user", "Hello")
	summary := "Test summary"
	cm.summary = &summary
	cm.tokenCount = 100

	cm.Clear()

	if len(cm.turns) != 0 {
		t.Errorf("turns should be empty after Clear, got %d", len(cm.turns))
	}
	if cm.summary != nil {
		t.Error("summary should be nil after Clear")
	}
	if cm.tokenCount != 0 {
		t.Errorf("tokenCount should be 0 after Clear, got %d", cm.tokenCount)
	}
}

func TestContextManager_UpdateCriticalState(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)

	updates := map[string]any{
		"language":        "hi",
		"emergency_flag":  true,
		"intent":          "booking",
		"triage_urgency":  "urgent",
	}

	err := cm.UpdateCriticalState(updates)
	if err != nil {
		t.Errorf("UpdateCriticalState failed: %v", err)
	}

	if cm.critical.Language != "hi" {
		t.Errorf("Language = %v, want hi", cm.critical.Language)
	}
	if !cm.critical.EmergencyFlag {
		t.Error("EmergencyFlag should be true")
	}
	if cm.critical.Intent != "booking" {
		t.Errorf("Intent = %v, want booking", cm.critical.Intent)
	}
	if cm.critical.TriageUrgency != "urgent" {
		t.Errorf("TriageUrgency = %v, want urgent", cm.critical.TriageUrgency)
	}

	// Test invalid field
	err = cm.UpdateCriticalState(map[string]any{"invalid_field": "value"})
	if err == nil {
		t.Error("Expected error for invalid field, got nil")
	}
}

func TestContextManager_WithCriticalState(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)

	critical := CriticalState{
		TenantID:      uuid.New(),
		UserID:        "test-user",
		SessionID:     uuid.New(),
		Language:      "en",
		EmergencyFlag: false,
		Intent:        "triage",
	}

	cm.WithCriticalState(critical)

	if cm.critical.UserID != "test-user" {
		t.Errorf("UserID = %v, want test-user", cm.critical.UserID)
	}
	if cm.critical.Language != "en" {
		t.Errorf("Language = %v, want en", cm.critical.Language)
	}
}

func TestSimpleSummarizer(t *testing.T) {
	ctx := context.Background()
	turns := []Turn{
		{Role: "user", Content: "I need help"},
		{Role: "assistant", Content: "What can I help you with?"},
	}

	critical := CriticalState{
		Language:      "en",
		Intent:        "general",
		EmergencyFlag: false,
	}

	summary, err := SimpleSummarizer(ctx, turns, critical)
	if err != nil {
		t.Fatalf("SimpleSummarizer failed: %v", err)
	}

	if summary == "" {
		t.Error("Summary should not be empty")
	}
	if !strings.Contains(summary, "Language: en") {
		t.Error("Summary should contain language")
	}
	if !strings.Contains(summary, "user: I need help") {
		t.Error("Summary should contain user turn")
	}
}

func TestContextManagerFactory_CreateForSession(t *testing.T) {
	factory := NewContextManagerFactory()

	session := &VoiceSession{
		SessionID:     uuid.New(),
		TenantID:      uuid.New(),
		UserID:        "test-user",
		EmergencyFlag: false,
		TokenBudget:   4096,
		ContextHistory: []Turn{
			{Role: "user", Content: "Hello"},
		},
	}

	cm := factory.CreateForSession(session)

	if cm.sessionID != session.SessionID {
		t.Error("sessionID not set correctly")
	}
	if cm.critical.UserID != "test-user" {
		t.Errorf("critical.UserID = %v, want test-user", cm.critical.UserID)
	}
	if len(cm.turns) != 1 {
		t.Errorf("Expected 1 turn from session, got %d", len(cm.turns))
	}
}

func TestContextManager_GetRemainingBudget(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)
	cm.tokenCount = 1000

	remaining := cm.GetRemainingBudget()
	expected := 4096 - 1000

	if remaining != expected {
		t.Errorf("GetRemainingBudget() = %d, want %d", remaining, expected)
	}
}

func TestContextManager_FromSessionTurns(t *testing.T) {
	cm := NewContextManager(ContextModeVoice)

	turns := []Turn{
		{Role: "user", Content: "Hello", Tokens: 2},
		{Role: "assistant", Content: "Hi", Tokens: 2},
	}
	summary := "Previous conversation"

	cm.FromSessionTurns(turns, &summary)

	if len(cm.turns) != 2 {
		t.Errorf("Expected 2 turns, got %d", len(cm.turns))
	}
	if cm.summary == nil || *cm.summary != summary {
		t.Error("Summary not set correctly")
	}
	if cm.tokenCount == 0 {
		t.Error("tokenCount should be recalculated")
	}
}
