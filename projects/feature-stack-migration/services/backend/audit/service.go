// Package audit provides audit trail services for Khanect.
// Phase 18 Implementation: Audit Event Service
package audit

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"os"
	"time"

	"github.com/google/uuid"
)

// Service provides high-level audit operations.
type Service struct {
	repo      *Repository
	secretKey []byte
	keyID     string
}

// NewService creates a new audit service.
func NewService(repo *Repository) (*Service, error) {
	// Load signing key from environment or generate
	secretKey := os.Getenv("AUDIT_SIGNING_KEY")
	if secretKey == "" {
		// For development, generate a temporary key
		// In production, this should fail hard
		key := make([]byte, 32)
		if _, err := rand.Read(key); err != nil {
			return nil, fmt.Errorf("failed to generate audit signing key: %w", err)
		}
		secretKey = string(key)
	}

	keyID := os.Getenv("AUDIT_KEY_ID")
	if keyID == "" {
		keyID = "key-1"
	}

	return &Service{
		repo:      repo,
		secretKey: []byte(secretKey),
		keyID:     keyID,
	}, nil
}

// EmitOptions provides optional parameters for audit event emission.
type EmitOptions struct {
	IPAddress   string
	UserAgent   string
	RequestID   string
	SessionID   string
	Endpoint    string
	HTTPMethod  string
	ConsentID   string
	ABDMTransactionID string
}

// Emit creates and stores an audit event.
// This is the primary method for recording auditable actions.
func (s *Service) Emit(ctx context.Context, tenantID, actorID, actorType, actorRole string,
	action EventAction, resourceType ResourceType, resourceID string,
	previousState, newState interface{}, opts EmitOptions) (*AuditEvent, error) {

	// Serialize states
	var prevJSON, newJSON, changesJSON json.RawMessage
	var err error

	if previousState != nil {
		prevJSON, err = json.Marshal(previousState)
		if err != nil {
			return nil, fmt.Errorf("failed to marshal previous state: %w", err)
		}
	}

	if newState != nil {
		newJSON, err = json.Marshal(newState)
		if err != nil {
			return nil, fmt.Errorf("failed to marshal new state: %w", err)
		}
	}

	// Calculate changes (simple diff for JSON objects)
	if previousState != nil && newState != nil {
		changesJSON, err = calculateChanges(prevJSON, newJSON)
		if err != nil {
			// Non-fatal: continue without changes
			changesJSON = nil
		}
	}

	// Determine data retention policy
	dataRetention := "standard"
	phiInvolved := s.detectPHI(resourceType, prevJSON, newJSON)
	abdmEvent := false

	if phiInvolved {
		dataRetention = "phi"
	}
	if resourceType == ResourceABDM {
		dataRetention = "abdm"
		abdmEvent = true
	}
	if actorType == string(ActorSystem) {
		dataRetention = "system"
	}

	// Parse UUIDs
	tenantUUID, err := uuid.Parse(tenantID)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant ID: %w", err)
	}

	// Get previous chain hash for integrity
	previousChainHash, err := s.repo.GetChainHash(ctx, tenantUUID)
	if err != nil {
		return nil, fmt.Errorf("failed to get chain hash: %w", err)
	}

	// Create audit event
	event := &AuditEvent{
		ID:                uuid.New(),
		TenantID:          tenantUUID,
		ActorID:           actorID,
		ActorType:         actorType,
		ActorRole:         actorRole,
		Action:            string(action),
		ResourceType:      string(resourceType),
		ResourceID:        resourceID,
		PreviousState:     prevJSON,
		NewState:          newJSON,
		Changes:           changesJSON,
		Timestamp:         time.Now().UTC(),
		IPAddress:         opts.IPAddress,
		UserAgent:         opts.UserAgent,
		RequestID:         opts.RequestID,
		SessionID:         opts.SessionID,
		Endpoint:          opts.Endpoint,
		HTTPMethod:        opts.HTTPMethod,
		ConsentID:         opts.ConsentID,
		DataRetention:     dataRetention,
		PHIInvolved:       phiInvolved,
		ABDMEvent:         abdmEvent,
		ABDMTransactionID: opts.ABDMTransactionID,
		SignatureKeyID:    s.keyID,
	}

	// Calculate signature
	signature, err := event.CalculateSignature(s.secretKey)
	if err != nil {
		return nil, fmt.Errorf("failed to calculate signature: %w", err)
	}
	event.Signature = signature

	// Calculate chain hash
	event.ChainHash = event.CalculateChainHash(previousChainHash)

	// Store event
	if err := s.repo.Insert(ctx, event); err != nil {
		return nil, fmt.Errorf("failed to insert audit event: %w", err)
	}

	return event, nil
}

// EmitCreate records a resource creation event.
func (s *Service) EmitCreate(ctx context.Context, tenantID, actorID, actorRole string,
	resourceType ResourceType, resourceID string, newState interface{}, opts EmitOptions) (*AuditEvent, error) {
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionCreate, resourceType, resourceID, nil, newState, opts)
}

// EmitUpdate records a resource update event.
func (s *Service) EmitUpdate(ctx context.Context, tenantID, actorID, actorRole string,
	resourceType ResourceType, resourceID string, previousState, newState interface{}, opts EmitOptions) (*AuditEvent, error) {
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionUpdate, resourceType, resourceID, previousState, newState, opts)
}

// EmitDelete records a resource deletion event.
func (s *Service) EmitDelete(ctx context.Context, tenantID, actorID, actorRole string,
	resourceType ResourceType, resourceID string, previousState interface{}, opts EmitOptions) (*AuditEvent, error) {
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionDelete, resourceType, resourceID, previousState, nil, opts)
}

// EmitView records a resource view/access event.
func (s *Service) EmitView(ctx context.Context, tenantID, actorID, actorRole string,
	resourceType ResourceType, resourceID string, opts EmitOptions) (*AuditEvent, error) {
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionView, resourceType, resourceID, nil, nil, opts)
}

// EmitExport records a data export event.
func (s *Service) EmitExport(ctx context.Context, tenantID, actorID, actorRole string,
	resourceType ResourceType, opts EmitOptions) (*AuditEvent, error) {
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionExport, resourceType, "*", nil, nil, opts)
}

// EmitConsentGrant records a consent grant event.
func (s *Service) EmitConsentGrant(ctx context.Context, tenantID, actorID, actorRole, consentID string,
	opts EmitOptions) (*AuditEvent, error) {
	opts.ConsentID = consentID
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionConsentGrant, ResourceConsent, consentID, nil, nil, opts)
}

// EmitConsentRevoke records a consent revocation event.
func (s *Service) EmitConsentRevoke(ctx context.Context, tenantID, actorID, actorRole, consentID string,
	opts EmitOptions) (*AuditEvent, error) {
	opts.ConsentID = consentID
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionConsentRevoke, ResourceConsent, consentID, nil, nil, opts)
}

// EmitLogin records a user login event.
func (s *Service) EmitLogin(ctx context.Context, tenantID, actorID, actorRole string, opts EmitOptions) (*AuditEvent, error) {
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionLogin, ResourceUser, actorID, nil, nil, opts)
}

// EmitLogout records a user logout event.
func (s *Service) EmitLogout(ctx context.Context, tenantID, actorID, actorRole string, opts EmitOptions) (*AuditEvent, error) {
	return s.Emit(ctx, tenantID, actorID, string(ActorUser), actorRole,
		ActionLogout, ResourceUser, actorID, nil, nil, opts)
}

// Query retrieves audit events matching the filters.
func (s *Service) Query(ctx context.Context, filters QueryFilters) (*QueryResult, error) {
	return s.repo.Query(ctx, filters)
}

// GetResourceHistory retrieves the audit history for a specific resource.
func (s *Service) GetResourceHistory(ctx context.Context, tenantID uuid.UUID, resourceType ResourceType, resourceID string) ([]AuditEvent, error) {
	return s.repo.GetResourceHistory(ctx, tenantID, resourceType, resourceID)
}

// GetActorActivity retrieves activity for a specific actor in a time range.
func (s *Service) GetActorActivity(ctx context.Context, tenantID uuid.UUID, actorID string, start, end time.Time) ([]AuditEvent, error) {
	return s.repo.GetActorActivity(ctx, tenantID, actorID, start, end)
}

// VerifyIntegrity checks the integrity of audit events in a time range.
func (s *Service) VerifyIntegrity(ctx context.Context, tenantID uuid.UUID, start, end time.Time) ([]AuditEvent, error) {
	return s.repo.VerifyIntegrity(ctx, tenantID, start, end, s.secretKey)
}

// GetStatistics returns audit statistics for a tenant.
func (s *Service) GetStatistics(ctx context.Context, tenantID uuid.UUID, start, end time.Time) (map[string]interface{}, error) {
	filters := QueryFilters{
		TenantID:  tenantID,
		StartTime: start,
		EndTime:   end,
		Limit:     100000, // Large limit for stats
	}

	result, err := s.repo.Query(ctx, filters)
	if err != nil {
		return nil, err
	}

	stats := map[string]interface{}{
		"total_events":    result.Total,
		"actions":         make(map[string]int),
		"resource_types":  make(map[string]int),
		"phi_events":      0,
		"abdm_events":     0,
		"unique_actors":   make(map[string]bool),
		"time_range": map[string]string{
			"start": start.Format(time.RFC3339),
			"end":   end.Format(time.RFC3339),
		},
	}

	actions := stats["actions"].(map[string]int)
	resourceTypes := stats["resource_types"].(map[string]int)
	uniqueActors := stats["unique_actors"].(map[string]bool)

	for _, event := range result.Events {
		actions[event.Action]++
		resourceTypes[event.ResourceType]++
		uniqueActors[event.ActorID] = true
		if event.PHIInvolved {
			stats["phi_events"] = stats["phi_events"].(int) + 1
		}
		if event.ABDMEvent {
			stats["abdm_events"] = stats["abdm_events"].(int) + 1
		}
	}

	stats["unique_actor_count"] = len(uniqueActors)
	delete(stats, "unique_actors")

	return stats, nil
}

// detectPHI determines if the event involves PHI based on resource type and content.
func (s *Service) detectPHI(resourceType ResourceType, states ...json.RawMessage) bool {
	// All patient-related resources involve PHI
	phiResources := []ResourceType{
		ResourcePatient,
		ResourceAppointment,
		ResourcePrescription,
		ResourceLabResult,
		ResourceDocument,
		ResourceInsurance,
	}

	for _, rt := range phiResources {
		if resourceType == rt {
			return true
		}
	}

	// Check content for PHI indicators
	for _, state := range states {
		if state == nil {
			continue
		}
		// Simple check for common PHI fields
		var data map[string]interface{}
		if err := json.Unmarshal(state, &data); err == nil {
			phiFields := []string{"patient_id", "patient_name", "mrn", "abha", "diagnosis", "symptoms"}
			for _, field := range phiFields {
				if _, exists := data[field]; exists {
					return true
				}
			}
		}
	}

	return false
}

// calculateChanges computes a simple diff between two JSON states.
func calculateChanges(prev, curr json.RawMessage) (json.RawMessage, error) {
	var prevMap, currMap map[string]interface{}

	if err := json.Unmarshal(prev, &prevMap); err != nil {
		return nil, err
	}
	if err := json.Unmarshal(curr, &currMap); err != nil {
		return nil, err
	}

	changes := make(map[string]interface{})

	// Find added or modified fields
	for key, newVal := range currMap {
		oldVal, exists := prevMap[key]
		if !exists {
			changes[key] = map[string]interface{}{
				"action": "added",
				"value":  newVal,
			}
		} else if !deepEqual(oldVal, newVal) {
			changes[key] = map[string]interface{}{
				"action":  "modified",
				"old":     oldVal,
				"new":     newVal,
			}
		}
	}

	// Find removed fields
	for key, oldVal := range prevMap {
		if _, exists := currMap[key]; !exists {
			changes[key] = map[string]interface{}{
				"action": "removed",
				"old":    oldVal,
			}
		}
	}

	if len(changes) == 0 {
		return json.Marshal(map[string]string{"note": "no changes detected"})
	}

	return json.Marshal(changes)
}

// deepEqual performs a deep comparison of two interface{} values.
func deepEqual(a, b interface{}) bool {
	// Simple JSON-based comparison
	aJSON, _ := json.Marshal(a)
	bJSON, _ := json.Marshal(b)
	return string(aJSON) == string(bJSON)
}

// MiddlewareContext provides context for audit middleware.
type MiddlewareContext struct {
	ActorID     string
	ActorRole   string
	TenantID    string
	RequestID   string
	SessionID   string
	IPAddress   string
	UserAgent   string
	Endpoint    string
	HTTPMethod  string
}

// WrapHandler wraps an HTTP handler with audit logging.
func (s *Service) WrapHandler(resourceType ResourceType, action EventAction, handler func(interface{}) (interface{}, error)) func(interface{}) (interface{}, error) {
	return func(input interface{}) (interface{}, error) {
		// This is a simplified wrapper - in production, integrate with actual HTTP framework
		output, err := handler(input)
		// Audit logging would happen here
		return output, err
	}
}
