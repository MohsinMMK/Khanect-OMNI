package agent

import (
	"strings"
	"sync"
	"time"

	"github.com/google/uuid"
)

// P0 Emergency Keywords - immediate escalation required
var p0EmergencyKeywords = []string{
	"chest pain",
	"heart attack",
	"can't breathe",
	"cannot breathe",
	"unconscious",
	"seizure",
	"stroke",
	"severe bleeding",
	"suicide",
	"self-harm",
	"killing myself",
	"want to die",
}

// Human request patterns - explicit requests for human help
var humanRequestPatterns = []string{
	"talk to human",
	"talk to reception",
	"talk to someone",
	"speak to human",
	"speak to reception",
	"speak to someone",
	"connect me to",
	"transfer me to",
	"human please",
	"real person",
	"someone else",
	"help me",
	"agent please",
	"customer service",
	"representative",
}

// Confidence thresholds for escalation decisions
const (
	ConfidenceThresholdHigh   = 0.9
	ConfidenceThresholdMedium = 0.7
	ConfidenceThresholdLow    = 0.5
)

// EscalationReason represents the reason for escalation
type EscalationReason string

const (
	EscalationP0Emergency     EscalationReason = "p0_emergency"
	EscalationLowConfidence   EscalationReason = "low_confidence"
	EscalationFrustration     EscalationReason = "frustration"
	EscalationRepeatedFailure EscalationReason = "repeated_failure"
	EscalationSafetyAmbiguity EscalationReason = "safety_ambiguity"
	EscalationManualRequest   EscalationReason = "manual_request"
)

// EscalationTrigger contains information about why escalation was triggered
type EscalationTrigger struct {
	ShouldEscalate bool             `json:"should_escalate"`
	Reason         EscalationReason `json:"reason"`
	Confidence     float64          `json:"confidence"`
	Keyword        string           `json:"keyword,omitempty"`
	Message        string           `json:"message,omitempty"`
}

// CheckP0Emergency checks if the text contains P0 emergency keywords
// Returns an escalation trigger if a keyword is found, nil otherwise
func CheckP0Emergency(text string) *EscalationTrigger {
	lowerText := strings.ToLower(text)
	for _, keyword := range p0EmergencyKeywords {
		if strings.Contains(lowerText, keyword) {
			return &EscalationTrigger{
				ShouldEscalate: true,
				Reason:         EscalationP0Emergency,
				Confidence:     1.0,
				Keyword:        keyword,
				Message:        "This sounds like a medical emergency. Please contact emergency services or visit the nearest hospital.",
			}
		}
	}
	return nil
}

// CheckExplicitHumanRequest checks if the user is explicitly requesting human help
// Returns an escalation trigger if a pattern is matched, nil otherwise
func CheckExplicitHumanRequest(text string) *EscalationTrigger {
	lowerText := strings.ToLower(text)
	for _, pattern := range humanRequestPatterns {
		if strings.Contains(lowerText, pattern) {
			return &EscalationTrigger{
				ShouldEscalate: true,
				Reason:         EscalationManualRequest,
				Confidence:     0.95,
				Message:        "I'll connect you with reception right away.",
			}
		}
	}
	return nil
}

// CheckLowConfidence checks if confidence is below thresholds requiring escalation
// Returns an escalation trigger if confidence is too low, nil otherwise
func CheckLowConfidence(confidence float64, turnCount int) *EscalationTrigger {
	// Escalate immediately if confidence is very low
	if confidence < ConfidenceThresholdLow {
		return &EscalationTrigger{
			ShouldEscalate: true,
			Reason:         EscalationLowConfidence,
			Confidence:     1.0 - confidence,
			Message:        "I'm not sure I understood correctly. Let me get you someone who can help.",
		}
	}

	// Escalate if medium-low confidence persists for multiple turns
	if confidence < ConfidenceThresholdMedium && turnCount >= 3 {
		return &EscalationTrigger{
			ShouldEscalate: true,
			Reason:         EscalationLowConfidence,
			Confidence:     0.7,
			Message:        "I'm having trouble understanding. Would you like me to connect you with reception?",
		}
	}

	return nil
}

// SessionFailures tracks failure state for a single session
type SessionFailures struct {
	ConsecutiveFailures int
	LastFailureTime     time.Time
	TotalAttempts       int
	FrustrationSignals  []string
}

// FailureTracker tracks failures across sessions for frustration detection
type FailureTracker struct {
	mu              sync.RWMutex
	sessionFailures map[uuid.UUID]*SessionFailures
}

// NewFailureTracker creates a new FailureTracker
func NewFailureTracker() *FailureTracker {
	return &FailureTracker{
		sessionFailures: make(map[uuid.UUID]*SessionFailures),
	}
}

// TrackFailure records a failure for a session
func (ft *FailureTracker) TrackFailure(sessionID uuid.UUID, signal string) {
	ft.mu.Lock()
	defer ft.mu.Unlock()

	if ft.sessionFailures[sessionID] == nil {
		ft.sessionFailures[sessionID] = &SessionFailures{}
	}

	sf := ft.sessionFailures[sessionID]
	sf.ConsecutiveFailures++
	sf.TotalAttempts++
	sf.LastFailureTime = time.Now()
	if signal != "" {
		sf.FrustrationSignals = append(sf.FrustrationSignals, signal)
	}
}

// CheckFrustration checks if a session has reached frustration threshold (3+ consecutive failures)
// Returns an escalation trigger if frustrated, nil otherwise
func (ft *FailureTracker) CheckFrustration(sessionID uuid.UUID) *EscalationTrigger {
	ft.mu.RLock()
	defer ft.mu.RUnlock()

	sf := ft.sessionFailures[sessionID]
	if sf == nil {
		return nil
	}

	// Trigger on 3+ consecutive failures
	if sf.ConsecutiveFailures >= 3 {
		return &EscalationTrigger{
			ShouldEscalate: true,
			Reason:         EscalationFrustration,
			Confidence:     0.8,
			Message:        "I notice we're having trouble. Let me connect you with reception.",
		}
	}

	return nil
}

// ResetFailures clears the failure count for a session (call on successful interaction)
func (ft *FailureTracker) ResetFailures(sessionID uuid.UUID) {
	ft.mu.Lock()
	defer ft.mu.Unlock()

	if ft.sessionFailures[sessionID] != nil {
		ft.sessionFailures[sessionID].ConsecutiveFailures = 0
		ft.sessionFailures[sessionID].FrustrationSignals = []string{}
	}
}

// CleanupSession removes a session from tracking (prevent memory leaks)
func (ft *FailureTracker) CleanupSession(sessionID uuid.UUID) {
	ft.mu.Lock()
	defer ft.mu.Unlock()

	delete(ft.sessionFailures, sessionID)
}

// GetSessionStats returns failure stats for a session (for debugging/monitoring)
func (ft *FailureTracker) GetSessionStats(sessionID uuid.UUID) *SessionFailures {
	ft.mu.RLock()
	defer ft.mu.RUnlock()

	if sf, ok := ft.sessionFailures[sessionID]; ok {
		// Return a copy
		return &SessionFailures{
			ConsecutiveFailures: sf.ConsecutiveFailures,
			LastFailureTime:     sf.LastFailureTime,
			TotalAttempts:       sf.TotalAttempts,
			FrustrationSignals:  append([]string{}, sf.FrustrationSignals...),
		}
	}
	return nil
}
