// Package audit provides immutable audit trail functionality for Khanect.
// Phase 18 Implementation: Immutable Audit Trails
//
// Design principles:
// - Append-only: Audit events can only be created, never modified or deleted
// - Tamper-resistant: HMAC signatures verify event integrity
// - Immutable storage: Events are written to append-only storage
// - Queryable: Events can be queried but never modified
package audit

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// AuditEvent represents an immutable audit record.
// This struct is designed for append-only storage with tamper detection.
type AuditEvent struct {
	// Core identifiers
	ID       uuid.UUID `json:"id" db:"id"`
	TenantID uuid.UUID `json:"tenant_id" db:"tenant_id"`

	// Actor information
	ActorID   string `json:"actor_id" db:"actor_id"`     // User/Service ID who performed action
	ActorType string `json:"actor_type" db:"actor_type"` // user, service, system
	ActorRole string `json:"actor_role" db:"actor_role"` // admin, provider, staff, etc.

	// Action details
	Action       string          `json:"action" db:"action"`               // create, update, delete, view, export
	ResourceType string          `json:"resource_type" db:"resource_type"` // patient, appointment, billing, etc.
	ResourceID   string          `json:"resource_id" db:"resource_id"`     // ID of affected resource

	// Change tracking
	PreviousState json.RawMessage `json:"previous_state,omitempty" db:"previous_state"` // Before state (for updates)
	NewState      json.RawMessage `json:"new_state,omitempty" db:"new_state"`           // After state
	Changes       json.RawMessage `json:"changes,omitempty" db:"changes"`               // Diff of changes

	// Context
	Timestamp   time.Time `json:"timestamp" db:"timestamp"`     // When action occurred
	IPAddress   string    `json:"ip_address" db:"ip_address"`   // Client IP
	UserAgent   string    `json:"user_agent" db:"user_agent"`   // Client user agent
	RequestID   string    `json:"request_id" db:"request_id"`   // Correlation ID
	SessionID   string    `json:"session_id" db:"session_id"`   // Session identifier
	Endpoint    string    `json:"endpoint" db:"endpoint"`       // API endpoint accessed
	HTTPMethod  string    `json:"http_method" db:"http_method"` // HTTP method

	// Compliance
	ConsentID     string `json:"consent_id,omitempty" db:"consent_id"`         // Related consent (for ABDM)
	DataRetention string `json:"data_retention" db:"data_retention"`           // retention policy
	PHIInvolved   bool   `json:"phi_involved" db:"phi_involved"`               // Whether PHI was accessed
	ABDMEvent     bool   `json:"abdm_event" db:"abdm_event"`                   // Whether this is an ABDM event
	ABDMTransactionID string `json:"abdm_transaction_id,omitempty" db:"abdm_transaction_id"`

	// Integrity verification (populated on write)
	Signature   string    `json:"signature" db:"signature"`     // HMAC-SHA256 signature
	SignatureKeyID string `json:"signature_key_id" db:"signature_key_id"` // Key used for signing
	ChainHash   string    `json:"chain_hash" db:"chain_hash"`   // Hash chain for sequence verification
}

// EventAction represents the type of audit action.
type EventAction string

const (
	ActionCreate EventAction = "CREATE"
	ActionUpdate EventAction = "UPDATE"
	ActionDelete EventAction = "DELETE"
	ActionView   EventAction = "VIEW"
	ActionExport EventAction = "EXPORT"
	ActionShare  EventAction = "SHARE"
	ActionLogin  EventAction = "LOGIN"
	ActionLogout EventAction = "LOGOUT"
	ActionSearch EventAction = "SEARCH"
	ActionPrint  EventAction = "PRINT"
	ActionDownload EventAction = "DOWNLOAD"
	ActionConsentGrant  EventAction = "CONSENT_GRANT"
	ActionConsentRevoke EventAction = "CONSENT_REVOKE"
	ActionConsentCheck  EventAction = "CONSENT_CHECK"
)

// ResourceType represents the type of resource being audited.
type ResourceType string

const (
	ResourcePatient     ResourceType = "PATIENT"
	ResourceAppointment ResourceType = "APPOINTMENT"
	ResourceBilling     ResourceType = "BILLING"
	ResourceInvoice     ResourceType = "INVOICE"
	ResourcePayment     ResourceType = "PAYMENT"
	ResourceInsurance   ResourceType = "INSURANCE"
	ResourceDocument    ResourceType = "DOCUMENT"
	ResourceUser        ResourceType = "USER"
	ResourceTask        ResourceType = "TASK"
	ResourceInventory   ResourceType = "INVENTORY"
	ResourcePrescription ResourceType = "PRESCRIPTION"
	ResourceLabResult   ResourceType = "LAB_RESULT"
	ResourceConsent     ResourceType = "CONSENT"
	ResourceABDM        ResourceType = "ABDM"
)

// ActorType represents the type of actor performing the action.
type ActorType string

const (
	ActorUser    ActorType = "USER"
	ActorService ActorType = "SERVICE"
	ActorSystem  ActorType = "SYSTEM"
	ActorAgent   ActorType = "AGENT"
)

// CalculateSignature computes the HMAC-SHA256 signature for the audit event.
// The signature is computed over the canonical JSON representation of the event
// excluding the Signature and ChainHash fields themselves.
func (e *AuditEvent) CalculateSignature(secretKey []byte) (string, error) {
	// Create a copy without signature fields for canonical representation
	signable := struct {
		ID                uuid.UUID       `json:"id"`
		TenantID          uuid.UUID       `json:"tenant_id"`
		ActorID           string          `json:"actor_id"`
		ActorType         string          `json:"actor_type"`
		ActorRole         string          `json:"actor_role"`
		Action            string          `json:"action"`
		ResourceType      string          `json:"resource_type"`
		ResourceID        string          `json:"resource_id"`
		PreviousState     json.RawMessage `json:"previous_state,omitempty"`
		NewState          json.RawMessage `json:"new_state,omitempty"`
		Changes           json.RawMessage `json:"changes,omitempty"`
		Timestamp         time.Time       `json:"timestamp"`
		IPAddress         string          `json:"ip_address"`
		UserAgent         string          `json:"user_agent"`
		RequestID         string          `json:"request_id"`
		SessionID         string          `json:"session_id"`
		Endpoint          string          `json:"endpoint"`
		HTTPMethod        string          `json:"http_method"`
		ConsentID         string          `json:"consent_id,omitempty"`
		DataRetention     string          `json:"data_retention"`
		PHIInvolved       bool            `json:"phi_involved"`
		ABDMEvent         bool            `json:"abdm_event"`
		ABDMTransactionID string          `json:"abdm_transaction_id,omitempty"`
	}{
		ID:                e.ID,
		TenantID:          e.TenantID,
		ActorID:           e.ActorID,
		ActorType:         e.ActorType,
		ActorRole:         e.ActorRole,
		Action:            e.Action,
		ResourceType:      e.ResourceType,
		ResourceID:        e.ResourceID,
		PreviousState:     e.PreviousState,
		NewState:          e.NewState,
		Changes:           e.Changes,
		Timestamp:         e.Timestamp,
		IPAddress:         e.IPAddress,
		UserAgent:         e.UserAgent,
		RequestID:         e.RequestID,
		SessionID:         e.SessionID,
		Endpoint:          e.Endpoint,
		HTTPMethod:        e.HTTPMethod,
		ConsentID:         e.ConsentID,
		DataRetention:     e.DataRetention,
		PHIInvolved:       e.PHIInvolved,
		ABDMEvent:         e.ABDMEvent,
		ABDMTransactionID: e.ABDMTransactionID,
	}

	// Marshal to canonical JSON
	data, err := json.Marshal(signable)
	if err != nil {
		return "", fmt.Errorf("failed to marshal audit event: %w", err)
	}

	// Compute HMAC
	h := hmac.New(sha256.New, secretKey)
	h.Write(data)
	return hex.EncodeToString(h.Sum(nil)), nil
}

// VerifySignature verifies the HMAC signature of the audit event.
func (e *AuditEvent) VerifySignature(secretKey []byte) (bool, error) {
	expected, err := e.CalculateSignature(secretKey)
	if err != nil {
		return false, err
	}
	return hmac.Equal([]byte(e.Signature), []byte(expected)), nil
}

// CalculateChainHash computes the chain hash including the previous event's hash.
// This creates a tamper-evident chain of audit events.
func (e *AuditEvent) CalculateChainHash(previousChainHash string) string {
	h := sha256.New()
	h.Write([]byte(e.ID.String()))
	h.Write([]byte(e.Timestamp.Format(time.RFC3339Nano)))
	h.Write([]byte(e.Signature))
	h.Write([]byte(previousChainHash))
	return hex.EncodeToString(h.Sum(nil))
}

// ToJSON returns the audit event as JSON bytes.
func (e *AuditEvent) ToJSON() ([]byte, error) {
	return json.MarshalIndent(e, "", "  ")
}

// RedactSensitive returns a redacted version of the audit event for logging.
func (e *AuditEvent) RedactSensitive() *AuditEvent {
	redacted := *e
	// Redact any PII in previous/new state
	redacted.PreviousState = []byte("[REDACTED]")
	redacted.NewState = []byte("[REDACTED]")
	redacted.Changes = []byte("[REDACTED]")
	return &redacted
}

// QueryFilters represents filters for querying audit events.
type QueryFilters struct {
	TenantID     uuid.UUID
	ActorID      string
	Action       EventAction
	ResourceType ResourceType
	ResourceID   string
	StartTime    time.Time
	EndTime      time.Time
	PHIInvolved  *bool
	ABDMEvent    *bool
	Limit        int
	Offset       int
}

// QueryResult represents the result of an audit query.
type QueryResult struct {
	Events []AuditEvent
	Total  int
	HasMore bool
}

// RetentionPolicy defines data retention rules for audit events.
type RetentionPolicy struct {
	TenantID        uuid.UUID
	StandardEvents  time.Duration // Standard audit retention
	PHIEvents       time.Duration // PHI-related events retention (longer)
	ABDMEvents      time.Duration // ABDM events (longest - regulatory)
	SystemEvents    time.Duration // System-generated events
}

// DefaultRetentionPolicy returns the default retention policy.
func DefaultRetentionPolicy() RetentionPolicy {
	return RetentionPolicy{
		StandardEvents: 365 * 24 * time.Hour,    // 1 year
		PHIEvents:      7 * 365 * 24 * time.Hour, // 7 years (HIPAA)
		ABDMEvents:     10 * 365 * 24 * time.Hour, // 10 years (ABDM)
		SystemEvents:   90 * 24 * time.Hour,      // 90 days
	}
}
