package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
)

// ContextMode determines the token budget and behavior
type ContextMode string

const (
	ContextModeVoice ContextMode = "voice"
	ContextModeChat  ContextMode = "chat"
)

// Default token budgets and thresholds
const (
	DefaultVoiceTokenBudget  = 4096
	DefaultChatTokenBudget   = 8192
	SummarizationThreshold   = 0.80 // Trigger at 80% of budget
	SummarizationReserve     = 512  // Reserve tokens for summarization
	TurnsToKeepUnsummarized  = 3    // Keep last N turns in full
	MaxVoiceTurns            = 20
	MaxChatTurns             = 50
)

// ContextSummary represents a summarized portion of the conversation
type ContextSummary struct {
	Content     string    `json:"content"`
	TurnsCovered int      `json:"turns_covered"`
	CreatedAt   time.Time `json:"created_at"`
}

// CriticalState contains fields that must never be summarized away
type CriticalState struct {
	TenantID      uuid.UUID       `json:"tenant_id"`
	UserID        string          `json:"user_id"`
	SessionID     uuid.UUID       `json:"session_id"`
	Language      string          `json:"language,omitempty"`
	EmergencyFlag bool            `json:"emergency_flag"`
	Intent        string          `json:"intent,omitempty"`
	BookingID     *uuid.UUID      `json:"booking_id,omitempty"`
	TriageUrgency string          `json:"triage_urgency,omitempty"`
	Metadata      json.RawMessage `json:"metadata,omitempty"`
}

// ContextManager handles bounded context with summarization
type ContextManager struct {
	mode         ContextMode
	tokenBudget  int
	turns        []Turn
	summary      *string
	tokenCount   int
	critical     CriticalState
	sessionID    uuid.UUID
	summarizer   SummarizerFunc
}

// SummarizerFunc is the function signature for summarization
type SummarizerFunc func(ctx context.Context, turns []Turn, critical CriticalState) (string, error)

// NewContextManager creates a new context manager
func NewContextManager(mode ContextMode) *ContextManager {
	budget := DefaultVoiceTokenBudget
	if mode == ContextModeChat {
		budget = DefaultChatTokenBudget
	}

	return &ContextManager{
		mode:        mode,
		tokenBudget: budget,
		turns:       make([]Turn, 0),
		tokenCount:  0,
	}
}

// WithSummarizer sets a custom summarizer function
func (cm *ContextManager) WithSummarizer(fn SummarizerFunc) *ContextManager {
	cm.summarizer = fn
	return cm
}

// WithCriticalState sets the critical state that must be preserved
func (cm *ContextManager) WithCriticalState(state CriticalState) *ContextManager {
	cm.critical = state
	return cm
}

// WithSessionID sets the session ID for this context
func (cm *ContextManager) WithSessionID(sessionID uuid.UUID) *ContextManager {
	cm.sessionID = sessionID
	return cm
}

// EstimateTokens estimates token count for text (rough approximation: 4 chars ≈ 1 token)
func EstimateTokens(text string) int {
	if text == "" {
		return 0
	}
	// Count characters and divide by 4, with minimum of 1
	chars := len(text)
	tokens := chars / 4
	if tokens < 1 {
		tokens = 1
	}
	return tokens
	// Add overhead for message formatting
}

// AddTurn adds a conversation turn and triggers summarization if needed
func (cm *ContextManager) AddTurn(ctx context.Context, role, content string) error {
	turn := Turn{
		Role:      role,
		Content:   content,
		Tokens:    EstimateTokens(content),
		Timestamp: time.Now().UTC(),
	}

	// Check if this single turn exceeds budget
	if turn.Tokens > cm.tokenBudget {
		return fmt.Errorf("turn exceeds token budget: %d > %d", turn.Tokens, cm.tokenBudget)
	}

	// Check if we need to summarize before adding
	newTokenCount := cm.tokenCount + turn.Tokens
	threshold := int(float64(cm.tokenBudget) * SummarizationThreshold)

	if newTokenCount > threshold && cm.summarizer != nil {
		if err := cm.Summarize(ctx); err != nil {
			return fmt.Errorf("summarize context: %w", err)
		}
		// Recalculate after summarization
		newTokenCount = cm.tokenCount + turn.Tokens
	}

	// Check final budget
	if newTokenCount > cm.tokenBudget {
		return fmt.Errorf("context would exceed token budget after adding turn")
	}

	// Add the turn
	cm.turns = append(cm.turns, turn)
	cm.tokenCount = newTokenCount

	// Check turn limit
	maxTurns := MaxVoiceTurns
	if cm.mode == ContextModeChat {
		maxTurns = MaxChatTurns
	}
	if len(cm.turns) > maxTurns {
		// Summarize oldest turns if we hit the turn limit
		if cm.summarizer != nil {
			if err := cm.Summarize(ctx); err != nil {
				return fmt.Errorf("summarize on turn limit: %w", err)
			}
		}
	}

	return nil
}

// Summarize compresses older turns into a summary
func (cm *ContextManager) Summarize(ctx context.Context) error {
	if cm.summarizer == nil {
		return fmt.Errorf("no summarizer configured")
	}

	if len(cm.turns) <= TurnsToKeepUnsummarized {
		// Not enough turns to summarize
		return nil
	}

	// Determine which turns to summarize (all except last N)
	summarizeIndex := len(cm.turns) - TurnsToKeepUnsummarized
	turnsToSummarize := cm.turns[:summarizeIndex]
	remainingTurns := cm.turns[summarizeIndex:]

	// Call summarizer
	summary, err := cm.summarizer(ctx, turnsToSummarize, cm.critical)
	if err != nil {
		return fmt.Errorf("summarization failed: %w", err)
	}

	// Update state
	if cm.summary != nil {
		// Append to existing summary
		*cm.summary = *cm.summary + "\n\n[Earlier conversation summarized]\n" + summary
	} else {
		cm.summary = &summary
	}

	cm.turns = remainingTurns
	cm.recalculateTokenCount()

	return nil
}

// recalculateTokenCount recalculates total token count
func (cm *ContextManager) recalculateTokenCount() {
	count := 0
	if cm.summary != nil {
		count += EstimateTokens(*cm.summary)
	}
	for _, turn := range cm.turns {
		count += turn.Tokens
	}
	cm.tokenCount = count
}

// GetContext returns the full context for LLM prompt
func (cm *ContextManager) GetContext() []Turn {
	var context []Turn

	// Add summary as system message if present
	if cm.summary != nil && *cm.summary != "" {
		context = append(context, Turn{
			Role:      "system",
			Content:   "[Earlier conversation context: " + *cm.summary + "]",
			Tokens:    EstimateTokens(*cm.summary),
			Timestamp: time.Now().UTC(),
		})
	}

	// Add remaining turns
	context = append(context, cm.turns...)

	return context
}

// GetTokenCount returns current token count
func (cm *ContextManager) GetTokenCount() int {
	return cm.tokenCount
}

// GetBudget returns the token budget
func (cm *ContextManager) GetBudget() int {
	return cm.tokenBudget
}

// GetRemainingBudget returns remaining tokens
func (cm *ContextManager) GetRemainingBudget() int {
	return cm.tokenBudget - cm.tokenCount
}

// ShouldSummarize returns true if summarization should trigger
func (cm *ContextManager) ShouldSummarize() bool {
	threshold := int(float64(cm.tokenBudget) * SummarizationThreshold)
	return cm.tokenCount >= threshold && len(cm.turns) > TurnsToKeepUnsummarized
}

// GetTurnCount returns the number of turns
func (cm *ContextManager) GetTurnCount() int {
	return len(cm.turns)
}

// GetSummary returns the current summary if any
func (cm *ContextManager) GetSummary() *string {
	return cm.summary
}

// GetCriticalState returns the critical state
func (cm *ContextManager) GetCriticalState() CriticalState {
	return cm.critical
}

// UpdateCriticalState updates critical state fields
func (cm *ContextManager) UpdateCriticalState(updates map[string]any) error {
	for key, value := range updates {
		switch key {
		case "language":
			if s, ok := value.(string); ok {
				cm.critical.Language = s
			}
		case "emergency_flag":
			if b, ok := value.(bool); ok {
				cm.critical.EmergencyFlag = b
			}
		case "intent":
			if s, ok := value.(string); ok {
				cm.critical.Intent = s
			}
		case "booking_id":
			if id, ok := value.(uuid.UUID); ok {
				cm.critical.BookingID = &id
			}
		case "triage_urgency":
			if s, ok := value.(string); ok {
				cm.critical.TriageUrgency = s
			}
		case "metadata":
			if m, ok := value.(json.RawMessage); ok {
				cm.critical.Metadata = m
			}
		default:
			return fmt.Errorf("unknown critical state field: %s", key)
		}
	}
	return nil
}

// Clear resets the context (emergency use only)
func (cm *ContextManager) Clear() {
	cm.turns = make([]Turn, 0)
	cm.summary = nil
	cm.tokenCount = 0
}

// ToSessionTurns converts turns to the format for session storage
func (cm *ContextManager) ToSessionTurns() []Turn {
	return cm.turns
}

// FromSessionTurns loads turns from session storage
func (cm *ContextManager) FromSessionTurns(turns []Turn, summary *string) {
	cm.turns = turns
	cm.summary = summary
	cm.recalculateTokenCount()
}

// ContextManagerFactory creates context managers for sessions
type ContextManagerFactory struct {
	defaultSummarizer SummarizerFunc
}

// NewContextManagerFactory creates a new factory
func NewContextManagerFactory() *ContextManagerFactory {
	return &ContextManagerFactory{
		defaultSummarizer: SimpleSummarizer,
	}
}

// WithDefaultSummarizer sets the default summarizer
func (f *ContextManagerFactory) WithDefaultSummarizer(fn SummarizerFunc) *ContextManagerFactory {
	f.defaultSummarizer = fn
	return f
}

// CreateForSession creates a context manager for a voice session
func (f *ContextManagerFactory) CreateForSession(session *VoiceSession) *ContextManager {
	mode := ContextModeVoice
	budget := session.TokenBudget
	if budget == 0 {
		budget = DefaultVoiceTokenBudget
	}

	cm := &ContextManager{
		mode:        mode,
		tokenBudget: budget,
		sessionID:   session.SessionID,
		turns:       session.ContextHistory,
		summary:     session.ContextSummary,
		summarizer:  f.defaultSummarizer,
		critical: CriticalState{
			TenantID:      session.TenantID,
			UserID:        session.UserID,
			SessionID:     session.SessionID,
			Language:      "",
			EmergencyFlag: session.EmergencyFlag,
		},
	}

	if session.Language != nil {
		cm.critical.Language = *session.Language
	}
	if session.TriageUrgency != nil {
		cm.critical.TriageUrgency = *session.TriageUrgency
	}
	if session.BookingID != nil {
		cm.critical.BookingID = session.BookingID
	}

	cm.recalculateTokenCount()
	return cm
}

// SimpleSummarizer is a basic summarizer for when no LLM is available
func SimpleSummarizer(ctx context.Context, turns []Turn, critical CriticalState) (string, error) {
	var parts []string

	// Include critical context
	if critical.Language != "" {
		parts = append(parts, fmt.Sprintf("Language: %s", critical.Language))
	}
	if critical.Intent != "" {
		parts = append(parts, fmt.Sprintf("Current intent: %s", critical.Intent))
	}
	if critical.TriageUrgency != "" {
		parts = append(parts, fmt.Sprintf("Urgency: %s", critical.TriageUrgency))
	}
	if critical.EmergencyFlag {
		parts = append(parts, "EMERGENCY flagged")
	}

	// Summarize turns
	if len(turns) > 0 {
		parts = append(parts, "\nConversation summary:")
		for _, turn := range turns {
			content := turn.Content
			if len(content) > 100 {
				content = content[:100] + "..."
			}
			parts = append(parts, fmt.Sprintf("%s: %s", turn.Role, content))
		}
	}

	return strings.Join(parts, "\n"), nil
}

// ContextStats provides statistics about context usage
type ContextStats struct {
	TokenCount       int     `json:"token_count"`
	Budget           int     `json:"budget"`
	Utilization      float64 `json:"utilization"` // 0.0 - 1.0
	TurnCount        int     `json:"turn_count"`
	MaxTurns         int     `json:"max_turns"`
	HasSummary       bool    `json:"has_summary"`
	ShouldSummarize  bool    `json:"should_summarize"`
}

// GetStats returns context statistics
func (cm *ContextManager) GetStats() ContextStats {
	maxTurns := MaxVoiceTurns
	if cm.mode == ContextModeChat {
		maxTurns = MaxChatTurns
	}

	utilization := 0.0
	if cm.tokenBudget > 0 {
		utilization = float64(cm.tokenCount) / float64(cm.tokenBudget)
	}

	return ContextStats{
		TokenCount:      cm.tokenCount,
		Budget:          cm.tokenBudget,
		Utilization:     utilization,
		TurnCount:       len(cm.turns),
		MaxTurns:        maxTurns,
		HasSummary:      cm.summary != nil,
		ShouldSummarize: cm.ShouldSummarize(),
	}
}

// MarshalJSON implements json.Marshaler for serialization
func (cm *ContextManager) MarshalJSON() ([]byte, error) {
	return json.Marshal(map[string]any{
		"mode":         cm.mode,
		"token_budget": cm.tokenBudget,
		"token_count":  cm.tokenCount,
		"turns":        cm.turns,
		"summary":      cm.summary,
		"critical":     cm.critical,
	})
}
