package agent

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"backend/auditlog"
	"github.com/google/uuid"
)

// SessionState represents the current state of a voice session
type SessionState string

const (
	SessionStateConnecting        SessionState = "connecting"
	SessionStateAuthenticating    SessionState = "authenticating"
	SessionStateLanguageDetecting SessionState = "language_detecting"
	SessionStateListening         SessionState = "listening"
	SessionStateProcessing        SessionState = "processing"
	SessionStateResponding        SessionState = "responding"
	SessionStateEscalated         SessionState = "escalated"
	SessionStateCompleted         SessionState = "completed"
	SessionStateDisconnected      SessionState = "disconnected"
	SessionStateError             SessionState = "error"
)

// IsValid checks if the session state is valid
func (s SessionState) IsValid() bool {
	switch s {
	case SessionStateConnecting, SessionStateAuthenticating, SessionStateLanguageDetecting,
		SessionStateListening, SessionStateProcessing, SessionStateResponding,
		SessionStateEscalated, SessionStateCompleted, SessionStateDisconnected, SessionStateError:
		return true
	}
	return false
}

// IsTerminal returns true if the session has ended
func (s SessionState) IsTerminal() bool {
	return s == SessionStateCompleted || s == SessionStateDisconnected || s == SessionStateError || s == SessionStateEscalated
}

// Turn represents a single conversation turn
type Turn struct {
	Role      string    `json:"role"`      // "user", "assistant", "system"
	Content   string    `json:"content"`   // The message content
	Tokens    int       `json:"tokens"`    // Estimated token count
	Timestamp time.Time `json:"timestamp"` // When the turn occurred
}

// VoiceSession represents an in-app voice session
type VoiceSession struct {
	ID                   uuid.UUID       `json:"id"`
	SessionID            uuid.UUID       `json:"session_id"`
	TenantID             uuid.UUID       `json:"tenant_id"`
	UserID               string          `json:"user_id"`
	State                SessionState    `json:"state"`
	PreviousState        *SessionState   `json:"previous_state,omitempty"`
	Language             *string         `json:"language,omitempty"`
	LanguageConfidence   *float64        `json:"language_confidence,omitempty"`
	Intent               *string         `json:"intent,omitempty"`
	IntentConfidence     *float64        `json:"intent_confidence,omitempty"`
	TriageResult         json.RawMessage `json:"triage_result,omitempty"`
	TriageUrgency        *string         `json:"triage_urgency,omitempty"`
	BookingID            *uuid.UUID      `json:"booking_id,omitempty"`
	EmergencyFlag        bool            `json:"emergency_flag"`
	EmergencyTriggeredAt *time.Time      `json:"emergency_triggered_at,omitempty"`
	EscalatedAt          *time.Time      `json:"escalated_at,omitempty"`
	EscalationReason     *string         `json:"escalation_reason,omitempty"`
	EscalationKeyword    *string         `json:"escalation_keyword,omitempty"`
	ContextHistory       []Turn          `json:"context_history"`
	ContextSummary       *string         `json:"context_summary,omitempty"`
	TurnCount            int             `json:"turn_count"`
	TokenCount           int             `json:"token_count"`
	TokenBudget          int             `json:"token_budget"`
	AudioFormat          string          `json:"audio_format"`
	SampleRate           int             `json:"sample_rate"`
	ConnectedAt          *time.Time      `json:"connected_at,omitempty"`
	LastActivityAt       time.Time       `json:"last_activity_at"`
	DisconnectedAt       *time.Time      `json:"disconnected_at,omitempty"`
	ExpiresAt            time.Time       `json:"expires_at"`
	CorrelationID        string          `json:"correlation_id"`
	ClientInfo           json.RawMessage `json:"client_info,omitempty"`
	ConsentGiven         bool            `json:"consent_given"`
	ConsentRecordedAt    *time.Time      `json:"consent_recorded_at,omitempty"`
	ConsentPurpose       *string         `json:"consent_purpose,omitempty"`
	CreatedAt            time.Time       `json:"created_at"`
	UpdatedAt            time.Time       `json:"updated_at"`
}

// SessionConfig holds configuration for session management
type SessionConfig struct {
	DefaultTimeout   time.Duration `json:"default_timeout"`    // Default session timeout
	TokenBudgetVoice int           `json:"token_budget_voice"` // Token budget for voice sessions
	TokenBudgetChat  int           `json:"token_budget_chat"`  // Token budget for chat sessions
	MaxTurnsVoice    int           `json:"max_turns_voice"`    // Max turns for voice
	MaxTurnsChat     int           `json:"max_turns_chat"`     // Max turns for chat
}

// DefaultSessionConfig returns the default session configuration
func DefaultSessionConfig() SessionConfig {
	return SessionConfig{
		DefaultTimeout:   5 * time.Minute,
		TokenBudgetVoice: 4096,
		TokenBudgetChat:  8192,
		MaxTurnsVoice:    20,
		MaxTurnsChat:     50,
	}
}

// ValidStateTransitions defines allowed state transitions
var ValidStateTransitions = map[SessionState][]SessionState{
	SessionStateConnecting:        {SessionStateAuthenticating, SessionStateDisconnected, SessionStateError},
	SessionStateAuthenticating:    {SessionStateLanguageDetecting, SessionStateDisconnected, SessionStateError},
	SessionStateLanguageDetecting: {SessionStateListening, SessionStateDisconnected, SessionStateError},
	SessionStateListening:         {SessionStateProcessing, SessionStateEscalated, SessionStateDisconnected, SessionStateError},
	SessionStateProcessing:        {SessionStateResponding, SessionStateEscalated, SessionStateDisconnected, SessionStateError},
	SessionStateResponding:        {SessionStateListening, SessionStateEscalated, SessionStateCompleted, SessionStateDisconnected, SessionStateError},
	SessionStateEscalated:         {SessionStateDisconnected, SessionStateCompleted},
	SessionStateCompleted:         {},
	SessionStateDisconnected:      {},
	SessionStateError:             {SessionStateDisconnected, SessionStateEscalated},
}

// CanTransition checks if a state transition is valid
func CanTransition(from, to SessionState) bool {
	if from == to {
		return true // Allow staying in same state for updates
	}
	allowed, ok := ValidStateTransitions[from]
	if !ok {
		return false
	}
	for _, state := range allowed {
		if state == to {
			return true
		}
	}
	return false
}

// VoiceSessionManager handles voice session lifecycle
type VoiceSessionManager struct {
	repo        *Repository
	config      SessionConfig
	auditLogger *auditlog.Logger
}

// NewVoiceSessionManager creates a new session manager
func NewVoiceSessionManager(repo *Repository) *VoiceSessionManager {
	return &VoiceSessionManager{
		repo:   repo,
		config: DefaultSessionConfig(),
	}
}

// WithAuditLogger returns a manager with an audit logger attached
func (m *VoiceSessionManager) WithAuditLogger(logger *auditlog.Logger) *VoiceSessionManager {
	m.auditLogger = logger
	return m
}

// WithConfig returns a manager with custom config
func (m *VoiceSessionManager) WithConfig(config SessionConfig) *VoiceSessionManager {
	return &VoiceSessionManager{
		repo:   m.repo,
		config: config,
	}
}

// CreateSession creates a new voice session
func (m *VoiceSessionManager) CreateSession(ctx context.Context, tenantID uuid.UUID, userID, correlationID string, clientInfo json.RawMessage) (*VoiceSession, error) {
	now := time.Now().UTC()
	session := &VoiceSession{
		ID:             uuid.New(),
		SessionID:      uuid.New(),
		TenantID:       tenantID,
		UserID:         userID,
		State:          SessionStateConnecting,
		EmergencyFlag:  false,
		ContextHistory: []Turn{},
		TokenBudget:    m.config.TokenBudgetVoice,
		AudioFormat:    "opus",
		SampleRate:     16000,
		LastActivityAt: now,
		ExpiresAt:      now.Add(m.config.DefaultTimeout),
		CorrelationID:  correlationID,
		ClientInfo:     clientInfo,
		CreatedAt:      now,
		UpdatedAt:      now,
	}

	if err := m.repo.CreateVoiceSession(ctx, session); err != nil {
		return nil, fmt.Errorf("create voice session: %w", err)
	}

	return session, nil
}

// GetSession retrieves a session by its session ID.
//
// It is not tenant-scoped and is only for internal callers that already own
// the session (the LiveKit agent worker). Request handlers acting on a
// caller-supplied session ID must use GetSessionForTenant.
func (m *VoiceSessionManager) GetSession(ctx context.Context, sessionID uuid.UUID) (*VoiceSession, error) {
	session, err := m.repo.GetVoiceSessionBySessionID(ctx, sessionID)
	if err != nil {
		return nil, fmt.Errorf("get voice session: %w", err)
	}
	if session == nil {
		return nil, nil
	}

	if isSessionExpired(session) {
		// Auto-transition to disconnected
		if err := m.CleanupSession(ctx, sessionID, "session_expired"); err != nil {
			return nil, fmt.Errorf("cleanup expired session: %w", err)
		}
		session.State = SessionStateDisconnected
	}

	return session, nil
}

// GetSessionForTenant retrieves a session only if it belongs to tenantID.
// Sessions of other tenants are reported as not found (nil, nil).
func (m *VoiceSessionManager) GetSessionForTenant(ctx context.Context, tenantID, sessionID uuid.UUID) (*VoiceSession, error) {
	session, err := m.repo.GetVoiceSessionForTenant(ctx, tenantID, sessionID)
	if err != nil {
		return nil, fmt.Errorf("get voice session: %w", err)
	}
	if session == nil {
		return nil, nil
	}

	if isSessionExpired(session) {
		if err := m.CleanupSessionForTenant(ctx, tenantID, sessionID, "session_expired"); err != nil {
			return nil, fmt.Errorf("cleanup expired session: %w", err)
		}
		session.State = SessionStateDisconnected
	}

	return session, nil
}

// isSessionExpired reports whether a live session has passed its expiry.
func isSessionExpired(session *VoiceSession) bool {
	return !session.State.IsTerminal() && time.Now().After(session.ExpiresAt)
}

// UpdateSessionState updates the session state with validation
func (m *VoiceSessionManager) UpdateSessionState(ctx context.Context, sessionID uuid.UUID, newState SessionState) error {
	session, err := m.GetSession(ctx, sessionID)
	if err != nil {
		return err
	}
	if session == nil {
		return fmt.Errorf("session not found: %s", sessionID)
	}

	if !CanTransition(session.State, newState) {
		return fmt.Errorf("invalid state transition from %s to %s", session.State, newState)
	}

	now := time.Now().UTC()
	updates := map[string]any{
		"state":            newState,
		"previous_state":   session.State,
		"updated_at":       now,
		"last_activity_at": now,
	}

	// Update expires_at on activity
	updates["expires_at"] = now.Add(m.config.DefaultTimeout)

	// Track connected time
	if newState == SessionStateListening && session.ConnectedAt == nil {
		updates["connected_at"] = now
	}

	// Track disconnected time
	if newState.IsTerminal() {
		updates["disconnected_at"] = now
	}

	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// SetEmergencyFlag sets the emergency flag (can only be set, never unset)
func (m *VoiceSessionManager) SetEmergencyFlag(ctx context.Context, sessionID uuid.UUID, reason string) error {
	now := time.Now().UTC()
	updates := map[string]any{
		"emergency_flag":         true,
		"emergency_triggered_at": now,
		"escalation_reason":      reason,
		"updated_at":             now,
		"last_activity_at":       now,
		"expires_at":             now.Add(m.config.DefaultTimeout),
	}

	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// EscalateSession escalates a voice session to human support.
// It updates the session state, records escalation metadata, writes an audit log,
// and optionally notifies any connected listeners.
func (m *VoiceSessionManager) EscalateSession(ctx context.Context, sessionID uuid.UUID, reason string, keyword string) error {
	session, err := m.GetSession(ctx, sessionID)
	if err != nil {
		return err
	}
	if session == nil {
		return fmt.Errorf("session not found: %s", sessionID)
	}

	if session.State == SessionStateConnecting || session.State.IsTerminal() {
		return fmt.Errorf("cannot escalate session in %s state", session.State)
	}

	now := time.Now().UTC()
	updates := map[string]any{
		"state":              SessionStateEscalated,
		"previous_state":     session.State,
		"escalated_at":       now,
		"escalation_reason":  reason,
		"escalation_keyword": keyword,
		"updated_at":         now,
		"last_activity_at":   now,
		"expires_at":         now.Add(m.config.DefaultTimeout),
	}

	if err := m.repo.UpdateVoiceSession(ctx, sessionID, updates); err != nil {
		return fmt.Errorf("update voice session for escalation: %w", err)
	}

	if m.auditLogger != nil {
		_ = m.auditLogger.LogCreate(ctx, "VOICE_ESCALATION", "voice_session", sessionID, map[string]any{
			"tenant_id":    session.TenantID,
			"user_id":      session.UserID,
			"reason":       reason,
			"keyword":      keyword,
			"escalated_at": now,
		})
	}

	return nil
}

// AddTurn adds a conversation turn to the session
func (m *VoiceSessionManager) AddTurn(ctx context.Context, sessionID uuid.UUID, turn Turn) error {
	session, err := m.GetSession(ctx, sessionID)
	if err != nil {
		return err
	}
	if session == nil {
		return fmt.Errorf("session not found: %s", sessionID)
	}

	// Add turn to history
	history := append(session.ContextHistory, turn)
	turnCount := len(history)
	tokenCount := session.TokenCount + turn.Tokens

	now := time.Now().UTC()
	updates := map[string]any{
		"context_history":  history,
		"turn_count":       turnCount,
		"token_count":      tokenCount,
		"updated_at":       now,
		"last_activity_at": now,
		"expires_at":       now.Add(m.config.DefaultTimeout),
	}

	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// UpdateContextSummary sets the summarized context
func (m *VoiceSessionManager) UpdateContextSummary(ctx context.Context, sessionID uuid.UUID, summary string, remainingTurns []Turn, tokenCount int) error {
	now := time.Now().UTC()
	updates := map[string]any{
		"context_summary":  summary,
		"context_history":  remainingTurns,
		"token_count":      tokenCount,
		"updated_at":       now,
		"last_activity_at": now,
		"expires_at":       now.Add(m.config.DefaultTimeout),
	}

	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// SetTriageResult stores triage results
func (m *VoiceSessionManager) SetTriageResult(ctx context.Context, sessionID uuid.UUID, result json.RawMessage, urgency string) error {
	now := time.Now().UTC()
	updates := map[string]any{
		"triage_result":    result,
		"triage_urgency":   urgency,
		"updated_at":       now,
		"last_activity_at": now,
		"expires_at":       now.Add(m.config.DefaultTimeout),
	}

	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// SetBookingID associates a booking with the session
func (m *VoiceSessionManager) SetBookingID(ctx context.Context, sessionID uuid.UUID, bookingID uuid.UUID) error {
	now := time.Now().UTC()
	updates := map[string]any{
		"booking_id":       bookingID,
		"updated_at":       now,
		"last_activity_at": now,
		"expires_at":       now.Add(m.config.DefaultTimeout),
	}

	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// SetLanguage sets the detected language
func (m *VoiceSessionManager) SetLanguage(ctx context.Context, sessionID uuid.UUID, language string, confidence float64) error {
	now := time.Now().UTC()
	updates := map[string]any{
		"language":            language,
		"language_confidence": confidence,
		"updated_at":          now,
		"last_activity_at":    now,
		"expires_at":          now.Add(m.config.DefaultTimeout),
	}

	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// RecordConsent records DPDP consent for a voice session
func (m *VoiceSessionManager) RecordConsent(ctx context.Context, sessionID uuid.UUID, given bool, purpose string) error {
	now := time.Now().UTC()
	updates := map[string]any{
		"consent_given":       given,
		"consent_recorded_at": now,
		"consent_purpose":     purpose,
		"updated_at":          now,
		"last_activity_at":    now,
		"expires_at":          now.Add(m.config.DefaultTimeout),
	}
	return m.repo.UpdateVoiceSession(ctx, sessionID, updates)
}

// CleanupSession marks a session as disconnected (not tenant-scoped; see GetSession).
func (m *VoiceSessionManager) CleanupSession(ctx context.Context, sessionID uuid.UUID, reason string) error {
	return m.repo.UpdateVoiceSession(ctx, sessionID, cleanupUpdates(reason))
}

// CleanupSessionForTenant marks a session as disconnected only if it belongs to tenantID.
func (m *VoiceSessionManager) CleanupSessionForTenant(ctx context.Context, tenantID, sessionID uuid.UUID, reason string) error {
	return m.repo.UpdateVoiceSessionForTenant(ctx, tenantID, sessionID, cleanupUpdates(reason))
}

func cleanupUpdates(reason string) map[string]any {
	now := time.Now().UTC()
	updates := map[string]any{
		"state":            SessionStateDisconnected,
		"disconnected_at":  now,
		"updated_at":       now,
		"last_activity_at": now,
	}
	if reason != "" {
		updates["escalation_reason"] = reason
	}
	return updates
}

// ExpireOldSessions finds and disconnects expired sessions
func (m *VoiceSessionManager) ExpireOldSessions(ctx context.Context) (int, error) {
	return m.repo.ExpireVoiceSessions(ctx, time.Now().UTC())
}

// ListActiveSessions lists all non-terminal sessions for a tenant
func (m *VoiceSessionManager) ListActiveSessions(ctx context.Context, tenantID uuid.UUID, limit int) ([]VoiceSession, error) {
	if limit <= 0 || limit > 100 {
		limit = 25
	}
	return m.repo.ListActiveVoiceSessions(ctx, tenantID, limit)
}

// Repository methods for voice sessions

// CreateVoiceSession creates a new voice session record
func (r *Repository) CreateVoiceSession(ctx context.Context, session *VoiceSession) error {
	contextHistoryJSON, err := json.Marshal(session.ContextHistory)
	if err != nil {
		return fmt.Errorf("marshal context history: %w", err)
	}

	query := `
		INSERT INTO voice_sessions (
			id, session_id, tenant_id, user_id, state, language, intent,
			triage_result, triage_urgency, booking_id, emergency_flag,
			escalated_at, escalation_reason, escalation_keyword,
			context_history, turn_count, token_count, token_budget,
			audio_format, sample_rate, connected_at, last_activity_at, expires_at,
			correlation_id, client_info, consent_given, consent_recorded_at, consent_purpose,
			created_at, updated_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7,
			$8, $9, $10, $11,
			$12, $13, $14,
			$15, $16, $17, $18,
			$19, $20, $21, $22, $23,
			$24, $25, $26, $27, $28,
			$29, $30
		)
	`

	_, err = r.db.Exec(ctx, query,
		session.ID, session.SessionID, session.TenantID, session.UserID,
		session.State, session.Language, session.Intent,
		session.TriageResult, session.TriageUrgency, session.BookingID, session.EmergencyFlag,
		session.EscalatedAt, session.EscalationReason, session.EscalationKeyword,
		contextHistoryJSON, session.TurnCount, session.TokenCount, session.TokenBudget,
		session.AudioFormat, session.SampleRate, session.ConnectedAt, session.LastActivityAt, session.ExpiresAt,
		session.CorrelationID, session.ClientInfo, session.ConsentGiven, session.ConsentRecordedAt, session.ConsentPurpose,
		session.CreatedAt, session.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("create voice session: %w", err)
	}
	return nil
}

// voiceSessionSelectColumns is the column list scanVoiceSession expects.
const voiceSessionSelectColumns = `
		SELECT id, session_id, tenant_id, user_id, state, previous_state,
			language, language_confidence, intent, intent_confidence,
			triage_result, triage_urgency, booking_id,
			emergency_flag, emergency_triggered_at, escalated_at, escalation_reason, escalation_keyword,
			context_history, context_summary, turn_count, token_count, token_budget,
			audio_format, sample_rate, connected_at, last_activity_at, disconnected_at, expires_at,
			correlation_id, client_info, consent_given, consent_recorded_at, consent_purpose,
			created_at, updated_at
		FROM voice_sessions`

// GetVoiceSessionBySessionID retrieves a session by its session_id (not tenant-scoped).
func (r *Repository) GetVoiceSessionBySessionID(ctx context.Context, sessionID uuid.UUID) (*VoiceSession, error) {
	query := voiceSessionSelectColumns + `
		WHERE session_id = $1
	`

	return r.scanVoiceSession(r.db.QueryRow(ctx, query, sessionID))
}

// GetVoiceSessionForTenant retrieves a session by session_id within one tenant.
func (r *Repository) GetVoiceSessionForTenant(ctx context.Context, tenantID, sessionID uuid.UUID) (*VoiceSession, error) {
	query := voiceSessionSelectColumns + `
		WHERE session_id = $1 AND tenant_id = $2
	`

	return r.scanVoiceSession(r.db.QueryRow(ctx, query, sessionID, tenantID))
}

// UpdateVoiceSession updates specific fields of a session (not tenant-scoped).
func (r *Repository) UpdateVoiceSession(ctx context.Context, sessionID uuid.UUID, updates map[string]any) error {
	return r.updateVoiceSession(ctx, sessionID, nil, updates)
}

// UpdateVoiceSessionForTenant updates specific fields of a session within one tenant.
func (r *Repository) UpdateVoiceSessionForTenant(ctx context.Context, tenantID, sessionID uuid.UUID, updates map[string]any) error {
	return r.updateVoiceSession(ctx, sessionID, &tenantID, updates)
}

// updateVoiceSession builds the UPDATE; a non-nil tenantID adds a tenant_id filter.
func (r *Repository) updateVoiceSession(ctx context.Context, sessionID uuid.UUID, tenantID *uuid.UUID, updates map[string]any) error {
	if len(updates) == 0 {
		return nil
	}

	// Build dynamic query
	query := "UPDATE voice_sessions SET "
	args := []any{}
	i := 1

	for field, value := range updates {
		if i > 1 {
			query += ", "
		}
		query += fmt.Sprintf("%s = $%d", field, i)
		args = append(args, value)
		i++
	}

	query += fmt.Sprintf(" WHERE session_id = $%d", i)
	args = append(args, sessionID)
	if tenantID != nil {
		i++
		query += fmt.Sprintf(" AND tenant_id = $%d", i)
		args = append(args, *tenantID)
	}

	_, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("update voice session: %w", err)
	}
	return nil
}

// ExpireVoiceSessions marks expired sessions as disconnected
func (r *Repository) ExpireVoiceSessions(ctx context.Context, now time.Time) (int, error) {
	query := `
		UPDATE voice_sessions
		SET state = 'disconnected', 
		    disconnected_at = $1,
		    updated_at = $1
		WHERE state NOT IN ('completed', 'disconnected', 'error')
		  AND expires_at < $1
	`

	result, err := r.db.Exec(ctx, query, now)
	if err != nil {
		return 0, fmt.Errorf("expire voice sessions: %w", err)
	}

	return int(result.RowsAffected()), nil
}

// ListActiveVoiceSessions lists non-terminal sessions for a tenant
func (r *Repository) ListActiveVoiceSessions(ctx context.Context, tenantID uuid.UUID, limit int) ([]VoiceSession, error) {
	query := `
		SELECT id, session_id, tenant_id, user_id, state, previous_state,
			language, language_confidence, intent, intent_confidence,
			triage_result, triage_urgency, booking_id,
			emergency_flag, emergency_triggered_at, escalated_at, escalation_reason, escalation_keyword,
			context_history, context_summary, turn_count, token_count, token_budget,
			audio_format, sample_rate, connected_at, last_activity_at, disconnected_at, expires_at,
			correlation_id, client_info, consent_given, consent_recorded_at, consent_purpose,
			created_at, updated_at
		FROM voice_sessions
		WHERE tenant_id = $1
		  AND state NOT IN ('completed', 'disconnected', 'error')
		ORDER BY last_activity_at DESC
		LIMIT $2
	`

	rows, err := r.db.Query(ctx, query, tenantID, limit)
	if err != nil {
		return nil, fmt.Errorf("list active voice sessions: %w", err)
	}
	defer rows.Close()

	var sessions []VoiceSession
	for rows.Next() {
		session, err := r.scanVoiceSession(rows)
		if err != nil {
			return nil, err
		}
		sessions = append(sessions, *session)
	}
	return sessions, nil
}

// ListEscalatedSessions lists recently escalated sessions for a tenant
func (r *Repository) ListEscalatedSessions(ctx context.Context, tenantID uuid.UUID, limit int) ([]VoiceSession, error) {
	if limit <= 0 || limit > 100 {
		limit = 25
	}

	query := `
		SELECT id, session_id, tenant_id, user_id, state, previous_state,
			language, language_confidence, intent, intent_confidence,
			triage_result, triage_urgency, booking_id,
			emergency_flag, emergency_triggered_at, escalated_at, escalation_reason, escalation_keyword,
			context_history, context_summary, turn_count, token_count, token_budget,
			audio_format, sample_rate, connected_at, last_activity_at, disconnected_at, expires_at,
			correlation_id, client_info, consent_given, consent_recorded_at, consent_purpose,
			created_at, updated_at
		FROM voice_sessions
		WHERE tenant_id = $1
		  AND escalated_at IS NOT NULL
		ORDER BY escalated_at DESC
		LIMIT $2
	`

	rows, err := r.db.Query(ctx, query, tenantID, limit)
	if err != nil {
		return nil, fmt.Errorf("list escalated sessions: %w", err)
	}
	defer rows.Close()

	var sessions []VoiceSession
	for rows.Next() {
		session, err := r.scanVoiceSession(rows)
		if err != nil {
			return nil, err
		}
		sessions = append(sessions, *session)
	}
	return sessions, nil
}

// scanVoiceSession scans a voice session from a row
func (r *Repository) scanVoiceSession(scanner interface{ Scan(dest ...any) error }) (*VoiceSession, error) {
	var session VoiceSession
	var (
		previousState        sql.Null[string]
		language             sql.Null[string]
		languageConfidence   sql.Null[float64]
		intent               sql.Null[string]
		intentConfidence     sql.Null[float64]
		triageUrgency        sql.Null[string]
		bookingID            sql.Null[string]
		emergencyTriggeredAt sql.Null[time.Time]
		escalatedAt          sql.Null[time.Time]
		escalationReason     sql.Null[string]
		escalationKeyword    sql.Null[string]
		contextSummary       sql.Null[string]
		connectedAt          sql.Null[time.Time]
		disconnectedAt       sql.Null[time.Time]
		consentRecordedAt    sql.Null[time.Time]
		consentPurpose       sql.Null[string]
	)

	contextHistoryJSON := json.RawMessage("[]")
	clientInfoJSON := json.RawMessage("{}")

	err := scanner.Scan(
		&session.ID, &session.SessionID, &session.TenantID, &session.UserID,
		&session.State, &previousState,
		&language, &languageConfidence, &intent, &intentConfidence,
		&session.TriageResult, &triageUrgency, &bookingID,
		&session.EmergencyFlag, &emergencyTriggeredAt, &escalatedAt, &escalationReason, &escalationKeyword,
		&contextHistoryJSON, &contextSummary, &session.TurnCount, &session.TokenCount, &session.TokenBudget,
		&session.AudioFormat, &session.SampleRate, &connectedAt, &session.LastActivityAt, &disconnectedAt, &session.ExpiresAt,
		&session.CorrelationID, &clientInfoJSON, &session.ConsentGiven, &consentRecordedAt, &consentPurpose,
		&session.CreatedAt, &session.UpdatedAt,
	)
	if err != nil {
		// Encore wraps the driver error, so compare with errors.Is, not ==.
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("scan voice session: %w", err)
	}

	// Set nullable fields
	if previousState.Valid {
		s := SessionState(previousState.V)
		session.PreviousState = &s
	}
	if language.Valid {
		session.Language = &language.V
	}
	if languageConfidence.Valid {
		session.LanguageConfidence = &languageConfidence.V
	}
	if intent.Valid {
		session.Intent = &intent.V
	}
	if intentConfidence.Valid {
		session.IntentConfidence = &intentConfidence.V
	}
	if triageUrgency.Valid {
		session.TriageUrgency = &triageUrgency.V
	}
	if bookingID.Valid {
		if id, err := uuid.Parse(bookingID.V); err == nil {
			session.BookingID = &id
		}
	}
	if emergencyTriggeredAt.Valid {
		session.EmergencyTriggeredAt = &emergencyTriggeredAt.V
	}
	if escalatedAt.Valid {
		session.EscalatedAt = &escalatedAt.V
	}
	if escalationReason.Valid {
		session.EscalationReason = &escalationReason.V
	}
	if escalationKeyword.Valid {
		session.EscalationKeyword = &escalationKeyword.V
	}
	if contextSummary.Valid {
		session.ContextSummary = &contextSummary.V
	}
	if connectedAt.Valid {
		session.ConnectedAt = &connectedAt.V
	}
	if disconnectedAt.Valid {
		session.DisconnectedAt = &disconnectedAt.V
	}
	if consentRecordedAt.Valid {
		session.ConsentRecordedAt = &consentRecordedAt.V
	}
	if consentPurpose.Valid {
		session.ConsentPurpose = &consentPurpose.V
	}

	// Parse JSON fields
	if len(contextHistoryJSON) > 0 {
		json.Unmarshal(contextHistoryJSON, &session.ContextHistory)
	}
	if len(clientInfoJSON) > 0 {
		session.ClientInfo = clientInfoJSON
	}

	return &session, nil
}
