package agent

import (
	"context"
	"encoding/json"
	"testing"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

// testDB is the test database handle
var testDB = sqldb.Named("agent")

func TestSessionStateIsValid(t *testing.T) {
	tests := []struct {
		state    SessionState
		expected bool
	}{
		{SessionStateConnecting, true},
		{SessionStateAuthenticating, true},
		{SessionStateLanguageDetecting, true},
		{SessionStateListening, true},
		{SessionStateProcessing, true},
		{SessionStateResponding, true},
		{SessionStateCompleted, true},
		{SessionStateDisconnected, true},
		{SessionStateError, true},
		{SessionState("invalid"), false},
	}

	for _, tt := range tests {
		t.Run(string(tt.state), func(t *testing.T) {
			if got := tt.state.IsValid(); got != tt.expected {
				t.Errorf("IsValid() = %v, want %v", got, tt.expected)
			}
		})
	}
}

func TestSessionStateIsTerminal(t *testing.T) {
	tests := []struct {
		state    SessionState
		expected bool
	}{
		{SessionStateConnecting, false},
		{SessionStateListening, false},
		{SessionStateCompleted, true},
		{SessionStateDisconnected, true},
		{SessionStateError, true},
	}

	for _, tt := range tests {
		t.Run(string(tt.state), func(t *testing.T) {
			if got := tt.state.IsTerminal(); got != tt.expected {
				t.Errorf("IsTerminal() = %v, want %v", got, tt.expected)
			}
		})
	}
}

func TestCanTransition(t *testing.T) {
	tests := []struct {
		from     SessionState
		to       SessionState
		expected bool
	}{
		{SessionStateConnecting, SessionStateAuthenticating, true},
		{SessionStateConnecting, SessionStateDisconnected, true},
		{SessionStateConnecting, SessionStateListening, false},
		{SessionStateListening, SessionStateProcessing, true},
		{SessionStateProcessing, SessionStateResponding, true},
		{SessionStateResponding, SessionStateListening, true},
		{SessionStateResponding, SessionStateCompleted, true},
		{SessionStateCompleted, SessionStateListening, false},
		{SessionStateError, SessionStateDisconnected, true},
		{SessionStateConnecting, SessionStateConnecting, true}, // Same state allowed
	}

	for _, tt := range tests {
		t.Run(string(tt.from)+"_"+string(tt.to), func(t *testing.T) {
			if got := CanTransition(tt.from, tt.to); got != tt.expected {
				t.Errorf("CanTransition(%s, %s) = %v, want %v", tt.from, tt.to, got, tt.expected)
			}
		})
	}
}

func TestDefaultSessionConfig(t *testing.T) {
	cfg := DefaultSessionConfig()

	if cfg.DefaultTimeout != 5*time.Minute {
		t.Errorf("DefaultTimeout = %v, want %v", cfg.DefaultTimeout, 5*time.Minute)
	}
	if cfg.TokenBudgetVoice != 4096 {
		t.Errorf("TokenBudgetVoice = %d, want 4096", cfg.TokenBudgetVoice)
	}
	if cfg.TokenBudgetChat != 8192 {
		t.Errorf("TokenBudgetChat = %d, want 8192", cfg.TokenBudgetChat)
	}
	if cfg.MaxTurnsVoice != 20 {
		t.Errorf("MaxTurnsVoice = %d, want 20", cfg.MaxTurnsVoice)
	}
	if cfg.MaxTurnsChat != 50 {
		t.Errorf("MaxTurnsChat = %d, want 50", cfg.MaxTurnsChat)
	}
}

func setTestTenant(t *testing.T, ctx context.Context, db *sqldb.Database, tenantID uuid.UUID) {
	t.Helper()
	_, err := db.Exec(ctx, "SELECT set_config('app.current_tenant', $1, false)", tenantID.String())
	if err != nil {
		t.Fatalf("set test tenant: %v", err)
	}
}

func TestVoiceSessionManager_CreateSession(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)

	tenantID := uuid.New()
	userID := uuid.New().String()
	correlationID := "test-correlation"
	clientInfo := json.RawMessage(`{"app_version": "1.0.0"}`)

	ctx := context.Background()
	setTestTenant(t, ctx, testDB, tenantID)

	session, err := manager.CreateSession(ctx, tenantID, userID, correlationID, clientInfo)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	if session.ID == uuid.Nil {
		t.Error("Session ID should not be nil")
	}
	if session.SessionID == uuid.Nil {
		t.Error("SessionID should not be nil")
	}
	if session.TenantID != tenantID {
		t.Errorf("TenantID = %v, want %v", session.TenantID, tenantID)
	}
	if session.UserID != userID {
		t.Errorf("UserID = %v, want %v", session.UserID, userID)
	}
	if session.State != SessionStateConnecting {
		t.Errorf("State = %v, want %v", session.State, SessionStateConnecting)
	}
	if session.EmergencyFlag {
		t.Error("EmergencyFlag should be false for new session")
	}
	if session.CorrelationID != correlationID {
		t.Errorf("CorrelationID = %v, want %v", session.CorrelationID, correlationID)
	}
	if len(session.ContextHistory) != 0 {
		t.Errorf("ContextHistory should be empty, got %d items", len(session.ContextHistory))
	}
	if session.TokenBudget != 4096 {
		t.Errorf("TokenBudget = %d, want 4096", session.TokenBudget)
	}
}

func TestVoiceSessionManager_UpdateSessionState(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)

	ctx := context.Background()
	tenantID := uuid.New()
	setTestTenant(t, ctx, testDB, tenantID)

	// Create a session
	session, err := manager.CreateSession(ctx, tenantID, uuid.New().String(), "corr", nil)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	// Test valid transition
	err = manager.UpdateSessionState(ctx, session.SessionID, SessionStateAuthenticating)
	if err != nil {
		t.Errorf("UpdateSessionState to Authenticating failed: %v", err)
	}

	// Test invalid transition
	err = manager.UpdateSessionState(ctx, session.SessionID, SessionStateResponding)
	if err == nil {
		t.Error("Expected error for invalid state transition, got nil")
	}

	// Test transition through valid path to listening
	err = manager.UpdateSessionState(ctx, session.SessionID, SessionStateLanguageDetecting)
	if err != nil {
		t.Errorf("UpdateSessionState to LanguageDetecting failed: %v", err)
	}
	err = manager.UpdateSessionState(ctx, session.SessionID, SessionStateListening)
	if err != nil {
		t.Errorf("UpdateSessionState to Listening failed: %v", err)
	}
	err = manager.UpdateSessionState(ctx, session.SessionID, SessionStateProcessing)
	if err != nil {
		t.Errorf("UpdateSessionState to Processing failed: %v", err)
	}
	err = manager.UpdateSessionState(ctx, session.SessionID, SessionStateResponding)
	if err != nil {
		t.Errorf("UpdateSessionState to Responding failed: %v", err)
	}

	err = manager.UpdateSessionState(ctx, session.SessionID, SessionStateCompleted)
	if err != nil {
		t.Errorf("UpdateSessionState to Completed failed: %v", err)
	}
}

func TestVoiceSessionManager_SetEmergencyFlag(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)

	ctx := context.Background()
	tenantID := uuid.New()
	setTestTenant(t, ctx, testDB, tenantID)
	session, err := manager.CreateSession(ctx, tenantID, uuid.New().String(), "corr", nil)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	err = manager.SetEmergencyFlag(ctx, session.SessionID, "chest_pain_detected")
	if err != nil {
		t.Errorf("SetEmergencyFlag failed: %v", err)
	}

	// Verify flag was set
	updated, err := manager.GetSession(ctx, session.SessionID)
	if err != nil {
		t.Fatalf("GetSession failed: %v", err)
	}
	if !updated.EmergencyFlag {
		t.Error("EmergencyFlag should be true after SetEmergencyFlag")
	}
	if updated.EmergencyTriggeredAt == nil {
		t.Error("EmergencyTriggeredAt should be set")
	}
	if updated.EscalationReason == nil || *updated.EscalationReason != "chest_pain_detected" {
		t.Error("EscalationReason should be set correctly")
	}
}

func TestVoiceSessionManager_AddTurn(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)
	ctx := context.Background()
	tenantID := uuid.New()
	setTestTenant(t, ctx, testDB, tenantID)

	session, err := manager.CreateSession(ctx, tenantID, uuid.New().String(), "corr", nil)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	turn := Turn{
		Role:    "user",
		Content: "I need an appointment",
		Tokens:  10,
	}

	err = manager.AddTurn(ctx, session.SessionID, turn)
	if err != nil {
		t.Errorf("AddTurn failed: %v", err)
	}

	// Verify turn was added
	updated, err := manager.GetSession(ctx, session.SessionID)
	if err != nil {
		t.Fatalf("GetSession failed: %v", err)
	}
	if len(updated.ContextHistory) != 1 {
		t.Errorf("Expected 1 turn, got %d", len(updated.ContextHistory))
	}
	if updated.TurnCount != 1 {
		t.Errorf("TurnCount = %d, want 1", updated.TurnCount)
	}
	if updated.TokenCount != 10 {
		t.Errorf("TokenCount = %d, want 10", updated.TokenCount)
	}
}

func TestVoiceSessionManager_SetLanguage(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)
	ctx := context.Background()
	tenantID := uuid.New()
	setTestTenant(t, ctx, testDB, tenantID)

	session, err := manager.CreateSession(ctx, tenantID, uuid.New().String(), "corr", nil)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	err = manager.SetLanguage(ctx, session.SessionID, "hi", 0.95)
	if err != nil {
		t.Errorf("SetLanguage failed: %v", err)
	}

	updated, err := manager.GetSession(ctx, session.SessionID)
	if err != nil {
		t.Fatalf("GetSession failed: %v", err)
	}
	if updated.Language == nil || *updated.Language != "hi" {
		t.Error("Language should be set to 'hi'")
	}
	if updated.LanguageConfidence == nil || *updated.LanguageConfidence != 0.95 {
		t.Error("LanguageConfidence should be 0.95")
	}
}

func TestVoiceSessionManager_CleanupSession(t *testing.T) {
	repo := NewRepository(testDB)
	manager := NewVoiceSessionManager(repo)
	ctx := context.Background()
	tenantID := uuid.New()
	setTestTenant(t, ctx, testDB, tenantID)

	session, err := manager.CreateSession(ctx, tenantID, uuid.New().String(), "corr", nil)
	if err != nil {
		t.Fatalf("CreateSession failed: %v", err)
	}

	err = manager.CleanupSession(ctx, session.SessionID, "user_disconnected")
	if err != nil {
		t.Errorf("CleanupSession failed: %v", err)
	}

	updated, err := manager.GetSession(ctx, session.SessionID)
	if err != nil {
		t.Fatalf("GetSession failed: %v", err)
	}
	if updated.State != SessionStateDisconnected {
		t.Errorf("State = %v, want %v", updated.State, SessionStateDisconnected)
	}
	if updated.DisconnectedAt == nil {
		t.Error("DisconnectedAt should be set")
	}
}

func TestEstimateTokens(t *testing.T) {
	tests := []struct {
		input    string
		expected int
	}{
		{"", 0},
		{"a", 1},
		{"hello", 1},
		{"hello world", 2},
		{string(make([]byte, 400)), 100}, // 400 chars = 100 tokens
	}

	for _, tt := range tests {
		t.Run(tt.input[:min(len(tt.input), 10)], func(t *testing.T) {
			got := EstimateTokens(tt.input)
			if got != tt.expected {
				t.Errorf("EstimateTokens(%q) = %d, want %d", tt.input, got, tt.expected)
			}
		})
	}
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
