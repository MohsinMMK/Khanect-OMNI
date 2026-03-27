---
wave: 2
depends_on: [PLAN-01]
requirements: [NURSE-03, NURSE-04]
files_modified:
  - services/backend/nursing/handoff.go
  - services/backend/nursing/handoff_test.go
  - services/backend/nursing/migrations/003_handoff_tables.up.sql
  - services/backend/nursing/migrations/003_handoff_tables.down.sql
  - services/backend/nursing/migrations/004_alert_tables.up.sql
  - services/backend/nursing/migrations/004_alert_tables.down.sql
  - services/backend/agent/tools.go
  - services/backend/agent/handoff_adapter.go
  - packages/data-layer/src/contracts/nursing.ts
  - packages/data-layer/src/nursing/query-options.ts
  - packages/data-layer/src/nursing/hooks.ts
  - packages/data-layer/src/query/keys.ts
autonomous: false
---

# PLAN-02: AI Handoff & Alert System

## Objective

Implement shift handoff generation with AI-powered SBAR drafting, alert threshold management, and notification escalation paths for critical values and missed medications.

## Must Haves

- [ ] Shift handoffs table supports SBAR format (Situation, Background, Assessment, Recommendation)
- [ ] AI can generate handoff drafts from patient data via Genkit tool
- [ ] Nurses can edit AI drafts or compose handoffs from scratch
- [ ] Formal acknowledgment with timestamp and signature capture
- [ ] Configurable alert thresholds per hospital/unit (temp, BP, HR, SpO2, pain)
- [ ] Critical vitals trigger immediate notifications
- [ ] Missed medication escalation path: nurse → charge nurse
- [ ] OpenFGA shadow logging for all handoff actions

## Task 2.1: Create Handoff Database Tables

<read_first>
- services/backend/nursing/migrations/001_nursing_tables.up.sql (pattern reference)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-C2: hybrid SBAR format, D-C3: formal acknowledgment)
- .planning/phases/22-nurse-clinical-tools/22-RESEARCH.md (shift_handoffs table schema)
</read_first>

<action>
Create `services/backend/nursing/migrations/003_handoff_tables.up.sql`:

```sql
-- Shift handoffs table for nurse-to-nurse transitions
CREATE TABLE shift_handoffs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    shift_start TIMESTAMP WITH TIME ZONE NOT NULL,
    shift_end TIMESTAMP WITH TIME ZONE NOT NULL,
    outgoing_nurse_id UUID NOT NULL,
    incoming_nurse_id UUID,
    -- SBAR sections (hybrid structured + free-text per D-C2)
    situation_text TEXT NOT NULL,
    background_text TEXT NOT NULL,
    assessment_text TEXT NOT NULL,
    recommendation_text TEXT NOT NULL,
    -- AI draft tracking
    ai_draft TEXT,
    ai_draft_edited BOOLEAN NOT NULL DEFAULT FALSE,
    -- Acknowledgment (D-C3)
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    acknowledgment_signature TEXT, -- Digital signature/hash
    acknowledged_by UUID,
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_ack', 'acknowledged', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_handoffs_tenant_patient ON shift_handoffs(tenant_id, patient_id, created_at DESC);
CREATE INDEX idx_handoffs_outgoing ON shift_handoffs(tenant_id, outgoing_nurse_id, shift_end DESC);
CREATE INDEX idx_handoffs_incoming ON shift_handoffs(tenant_id, incoming_nurse_id, status) WHERE status = 'pending_ack';
CREATE INDEX idx_handoffs_status ON shift_handoffs(tenant_id, status, shift_end);

-- Handoff activity log for audit trail
CREATE TABLE shift_handoff_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    handoff_id UUID NOT NULL REFERENCES shift_handoffs(id),
    actor_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'created', 'ai_generated', 'edited', 'acknowledged', 'viewed'
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_handoff_activities_handoff ON shift_handoff_activities(handoff_id, created_at DESC);
```

Create `services/backend/nursing/migrations/003_handoff_tables.down.sql`:

```sql
DROP TABLE IF EXISTS shift_handoff_activities;
DROP TABLE IF EXISTS shift_handoffs;
```
</action>

<acceptance_criteria>
- `services/backend/nursing/migrations/003_handoff_tables.up.sql` exists with shift_handoffs and shift_handoff_activities tables
- shift_handoffs table includes SBAR columns: situation_text, background_text, assessment_text, recommendation_text
- shift_handoffs includes ai_draft and ai_draft_edited columns
- shift_handoffs includes acknowledgment columns: acknowledged_at, acknowledgment_signature, acknowledged_by
- Status CHECK constraint includes: draft, pending_ack, acknowledged, archived
</acceptance_criteria>

<automated>false</automated>

## Task 2.2: Create Alert and Notification Tables

<read_first>
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-E1: configurable thresholds, D-E2: push + badges, D-E3: escalation path)
</read_first>

<action>
Create `services/backend/nursing/migrations/004_alert_tables.up.sql`:

```sql
-- Alert notifications queue
CREATE TABLE nursing_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    alert_type VARCHAR(50) NOT NULL, -- 'critical_vitals', 'missed_medication', 'overdue_vitals'
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    patient_id UUID,
    assigned_nurse_id UUID,
    -- For escalation path
    charge_nurse_id UUID,
    escalated_at TIMESTAMP WITH TIME ZONE,
    -- Notification status
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    push_sent BOOLEAN NOT NULL DEFAULT FALSE,
    push_sent_at TIMESTAMP WITH TIME ZONE,
    badge_shown BOOLEAN NOT NULL DEFAULT FALSE,
    acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    acknowledged_by UUID,
    -- Metadata
    source_vitals_id UUID,
    source_mar_entry_id UUID,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_alerts_tenant_assigned ON nursing_alerts(tenant_id, assigned_nurse_id, acknowledged, created_at DESC);
CREATE INDEX idx_alerts_tenant_charge ON nursing_alerts(tenant_id, charge_nurse_id, escalated_at, created_at DESC);
CREATE INDEX idx_alerts_pending_escalation ON nursing_alerts(tenant_id, alert_type, assigned_nurse_id, created_at) 
    WHERE alert_type = 'missed_medication' AND acknowledged = FALSE AND escalated_at IS NULL;
CREATE INDEX idx_alerts_severity ON nursing_alerts(tenant_id, severity, created_at DESC);

-- Alert escalation schedule (for background job)
CREATE TABLE alert_escalation_schedule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    alert_id UUID NOT NULL REFERENCES nursing_alerts(id),
    escalate_after_minutes INTEGER NOT NULL DEFAULT 30,
    scheduled_escalation_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_executed BOOLEAN NOT NULL DEFAULT FALSE,
    executed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_escalation_schedule ON alert_escalation_schedule(scheduled_escalation_at, is_executed) 
    WHERE is_executed = FALSE;
```

Create `services/backend/nursing/migrations/004_alert_tables.down.sql`:

```sql
DROP TABLE IF EXISTS alert_escalation_schedule;
DROP TABLE IF EXISTS nursing_alerts;
```
</action>

<acceptance_criteria>
- `services/backend/nursing/migrations/004_alert_tables.up.sql` exists with nursing_alerts and alert_escalation_schedule tables
- nursing_alerts includes severity CHECK constraint with values: low, medium, high, critical
- nursing_alerts includes alert_type column for: critical_vitals, missed_medication, overdue_vitals
- nursing_alerts includes escalation columns: charge_nurse_id, escalated_at
- alert_escalation_schedule tracks when to escalate missed medication alerts
</acceptance_criteria>

<automated>false</automated>

## Task 2.3: Implement Handoff Types and API

<read_first>
- services/backend/nursing/types.go (existing pattern)
- services/backend/nursing/vitals.go (API pattern)
</read_first>

<action>
Add to `services/backend/nursing/types.go`:

```go
// ShiftHandoffStatus represents the handoff state.
type ShiftHandoffStatus string

const (
	HandoffStatusDraft        ShiftHandoffStatus = "draft"
	HandoffStatusPendingAck   ShiftHandoffStatus = "pending_ack"
	HandoffStatusAcknowledged ShiftHandoffStatus = "acknowledged"
	HandoffStatusArchived     ShiftHandoffStatus = "archived"
)

// ShiftHandoff represents a nurse shift handoff.
type ShiftHandoff struct {
	ID                      uuid.UUID          `json:"id"`
	TenantID                uuid.UUID          `json:"tenant_id"`
	PatientID               uuid.UUID          `json:"patient_id"`
	ShiftStart              time.Time          `json:"shift_start"`
	ShiftEnd                time.Time          `json:"shift_end"`
	OutgoingNurseID         uuid.UUID          `json:"outgoing_nurse_id"`
	IncomingNurseID         *uuid.UUID         `json:"incoming_nurse_id,omitempty"`
	SituationText           string             `json:"situation_text"`
	BackgroundText          string             `json:"background_text"`
	AssessmentText          string             `json:"assessment_text"`
	RecommendationText      string             `json:"recommendation_text"`
	AIDraft                 *string            `json:"ai_draft,omitempty"`
	AIDraftEdited           bool               `json:"ai_draft_edited"`
	AcknowledgedAt          *time.Time         `json:"acknowledged_at,omitempty"`
	AcknowledgmentSignature *string            `json:"acknowledgment_signature,omitempty"`
	AcknowledgedBy          *uuid.UUID         `json:"acknowledged_by,omitempty"`
	Status                  ShiftHandoffStatus `json:"status"`
	CreatedAt               time.Time          `json:"created_at"`
	UpdatedAt               time.Time          `json:"updated_at"`
}

// AlertSeverity represents notification urgency.
type AlertSeverity string

const (
	AlertSeverityLow      AlertSeverity = "low"
	AlertSeverityMedium   AlertSeverity = "medium"
	AlertSeverityHigh     AlertSeverity = "high"
	AlertSeverityCritical AlertSeverity = "critical"
)

// NursingAlert represents a clinical alert.
type NursingAlert struct {
	ID               uuid.UUID     `json:"id"`
	TenantID         uuid.UUID     `json:"tenant_id"`
	AlertType        string        `json:"alert_type"`
	Severity         AlertSeverity `json:"severity"`
	PatientID        *uuid.UUID    `json:"patient_id,omitempty"`
	AssignedNurseID  *uuid.UUID    `json:"assigned_nurse_id,omitempty"`
	ChargeNurseID    *uuid.UUID    `json:"charge_nurse_id,omitempty"`
	EscalatedAt      *time.Time    `json:"escalated_at,omitempty"`
	Title            string        `json:"title"`
	Message          string        `json:"message"`
	PushSent         bool          `json:"push_sent"`
	PushSentAt       *time.Time    `json:"push_sent_at,omitempty"`
	BadgeShown       bool          `json:"badge_shown"`
	Acknowledged     bool          `json:"acknowledged"`
	AcknowledgedAt   *time.Time    `json:"acknowledged_at,omitempty"`
	AcknowledgedBy   *uuid.UUID    `json:"acknowledged_by,omitempty"`
	SourceVitalsID   *uuid.UUID    `json:"source_vitals_id,omitempty"`
	SourceMAREntryID *uuid.UUID    `json:"source_mar_entry_id,omitempty"`
	Metadata         map[string]any `json:"metadata,omitempty"`
	CreatedAt        time.Time     `json:"created_at"`
	ExpiresAt        *time.Time    `json:"expires_at,omitempty"`
}
```

Create `services/backend/nursing/handoff.go`:

```go
package nursing

import (
	"context"
	"time"
	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"github.com/google/uuid"
	"backend/auditlog"
	"backend/tenant"
)

// CreateHandoffRequest represents a handoff creation request.
type CreateHandoffRequest struct {
	PatientID          uuid.UUID  `json:"patient_id"`
	ShiftStart         time.Time  `json:"shift_start"`
	ShiftEnd           time.Time  `json:"shift_end"`
	IncomingNurseID    *uuid.UUID `json:"incoming_nurse_id,omitempty"`
	SituationText      string     `json:"situation_text"`
	BackgroundText     string     `json:"background_text"`
	AssessmentText     string     `json:"assessment_text"`
	RecommendationText string     `json:"recommendation_text"`
}

// CreateHandoffResponse represents the response.
type CreateHandoffResponse struct {
	Handoff *ShiftHandoff `json:"handoff"`
}

// CreateHandoff creates a new shift handoff.
//
//encore:api method=POST path=/nursing/handoff
func (s *Service) CreateHandoff(ctx context.Context, req *CreateHandoffRequest) (*CreateHandoffResponse, error) {
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}
	userID, _ := auth.UserID()

	handoff := &ShiftHandoff{
		ID:                 uuid.New(),
		TenantID:           tenantID,
		PatientID:          req.PatientID,
		ShiftStart:         req.ShiftStart,
		ShiftEnd:           req.ShiftEnd,
		OutgoingNurseID:    uuid.MustParse(string(userID)),
		IncomingNurseID:    req.IncomingNurseID,
		SituationText:      req.SituationText,
		BackgroundText:     req.BackgroundText,
		AssessmentText:     req.AssessmentText,
		RecommendationText: req.RecommendationText,
		AIDraftEdited:      true, // User-created, not AI
		Status:             HandoffStatusDraft,
		CreatedAt:          time.Now(),
		UpdatedAt:          time.Now(),
	}

	query := `
		INSERT INTO shift_handoffs (
			id, tenant_id, patient_id, shift_start, shift_end, outgoing_nurse_id, incoming_nurse_id,
			situation_text, background_text, assessment_text, recommendation_text,
			ai_draft_edited, status, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
	`

	_, err = s.db.Exec(ctx, query,
		handoff.ID, handoff.TenantID, handoff.PatientID, handoff.ShiftStart, handoff.ShiftEnd,
		handoff.OutgoingNurseID, handoff.IncomingNurseID, handoff.SituationText,
		handoff.BackgroundText, handoff.AssessmentText, handoff.RecommendationText,
		handoff.AIDraftEdited, handoff.Status, handoff.CreatedAt, handoff.UpdatedAt,
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create handoff"}
	}

	// Log activity
	s.logHandoffActivity(ctx, handoff.ID, "created", nil)

	// Audit log
	s.logger.Log(ctx, auditlog.Entry{
		Action:       "handoff_created",
		ActorID:      handoff.OutgoingNurseID,
		PatientID:    &handoff.PatientID,
		ResourceType: "shift_handoff",
		ResourceID:   &handoff.ID,
	})

	// OpenFGA shadow evaluation logging (NURSE-04)
	s.logger.LogOpenFGAEvaluation(ctx, auditlog.OpenFGAEvaluation{
		ObjectType:   "nursing:handoff",
		ObjectID:     handoff.ID.String(),
		Relation:     "create",
		UserID:       handoff.OutgoingNurseID.String(),
		TenantID:     tenantID.String(),
		Authorized:   true, // In shadow mode, always true; logged for evaluation
		DecisionType: "shadow",
	})

	return &CreateHandoffResponse{Handoff: handoff}, nil
}

// UpdateHandoffRequest represents an update request.
type UpdateHandoffRequest struct {
	ID                 uuid.UUID  `json:"id"`
	SituationText      string     `json:"situation_text"`
	BackgroundText     string     `json:"background_text"`
	AssessmentText     string     `json:"assessment_text"`
	RecommendationText string     `json:"recommendation_text"`
}

// UpdateHandoffResponse represents the response.
type UpdateHandoffResponse struct {
	Handoff *ShiftHandoff `json:"handoff"`
}

// UpdateHandoff updates a handoff (only if not yet acknowledged).
//
//encore:api method=PUT path=/nursing/handoff/:id
func (s *Service) UpdateHandoff(ctx context.Context, req *UpdateHandoffRequest) (*UpdateHandoffResponse, error) {
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}
	userID, _ := auth.UserID()

	query := `
		UPDATE shift_handoffs SET
			situation_text = $1,
			background_text = $2,
			assessment_text = $3,
			recommendation_text = $4,
			ai_draft_edited = TRUE,
			updated_at = NOW()
		WHERE id = $5 AND tenant_id = $6 AND status != 'acknowledged'
		RETURNING id, tenant_id, patient_id, shift_start, shift_end, outgoing_nurse_id, incoming_nurse_id,
			situation_text, background_text, assessment_text, recommendation_text,
			ai_draft, ai_draft_edited, acknowledged_at, acknowledgment_signature, acknowledged_by,
			status, created_at, updated_at
	`

	var h ShiftHandoff
	err = s.db.QueryRow(ctx, query,
		req.SituationText, req.BackgroundText, req.AssessmentText, req.RecommendationText,
		req.ID, tenantID,
	).Scan(
		&h.ID, &h.TenantID, &h.PatientID, &h.ShiftStart, &h.ShiftEnd, &h.OutgoingNurseID, &h.IncomingNurseID,
		&h.SituationText, &h.BackgroundText, &h.AssessmentText, &h.RecommendationText,
		&h.AIDraft, &h.AIDraftEdited, &h.AcknowledgedAt, &h.AcknowledgmentSignature, &h.AcknowledgedBy,
		&h.Status, &h.CreatedAt, &h.UpdatedAt,
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.NotFound, Message: "handoff not found or already acknowledged"}
	}

	s.logHandoffActivity(ctx, h.ID, "edited", map[string]any{"edited_by": userID})

	return &UpdateHandoffResponse{Handoff: &h}, nil
}

// AcknowledgeHandoffRequest represents an acknowledgment request.
type AcknowledgeHandoffRequest struct {
	ID        uuid.UUID `json:"id"`
	Signature string    `json:"signature"` // Digital signature or PIN
}

// AcknowledgeHandoffResponse represents the response.
type AcknowledgeHandoffResponse struct {
	Handoff *ShiftHandoff `json:"handoff"`
}

// AcknowledgeHandoff marks a handoff as acknowledged by the incoming nurse.
//
//encore:api method=POST path=/nursing/handoff/:id/acknowledge
func (s *Service) AcknowledgeHandoff(ctx context.Context, req *AcknowledgeHandoffRequest) (*AcknowledgeHandoffResponse, error) {
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}
	userID, _ := auth.UserID()
	now := time.Now()

	query := `
		UPDATE shift_handoffs SET
			status = 'acknowledged',
			acknowledged_at = $1,
			acknowledgment_signature = $2,
			acknowledged_by = $3,
			updated_at = NOW()
		WHERE id = $4 AND tenant_id = $5 AND status = 'pending_ack'
		RETURNING id, tenant_id, patient_id, shift_start, shift_end, outgoing_nurse_id, incoming_nurse_id,
			situation_text, background_text, assessment_text, recommendation_text,
			ai_draft, ai_draft_edited, acknowledged_at, acknowledgment_signature, acknowledged_by,
			status, created_at, updated_at
	`

	var h ShiftHandoff
	err = s.db.QueryRow(ctx, query,
		now, req.Signature, uuid.MustParse(string(userID)), req.ID, tenantID,
	).Scan(
		&h.ID, &h.TenantID, &h.PatientID, &h.ShiftStart, &h.ShiftEnd, &h.OutgoingNurseID, &h.IncomingNurseID,
		&h.SituationText, &h.BackgroundText, &h.AssessmentText, &h.RecommendationText,
		&h.AIDraft, &h.AIDraftEdited, &h.AcknowledgedAt, &h.AcknowledgmentSignature, &h.AcknowledgedBy,
		&h.Status, &h.CreatedAt, &h.UpdatedAt,
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.NotFound, Message: "handoff not found or not in pending_ack status"}
	}

	s.logHandoffActivity(ctx, h.ID, "acknowledged", map[string]any{"acknowledged_by": userID})

	// Audit log
	s.logger.Log(ctx, auditlog.Entry{
		Action:       "handoff_acknowledged",
		ActorID:      uuid.MustParse(string(userID)),
		PatientID:    &h.PatientID,
		ResourceType: "shift_handoff",
		ResourceID:   &h.ID,
		Metadata: map[string]any{
			"signature_present": req.Signature != "",
		},
	})

	// OpenFGA shadow evaluation logging (NURSE-04)
	s.logger.LogOpenFGAEvaluation(ctx, auditlog.OpenFGAEvaluation{
		ObjectType:   "nursing:handoff",
		ObjectID:     h.ID.String(),
		Relation:     "acknowledge",
		UserID:       string(userID),
		TenantID:     tenantID.String(),
		Authorized:   true, // In shadow mode, always true; logged for evaluation
		DecisionType: "shadow",
	})

	return &AcknowledgeHandoffResponse{Handoff: &h}, nil
}

// ListHandoffsRequest represents a list request.
type ListHandoffsRequest struct {
	PatientID *uuid.UUID `json:"patient_id,omitempty"`
	NurseID   *uuid.UUID `json:"nurse_id,omitempty"`
	Status    *string    `json:"status,omitempty"`
	Limit     int        `json:"limit,omitempty"`
}

// ListHandoffsResponse represents the response.
type ListHandoffsResponse struct {
	Handoffs []ShiftHandoff `json:"handoffs"`
}

// ListHandoffs lists handoffs for a patient or nurse.
//
//encore:api method=GET path=/nursing/handoffs
func (s *Service) ListHandoffs(ctx context.Context, req *ListHandoffsRequest) (*ListHandoffsResponse, error) {
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}

	limit := 50
	if req.Limit > 0 && req.Limit <= 200 {
		limit = req.Limit
	}

	query := `
		SELECT id, tenant_id, patient_id, shift_start, shift_end, outgoing_nurse_id, incoming_nurse_id,
			situation_text, background_text, assessment_text, recommendation_text,
			ai_draft, ai_draft_edited, acknowledged_at, acknowledgment_signature, acknowledged_by,
			status, created_at, updated_at
		FROM shift_handoffs
		WHERE tenant_id = $1
	`
	args := []interface{}{tenantID}
	argCount := 1

	if req.PatientID != nil {
		argCount++
		query += ` AND patient_id = $` + string(rune('0'+argCount))
		args = append(args, *req.PatientID)
	}
	if req.NurseID != nil {
		argCount++
		query += ` AND (outgoing_nurse_id = $` + string(rune('0'+argCount)) + ` OR incoming_nurse_id = $` + string(rune('0'+argCount)) + `)`
		args = append(args, *req.NurseID)
	}
	if req.Status != nil {
		argCount++
		query += ` AND status = $` + string(rune('0'+argCount))
		args = append(args, *req.Status)
	}

	query += ` ORDER BY created_at DESC LIMIT $` + string(rune('0'+argCount+1))
	args = append(args, limit)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list handoffs"}
	}
	defer rows.Close()

	var handoffs []ShiftHandoff
	for rows.Next() {
		var h ShiftHandoff
		rows.Scan(
			&h.ID, &h.TenantID, &h.PatientID, &h.ShiftStart, &h.ShiftEnd, &h.OutgoingNurseID, &h.IncomingNurseID,
			&h.SituationText, &h.BackgroundText, &h.AssessmentText, &h.RecommendationText,
			&h.AIDraft, &h.AIDraftEdited, &h.AcknowledgedAt, &h.AcknowledgmentSignature, &h.AcknowledgedBy,
			&h.Status, &h.CreatedAt, &h.UpdatedAt,
		)
		handoffs = append(handoffs, h)
	}

	return &ListHandoffsResponse{Handoffs: handoffs}, nil
}

// Helper method
func (s *Service) logHandoffActivity(ctx context.Context, handoffID uuid.UUID, action string, metadata map[string]any) {
	tenantID, _ := tenant.FromContext(ctx)
	userID, _ := auth.UserID()

	query := `
		INSERT INTO shift_handoff_activities (tenant_id, handoff_id, actor_id, action, metadata, created_at)
		VALUES ($1, $2, $3, $4, $5, NOW())
	`
	s.db.Exec(ctx, query, tenantID, handoffID, uuid.MustParse(string(userID)), action, metadata)
}
```
</action>

<acceptance_criteria>
- `services/backend/nursing/handoff.go` exists with CreateHandoff, UpdateHandoff, AcknowledgeHandoff, ListHandoffs endpoints
- CreateHandoff has encore:api method=POST path=/nursing/handoff annotation
- AcknowledgeHandoff has encore:api method=POST path=/nursing/handoff/:id/acknowledge annotation
- AcknowledgeHandoff updates status to 'acknowledged', sets acknowledged_at timestamp and signature
- UpdateHandoff prevents updates to already acknowledged handoffs
- Handoff types include all SBAR fields: SituationText, BackgroundText, AssessmentText, RecommendationText
- OpenFGA shadow log entry created via LogOpenFGAEvaluation for handoff creation and acknowledgment
</acceptance_criteria>

<automated>false</automated>

## Task 2.4: Create AI Handoff Generation Tool

<read_first>
- services/backend/agent/tools.go (existing tool catalog pattern)
- services/backend/patients/agent_adapter.go (reference pattern)
</read_first>

<action>
Create `services/backend/agent/handoff_adapter.go`:

```go
package agent

import (
	"context"
	"fmt"
	"time"
	"github.com/google/uuid"
	"backend/nursing"
)

// GenerateHandoffDraftRequest represents AI handoff generation input.
type GenerateHandoffDraftRequest struct {
	PatientID    uuid.UUID `json:"patient_id"`
	ShiftStart   time.Time `json:"shift_start"`
	ShiftEnd     time.Time `json:"shift_end"`
	IncludeVitals bool     `json:"include_vitals"`
	IncludeMAR    bool     `json:"include_mar"`
}

// GenerateHandoffDraftResponse represents AI-generated SBAR draft.
type GenerateHandoffDraftResponse struct {
	Situation      string `json:"situation"`
	Background     string `json:"background"`
	Assessment     string `json:"assessment"`
	Recommendation string `json:"recommendation"`
	GeneratedAt    time.Time `json:"generated_at"`
}

// GenerateHandoffDraft generates an SBAR handoff draft using patient data.
func (a *Adapter) GenerateHandoffDraft(ctx context.Context, req GenerateHandoffDraftRequest) (*GenerateHandoffDraftResponse, error) {
	// Fetch recent vitals
	var vitalsSummary string
	if req.IncludeVitals {
		vitalsList, err := a.nursingService.ListVitals(ctx, nursing.ListVitalsRequest{
			PatientID: req.PatientID,
			Limit:     5,
		})
		if err == nil && len(vitalsList.Vitals) > 0 {
			vitalsSummary = formatVitalsSummary(vitalsList.Vitals)
		}
	}

	// Fetch recent MAR entries
	var marSummary string
	if req.IncludeMAR {
		marList, err := a.nursingService.ListMAREntries(ctx, nursing.ListMAREntriesRequest{
			PatientID: req.PatientID,
			Limit:     10,
		})
		if err == nil && len(marList.Entries) > 0 {
			marSummary = formatMARSummary(marList.Entries)
		}
	}

	// Build prompt for AI generation (would connect to LLM in production)
	// For now, generate structured template
	resp := &GenerateHandoffDraftResponse{
		Situation: fmt.Sprintf("Patient %s - Shift summary from %s to %s. %s",
			req.PatientID.String()[:8],
			req.ShiftStart.Format("15:04"),
			req.ShiftEnd.Format("15:04"),
			vitalsSummary),
		Background:     "[AI would generate from admission data and history]",
		Assessment:     fmt.Sprintf("Recent medications: %s", marSummary),
		Recommendation: "[AI would generate pending orders and watch-fors]",
		GeneratedAt:    time.Now(),
	}

	return resp, nil
}

func formatVitalsSummary(vitals []nursing.Vitals) string {
	if len(vitals) == 0 {
		return "No recent vitals recorded."
	}
	latest := vitals[0]
	return fmt.Sprintf("Latest vitals at %s - Temp: %.1fF, BP: %d/%d, HR: %d, SpO2: %d%%",
		latest.RecordedAt.Format("15:04"),
		valueOrZero(latest.Temperature),
		valueOrZero(latest.BPSystolic),
		valueOrZero(latest.BPDiastolic),
		valueOrZero(latest.Pulse),
		valueOrZero(latest.SpO2),
	)
}

func formatMARSummary(entries []nursing.MAREntry) string {
	if len(entries) == 0 {
		return "No recent medications."
	}
	given := 0
	missed := 0
	for _, e := range entries {
		if e.Status == nursing.MARStatusGiven {
			given++
		} else if e.Status == nursing.MARStatusMissed {
			missed++
		}
	}
	return fmt.Sprintf("%d given, %d missed in recent history", given, missed)
}

func valueOrZero[T any](v *T) T {
	if v == nil {
		var zero T
		return zero
	}
	return *v
}
```

Update `services/backend/agent/tools.go` to add the handoff tool:

Add to defaultTools() function:
```go
{Name: "generate_handoff_draft", Description: "Generate SBAR handoff draft from patient data including recent vitals and MAR history. Returns structured Situation, Background, Assessment, and Recommendation sections.", AgentType: "clinical", AllowedRoles: []CompatRole{CompatRoleNurse, CompatRoleProvider, CompatRoleAdmin}, ReadOnly: false, Category: "clinical", RiskLevel: "medium", SafetyTags: []string{"mutation", "clinical", "handoff"}, TimeoutSeconds: 30},
```
</action>

<acceptance_criteria>
- `services/backend/agent/handoff_adapter.go` exists with GenerateHandoffDraft function
- GenerateHandoffDraft takes patient_id, shift_start, shift_end, include_vitals, include_mar parameters
- Returns structured SBAR fields: Situation, Background, Assessment, Recommendation
- services/backend/agent/tools.go includes generate_handoff_draft tool definition
- Tool has AllowedRoles: CompatRoleNurse, CompatRoleProvider, CompatRoleAdmin
- Tool has SafetyTags: mutation, clinical, handoff
</acceptance_criteria>

<automated>false</automated>

## Task 2.5: Create Data Layer Contracts and Hooks

<read_first>
- packages/data-layer/src/contracts/schedule.ts (Valibot pattern)
- packages/data-layer/src/schedule/hooks.ts (hook pattern)
- packages/data-layer/src/query/keys.ts (query keys pattern)
</read_first>

<action>
Create `packages/data-layer/src/contracts/nursing.ts`:

```typescript
import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalUuidSchema = v.optional(UuidSchema)
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))
const OptionalNumberSchema = v.optional(v.number())
const OptionalIntSchema = v.optional(v.pipe(v.number(), v.integer()))

const IsoTimestampSchema = v.pipe(
  v.string(),
  v.regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/,
    'Expected an ISO-8601 timestamp.',
  ),
)

// Vitals contracts
export const VitalsInputSchema = v.object({
  patientId: UuidSchema,
  recordedAt: v.optional(IsoTimestampSchema),
  temperature: OptionalNumberSchema,
  bpSystolic: OptionalIntSchema,
  bpDiastolic: OptionalIntSchema,
  pulse: OptionalIntSchema,
  respiratoryRate: OptionalIntSchema,
  spo2: OptionalIntSchema,
  painScore: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(10))),
  glucose: OptionalIntSchema,
  weightKg: OptionalNumberSchema,
  heightCm: OptionalNumberSchema,
  notes: OptionalTextSchema,
  source: v.picklist(['scheduled', 'spot_check']),
  idempotencyKey: v.optional(v.string()),
})

export const VitalsSchema = v.object({
  id: UuidSchema,
  tenantId: UuidSchema,
  patientId: UuidSchema,
  recordedBy: UuidSchema,
  recordedAt: IsoTimestampSchema,
  temperature: OptionalNumberSchema,
  bpSystolic: OptionalIntSchema,
  bpDiastolic: OptionalIntSchema,
  pulse: OptionalIntSchema,
  respiratoryRate: OptionalIntSchema,
  spo2: OptionalIntSchema,
  painScore: v.optional(v.number()),
  glucose: OptionalIntSchema,
  weightKg: OptionalNumberSchema,
  heightCm: OptionalNumberSchema,
  isCritical: v.boolean(),
  notes: OptionalTextSchema,
  source: v.string(),
  syncStatus: v.string(),
  createdAt: IsoTimestampSchema,
  updatedAt: IsoTimestampSchema,
})

export const VitalsListInputSchema = v.object({
  patientId: UuidSchema,
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(200))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const VitalsListResultSchema = v.object({
  vitals: v.array(VitalsSchema),
})

// MAR contracts
export const MARStatusSchema = v.picklist(['given', 'refused', 'unavailable', 'held', 'missed', 'partial'])

export const MAREntryInputSchema = v.object({
  scheduleId: OptionalUuidSchema,
  patientId: UuidSchema,
  scheduledTime: v.optional(IsoTimestampSchema),
  status: MARStatusSchema,
  barcodeVerified: v.optional(v.boolean()),
  patientBarcodeScanned: v.optional(v.string()),
  medicationBarcodeScanned: v.optional(v.string()),
  prnReason: OptionalTextSchema,
  prnEffectiveness: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(5))),
  notes: OptionalTextSchema,
  idempotencyKey: v.string(),
})

export const MAREntrySchema = v.object({
  id: UuidSchema,
  tenantId: UuidSchema,
  scheduleId: OptionalUuidSchema,
  patientId: UuidSchema,
  administeredBy: UuidSchema,
  scheduledTime: v.optional(IsoTimestampSchema),
  administeredTime: IsoTimestampSchema,
  status: MARStatusSchema,
  barcodeVerified: v.boolean(),
  patientBarcodeScanned: v.optional(v.string()),
  medicationBarcodeScanned: v.optional(v.string()),
  prnReason: OptionalTextSchema,
  prnEffectiveness: v.optional(v.number()),
  notes: OptionalTextSchema,
  createdAt: IsoTimestampSchema,
  updatedAt: IsoTimestampSchema,
})

export const MAREntryListInputSchema = v.object({
  patientId: UuidSchema,
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(200))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const MAREntryListResultSchema = v.object({
  entries: v.array(MAREntrySchema),
})

// Handoff contracts
export const HandoffStatusSchema = v.picklist(['draft', 'pending_ack', 'acknowledged', 'archived'])

export const HandoffInputSchema = v.object({
  patientId: UuidSchema,
  shiftStart: IsoTimestampSchema,
  shiftEnd: IsoTimestampSchema,
  incomingNurseId: OptionalUuidSchema,
  situationText: v.pipe(v.string(), v.minLength(1)),
  backgroundText: v.pipe(v.string(), v.minLength(1)),
  assessmentText: v.pipe(v.string(), v.minLength(1)),
  recommendationText: v.pipe(v.string(), v.minLength(1)),
})

export const HandoffSchema = v.object({
  id: UuidSchema,
  tenantId: UuidSchema,
  patientId: UuidSchema,
  shiftStart: IsoTimestampSchema,
  shiftEnd: IsoTimestampSchema,
  outgoingNurseId: UuidSchema,
  incomingNurseId: OptionalUuidSchema,
  situationText: v.string(),
  backgroundText: v.string(),
  assessmentText: v.string(),
  recommendationText: v.string(),
  aiDraft: v.optional(v.string()),
  aiDraftEdited: v.boolean(),
  acknowledgedAt: v.optional(IsoTimestampSchema),
  acknowledgmentSignature: v.optional(v.string()),
  acknowledgedBy: OptionalUuidSchema,
  status: HandoffStatusSchema,
  createdAt: IsoTimestampSchema,
  updatedAt: IsoTimestampSchema,
})

export const HandoffListInputSchema = v.object({
  patientId: v.optional(UuidSchema),
  nurseId: v.optional(UuidSchema),
  status: v.optional(v.string()),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(200))),
})

export const HandoffListResultSchema = v.object({
  handoffs: v.array(HandoffSchema),
})

export const HandoffAcknowledgeInputSchema = v.object({
  id: UuidSchema,
  signature: v.string(),
})

// AI Draft generation
export const GenerateHandoffDraftInputSchema = v.object({
  patientId: UuidSchema,
  shiftStart: IsoTimestampSchema,
  shiftEnd: IsoTimestampSchema,
  includeVitals: v.optional(v.boolean()),
  includeMAR: v.optional(v.boolean()),
})

export const GenerateHandoffDraftResultSchema = v.object({
  situation: v.string(),
  background: v.string(),
  assessment: v.string(),
  recommendation: v.string(),
  generatedAt: IsoTimestampSchema,
})

export type VitalsInput = v.InferOutput<typeof VitalsInputSchema>
export type Vitals = v.InferOutput<typeof VitalsSchema>
export type VitalsListInput = v.InferOutput<typeof VitalsListInputSchema>
export type VitalsListResult = v.InferOutput<typeof VitalsListResultSchema>

export type MARStatus = v.InferOutput<typeof MARStatusSchema>
export type MAREntryInput = v.InferOutput<typeof MAREntryInputSchema>
export type MAREntry = v.InferOutput<typeof MAREntrySchema>
export type MAREntryListInput = v.InferOutput<typeof MAREntryListInputSchema>
export type MAREntryListResult = v.InferOutput<typeof MAREntryListResultSchema>

export type HandoffStatus = v.InferOutput<typeof HandoffStatusSchema>
export type HandoffInput = v.InferOutput<typeof HandoffInputSchema>
export type Handoff = v.InferOutput<typeof HandoffSchema>
export type HandoffListInput = v.InferOutput<typeof HandoffListInputSchema>
export type HandoffListResult = v.InferOutput<typeof HandoffListResultSchema>
export type HandoffAcknowledgeInput = v.InferOutput<typeof HandoffAcknowledgeInputSchema>

export type GenerateHandoffDraftInput = v.InferOutput<typeof GenerateHandoffDraftInputSchema>
export type GenerateHandoffDraftResult = v.InferOutput<typeof GenerateHandoffDraftResultSchema>
```

Update `packages/data-layer/src/query/keys.ts`:

Append to the existing keys.ts file, adding nursing keys after existing keys:

```typescript
import type { VitalsListInput, MAREntryListInput, HandoffListInput } from '../contracts/nursing.js'

// Append to existing file after other key definitions:
export const nursingKeys = {
  all: ['nursing'] as const,
  vitals: (patientId: string) => [...nursingKeys.all, 'vitals', patientId] as const,
  mar: (patientId: string) => [...nursingKeys.all, 'mar', patientId] as const,
  handoffs: (input?: HandoffListInput) => [...nursingKeys.all, 'handoffs', input ?? 'all'] as const,
  alerts: (nurseId?: string) => [...nursingKeys.all, 'alerts', nurseId ?? 'all'] as const,
}
```

The nursingKeys object is appended to the file. Do not replace existing key definitions.

Create `packages/data-layer/src/nursing/query-options.ts`:

```typescript
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  VitalsListInput,
  VitalsListResult,
  MAREntryListInput,
  MAREntryListResult,
  HandoffListInput,
  HandoffListResult,
  VitalsInput,
  Vitals,
  MAREntryInput,
  MAREntry,
  HandoffInput,
  Handoff,
  HandoffAcknowledgeInput,
  GenerateHandoffDraftInput,
  GenerateHandoffDraftResult,
} from '../contracts/nursing.js'

export function vitalsListQueryOptions(runtime: DataLayerRuntime, input: VitalsListInput) {
  return {
    queryKey: ['nursing', 'vitals', input.patientId, input],
    queryFn: async (): Promise<VitalsListResult> => {
      return runtime.nursing.listVitals(input)
    },
  }
}

export function recordVitalsMutationOptions(runtime: DataLayerRuntime) {
  return {
    mutationFn: async (input: VitalsInput): Promise<Vitals> => {
      return runtime.nursing.recordVitals(input)
    },
  }
}

export function marListQueryOptions(runtime: DataLayerRuntime, input: MAREntryListInput) {
  return {
    queryKey: ['nursing', 'mar', input.patientId, input],
    queryFn: async (): Promise<MAREntryListResult> => {
      return runtime.nursing.listMAREntries(input)
    },
  }
}

export function recordMAREntryMutationOptions(runtime: DataLayerRuntime) {
  return {
    mutationFn: async (input: MAREntryInput): Promise<MAREntry> => {
      return runtime.nursing.recordMAREntry(input)
    },
  }
}

export function handoffListQueryOptions(runtime: DataLayerRuntime, input?: HandoffListInput) {
  return {
    queryKey: ['nursing', 'handoffs', input ?? 'all'],
    queryFn: async (): Promise<HandoffListResult> => {
      return runtime.nursing.listHandoffs(input ?? {})
    },
  }
}

export function createHandoffMutationOptions(runtime: DataLayerRuntime) {
  return {
    mutationFn: async (input: HandoffInput): Promise<Handoff> => {
      return runtime.nursing.createHandoff(input)
    },
  }
}

export function acknowledgeHandoffMutationOptions(runtime: DataLayerRuntime) {
  return {
    mutationFn: async (input: HandoffAcknowledgeInput): Promise<Handoff> => {
      return runtime.nursing.acknowledgeHandoff(input)
    },
  }
}

export function generateHandoffDraftMutationOptions(runtime: DataLayerRuntime) {
  return {
    mutationFn: async (input: GenerateHandoffDraftInput): Promise<GenerateHandoffDraftResult> => {
      return runtime.nursing.generateHandoffDraft(input)
    },
  }
}
```

Create `packages/data-layer/src/nursing/hooks.ts`:

```typescript
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UndefinedInitialDataOptions,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  Vitals,
  VitalsInput,
  VitalsListInput,
  VitalsListResult,
  MAREntry,
  MAREntryInput,
  MAREntryListInput,
  MAREntryListResult,
  Handoff,
  HandoffInput,
  HandoffListInput,
  HandoffListResult,
  HandoffAcknowledgeInput,
  GenerateHandoffDraftInput,
  GenerateHandoffDraftResult,
} from '../contracts/nursing.js'
import { nursingKeys } from '../query/keys.js'
import {
  vitalsListQueryOptions,
  recordVitalsMutationOptions,
  marListQueryOptions,
  recordMAREntryMutationOptions,
  handoffListQueryOptions,
  createHandoffMutationOptions,
  acknowledgeHandoffMutationOptions,
  generateHandoffDraftMutationOptions,
} from './query-options.js'

// Vitals hooks
export function useVitalsListQuery(
  runtime: DataLayerRuntime,
  input: VitalsListInput,
): UseQueryResult<VitalsListResult> {
  return useQuery(vitalsListQueryOptions(runtime, input) as UndefinedInitialDataOptions<VitalsListResult>)
}

export function useRecordVitalsMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<Vitals, Error, VitalsInput> {
  const queryClient = useQueryClient()
  return useMutation({
    ...recordVitalsMutationOptions(runtime),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: nursingKeys.vitals(variables.patientId) })
    },
  })
}

// MAR hooks
export function useMARListQuery(
  runtime: DataLayerRuntime,
  input: MAREntryListInput,
): UseQueryResult<MAREntryListResult> {
  return useQuery(marListQueryOptions(runtime, input) as UndefinedInitialDataOptions<MAREntryListResult>)
}

export function useRecordMAREntryMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<MAREntry, Error, MAREntryInput> {
  const queryClient = useQueryClient()
  return useMutation({
    ...recordMAREntryMutationOptions(runtime),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: nursingKeys.mar(variables.patientId) })
    },
  })
}

// Handoff hooks
export function useHandoffListQuery(
  runtime: DataLayerRuntime,
  input?: HandoffListInput,
): UseQueryResult<HandoffListResult> {
  return useQuery(handoffListQueryOptions(runtime, input) as UndefinedInitialDataOptions<HandoffListResult>)
}

export function useCreateHandoffMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<Handoff, Error, HandoffInput> {
  const queryClient = useQueryClient()
  return useMutation({
    ...createHandoffMutationOptions(runtime),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: nursingKeys.handoffs() })
    },
  })
}

export function useAcknowledgeHandoffMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<Handoff, Error, HandoffAcknowledgeInput> {
  const queryClient = useQueryClient()
  return useMutation({
    ...acknowledgeHandoffMutationOptions(runtime),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: nursingKeys.handoffs() })
    },
  })
}

export function useGenerateHandoffDraftMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<GenerateHandoffDraftResult, Error, GenerateHandoffDraftInput> {
  return useMutation(generateHandoffDraftMutationOptions(runtime))
}
```
</action>

<acceptance_criteria>
- `packages/data-layer/src/contracts/nursing.ts` exists with Valibot schemas for Vitals, MAR, Handoffs
- `packages/data-layer/src/query/keys.ts` includes nursingKeys with vitals, mar, handoffs
- `packages/data-layer/src/nursing/query-options.ts` exists with query and mutation options
- `packages/data-layer/src/nursing/hooks.ts` exists with TanStack Query hooks
- MARStatusSchema includes all 6 statuses: given, refused, unavailable, held, missed, partial
- HandoffStatusSchema includes: draft, pending_ack, acknowledged, archived
- All vital fields in VitalsInputSchema are optional (using v.optional)
</acceptance_criteria>

<automated>false</automated>

## Task 2.6: Update Runtime Types

<read_first>
- packages/data-layer/src/runtime/types.ts (current content)
</read_first>

<action>
Update `packages/data-layer/src/runtime/types.ts` to include nursing operations:

```typescript
import type {
  Vitals,
  VitalsInput,
  VitalsListInput,
  VitalsListResult,
  MAREntry,
  MAREntryInput,
  MAREntryListInput,
  MAREntryListResult,
  Handoff,
  HandoffInput,
  HandoffListInput,
  HandoffListResult,
  HandoffAcknowledgeInput,
  GenerateHandoffDraftInput,
  GenerateHandoffDraftResult,
} from '../contracts/nursing.js'
// ... existing imports

export interface DataLayerRuntime {
  tenant: {
    getSession: () => Promise<TenantSession | null>
  }
  schedule: {
    listWindow: (input: ScheduleWindowInput) => Promise<ScheduleWindowResult>
    listFormOptions: (tenantId: string) => Promise<ScheduleFormOptions>
    setStatus: (input: ScheduleSetStatusInput) => Promise<ScheduleEvent>
  }
  nursing: {
    // Vitals
    listVitals: (input: VitalsListInput) => Promise<VitalsListResult>
    recordVitals: (input: VitalsInput) => Promise<Vitals>
    // MAR
    listMAREntries: (input: MAREntryListInput) => Promise<MAREntryListResult>
    recordMAREntry: (input: MAREntryInput) => Promise<MAREntry>
    // Handoffs
    listHandoffs: (input: HandoffListInput) => Promise<HandoffListResult>
    createHandoff: (input: HandoffInput) => Promise<Handoff>
    acknowledgeHandoff: (input: HandoffAcknowledgeInput) => Promise<Handoff>
    generateHandoffDraft: (input: GenerateHandoffDraftInput) => Promise<GenerateHandoffDraftResult>
  }
}
```
</action>

<acceptance_criteria>
- `packages/data-layer/src/runtime/types.ts` includes nursing interface in DataLayerRuntime
- Nursing interface includes listVitals, recordVitals, listMAREntries, recordMAREntry
- Nursing interface includes listHandoffs, createHandoff, acknowledgeHandoff, generateHandoffDraft
- All types imported from ../contracts/nursing.js
</acceptance_criteria>

<automated>false</automated>

## Verification Criteria

Before claiming complete:

1. **Backend tests:**
   ```bash
   cd services/backend && go test ./nursing/... -v
   cd services/backend && go test ./agent/... -v
   ```

2. **Data layer typecheck:**
   ```bash
   pnpm --filter @khanect/data-layer run typecheck
   ```

3. **Encore check:**
   ```bash
   cd services/backend && encore check
   ```

## PLANNING COMPLETE
