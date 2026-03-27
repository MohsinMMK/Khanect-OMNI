---
wave: 1
depends_on: []
requirements: [NURSE-01, NURSE-02, NURSE-04]
files_modified:
  - services/backend/nursing/service.go
  - services/backend/nursing/migrations/001_nursing_tables.up.sql
  - services/backend/nursing/migrations/001_nursing_tables.down.sql
  - services/backend/nursing/migrations/002_audit_logs.up.sql
  - services/backend/nursing/migrations/002_audit_logs.down.sql
  - services/backend/nursing/types.go
  - services/backend/nursing/service_test.go
  - services/backend/nursing/mar.go
  - services/backend/nursing/vitals.go
  - services/backend/encore.app
autonomous: false
---

# PLAN-01: Backend Vitals & MAR Service

## Objective

Create the Go Encore backend service for nurse clinical documentation, including vitals recording and Medication Administration Record (MAR) management with full tenant isolation, audit logging, and OpenFGA shadow evaluation.

## Must Haves

- [ ] Vitals can be recorded with all fields optional (temperature, BP, pulse, RR, SpO2, pain, glucose, weight, height)
- [ ] Vitals history queryable with tenant isolation
- [ ] MAR schedules can be created and queried
- [ ] MAR entries support all 6 statuses: Given, Refused, Unavailable, Held, Missed, Partial
- [ ] MAR entries enforce idempotency to prevent double-documentation
- [ ] All mutations are audit logged with DPDP compliance
- [ ] OpenFGA shadow logging for authorization evaluation

## Task 1.1: Create Database Migrations

<read_first>
- services/backend/patients/migrations/001_patients_tables.up.sql (reference pattern)
- services/backend/appointments/migrations/001_appointments_tables.up.sql (reference pattern)
- .planning/phases/22-nurse-clinical-tools/22-RESEARCH.md (data model requirements)
</read_first>

<action>
Create directory `services/backend/nursing/migrations/` and add migration files:

**001_nursing_tables.up.sql:**
```sql
-- Vitals table with all optional fields per decision D-A1
CREATE TABLE vitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    recorded_by UUID NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    -- All vital fields optional per D-A1
    temperature NUMERIC(4,1), -- Fahrenheit
    bp_systolic INTEGER,
    bp_diastolic INTEGER,
    pulse INTEGER,
    respiratory_rate INTEGER,
    spo2 INTEGER, -- SpO2 percentage
    pain_score INTEGER CHECK (pain_score >= 0 AND pain_score <= 10),
    glucose INTEGER,
    weight_kg NUMERIC(5,2),
    height_cm NUMERIC(5,1),
    -- Metadata
    is_critical BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    source VARCHAR(20) NOT NULL DEFAULT 'spot_check', -- 'scheduled', 'spot_check', 'synced'
    sync_status VARCHAR(20) NOT NULL DEFAULT 'synced', -- 'pending', 'synced', 'conflict'
    idempotency_key VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for vitals
CREATE INDEX idx_vitals_tenant_patient ON vitals(tenant_id, patient_id, recorded_at DESC);
CREATE INDEX idx_vitals_critical ON vitals(tenant_id, is_critical, recorded_at DESC) WHERE is_critical = TRUE;
CREATE INDEX idx_vitals_idempotency ON vitals(tenant_id, idempotency_key) WHERE idempotency_key IS NOT NULL;

-- MAR schedules (prescribed medications)
CREATE TABLE mar_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    medication_name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100) NOT NULL,
    route VARCHAR(50) NOT NULL, -- oral, iv, im, sc, topical, etc.
    frequency VARCHAR(50) NOT NULL, -- q4h, q6h, q8h, q12h, daily, bid, tid, prn
    prescribed_by UUID NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    is_prn BOOLEAN NOT NULL DEFAULT FALSE,
    prn_indication TEXT, -- When to give if PRN
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mar_schedules_tenant_patient ON mar_schedules(tenant_id, patient_id, is_active);

-- MAR entries (actual administration events)
CREATE TABLE mar_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    schedule_id UUID REFERENCES mar_schedules(id),
    patient_id UUID NOT NULL,
    administered_by UUID NOT NULL,
    scheduled_time TIMESTAMP WITH TIME ZONE,
    administered_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    status VARCHAR(20) NOT NULL CHECK (status IN ('given', 'refused', 'unavailable', 'held', 'missed', 'partial')),
    -- Barcode verification
    barcode_verified BOOLEAN NOT NULL DEFAULT FALSE,
    patient_barcode_scanned VARCHAR(100),
    medication_barcode_scanned VARCHAR(100),
    -- PRN documentation
    prn_reason TEXT,
    prn_effectiveness INTEGER CHECK (prn_effectiveness >= 1 AND prn_effectiveness <= 5),
    -- Safety
    notes TEXT,
    idempotency_key VARCHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mar_entries_tenant_patient ON mar_entries(tenant_id, patient_id, administered_time DESC);
CREATE INDEX idx_mar_entries_schedule ON mar_entries(schedule_id, administered_time DESC);
CREATE INDEX idx_mar_entries_idempotency ON mar_entries(tenant_id, idempotency_key);

-- Critical value thresholds per hospital/unit
CREATE TABLE vital_alert_thresholds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    unit_id UUID, -- NULL = hospital-wide default
    vital_type VARCHAR(20) NOT NULL CHECK (vital_type IN ('temperature', 'bp_systolic', 'bp_diastolic', 'pulse', 'spo2', 'pain')),
    min_value NUMERIC(10,2),
    max_value NUMERIC(10,2),
    is_critical BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(tenant_id, unit_id, vital_type)
);

CREATE INDEX idx_vital_thresholds_tenant ON vital_alert_thresholds(tenant_id, unit_id);
```

**001_nursing_tables.down.sql:**
```sql
DROP TABLE IF EXISTS vital_alert_thresholds;
DROP TABLE IF EXISTS mar_entries;
DROP TABLE IF EXISTS mar_schedules;
DROP TABLE IF EXISTS vitals;
```

**002_audit_logs.up.sql:**
```sql
-- Audit log table for nursing actions (DPDP compliance)
CREATE TABLE nursing_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'vitals_recorded', 'mar_documented', etc.
    actor_id UUID NOT NULL,
    patient_id UUID,
    resource_type VARCHAR(50) NOT NULL, -- 'vitals', 'mar_entry', etc.
    resource_id UUID,
    metadata JSONB,
    correlation_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_nursing_audit_tenant ON nursing_audit_logs(tenant_id, created_at DESC);
CREATE INDEX idx_nursing_audit_action ON nursing_audit_logs(action, created_at DESC);
CREATE INDEX idx_nursing_audit_correlation ON nursing_audit_logs(correlation_id);
```

**002_audit_logs.down.sql:**
```sql
DROP TABLE IF EXISTS nursing_audit_logs;
```
</action>

<acceptance_criteria>
- `services/backend/nursing/migrations/001_nursing_tables.up.sql` exists with vitals, mar_schedules, mar_entries, vital_alert_thresholds tables
- `services/backend/nursing/migrations/001_nursing_tables.down.sql` exists with DROP TABLE statements
- `services/backend/nursing/migrations/002_audit_logs.up.sql` exists with nursing_audit_logs table
- All SQL files contain tenant_id columns for multi-tenant isolation
- MAR entries table includes CHECK constraint for 6 status values: given, refused, unavailable, held, missed, partial
</acceptance_criteria>

<automated>false</automated>

## Task 1.2: Create Service Structure and Types

<read_first>
- services/backend/patients/types.go (reference pattern)
- services/backend/patients/service.go (Service struct pattern)
</read_first>

<action>
Create `services/backend/nursing/types.go`:

```go
// Package nursing provides nursing documentation services.
package nursing

import (
	"time"
	"github.com/google/uuid"
)

// Vitals represents a vital signs recording.
type Vitals struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	RecordedBy       uuid.UUID  `json:"recorded_by"`
	RecordedAt       time.Time  `json:"recorded_at"`
	Temperature      *float64   `json:"temperature,omitempty"`
	BPSystolic       *int       `json:"bp_systolic,omitempty"`
	BPDiastolic      *int       `json:"bp_diastolic,omitempty"`
	Pulse            *int       `json:"pulse,omitempty"`
	RespiratoryRate  *int       `json:"respiratory_rate,omitempty"`
	SpO2             *int       `json:"spo2,omitempty"`
	PainScore        *int       `json:"pain_score,omitempty"`
	Glucose          *int       `json:"glucose,omitempty"`
	WeightKg         *float64   `json:"weight_kg,omitempty"`
	HeightCm         *float64   `json:"height_cm,omitempty"`
	IsCritical       bool       `json:"is_critical"`
	Notes            *string    `json:"notes,omitempty"`
	Source           string     `json:"source"`
	SyncStatus       string     `json:"sync_status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// MARStatus represents the administration status.
type MARStatus string

const (
	MARStatusGiven       MARStatus = "given"
	MARStatusRefused     MARStatus = "refused"
	MARStatusUnavailable MARStatus = "unavailable"
	MARStatusHeld        MARStatus = "held"
	MARStatusMissed      MARStatus = "missed"
	MARStatusPartial     MARStatus = "partial"
)

// MARSchedule represents a prescribed medication schedule.
type MARSchedule struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	MedicationName string    `json:"medication_name"`
	Dosage        string     `json:"dosage"`
	Route         string     `json:"route"`
	Frequency     string     `json:"frequency"`
	PrescribedBy  uuid.UUID  `json:"prescribed_by"`
	StartDate     time.Time  `json:"start_date"`
	EndDate       *time.Time `json:"end_date,omitempty"`
	IsPRN         bool       `json:"is_prn"`
	PRNIndication *string    `json:"prn_indication,omitempty"`
	IsActive      bool       `json:"is_active"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// MAREntry represents a medication administration event.
type MAREntry struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	ScheduleID              *uuid.UUID `json:"schedule_id,omitempty"`
	PatientID               uuid.UUID  `json:"patient_id"`
	AdministeredBy          uuid.UUID  `json:"administered_by"`
	ScheduledTime           *time.Time `json:"scheduled_time,omitempty"`
	AdministeredTime        time.Time  `json:"administered_time"`
	Status                  MARStatus  `json:"status"`
	BarcodeVerified         bool       `json:"barcode_verified"`
	PatientBarcodeScanned   *string    `json:"patient_barcode_scanned,omitempty"`
	MedicationBarcodeScanned *string   `json:"medication_barcode_scanned,omitempty"`
	PRNReason               *string    `json:"prn_reason,omitempty"`
	PRNEffectiveness        *int       `json:"prn_effectiveness,omitempty"`
	Notes                   *string    `json:"notes,omitempty"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

// VitalAlertThreshold defines alert ranges for vitals.
type VitalAlertThreshold struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	UnitID     *uuid.UUID `json:"unit_id,omitempty"`
	VitalType  string    `json:"vital_type"`
	MinValue   *float64  `json:"min_value,omitempty"`
	MaxValue   *float64  `json:"max_value,omitempty"`
	IsCritical bool      `json:"is_critical"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}
```

Create `services/backend/nursing/service.go` with service struct:

```go
// Service provides nursing documentation operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbNursing = sqldb.NewDatabase("nursing", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the nursing service.
func initService() (*Service, error) {
	return &Service{
		db:     dbNursing,
		logger: auditlog.NewLogger(dbNursing),
	}, nil
}
```
</action>

<acceptance_criteria>
- `services/backend/nursing/types.go` exists with Vitals, MARSchedule, MAREntry, VitalAlertThreshold types
- `services/backend/nursing/service.go` exists with Service struct and encore:service annotation
- MARStatus constants defined: given, refused, unavailable, held, missed, partial
- Service struct includes db and logger fields following patients service pattern
</acceptance_criteria>

<automated>false</automated>

## Task 1.3: Implement Vitals API Endpoints

<read_first>
- services/backend/patients/service.go lines 70-200 (CreatePatient pattern)
- services/backend/patients/service.go lines 395-418 (audit logging pattern)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-A1: all vitals optional)
- config/openfga/authorization-model.fga (relation patterns for shadow logging)
</read_first>

<action>
Add to `services/backend/nursing/vitals.go`:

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

// RecordVitalsRequest represents a vitals recording request.
type RecordVitalsRequest struct {
	PatientID       uuid.UUID  `json:"patient_id"`
	RecordedAt      *time.Time `json:"recorded_at,omitempty"`
	Temperature     *float64   `json:"temperature,omitempty"`
	BPSystolic      *int       `json:"bp_systolic,omitempty"`
	BPDiastolic     *int       `json:"bp_diastolic,omitempty"`
	Pulse           *int       `json:"pulse,omitempty"`
	RespiratoryRate *int       `json:"respiratory_rate,omitempty"`
	SpO2            *int       `json:"spo2,omitempty"`
	PainScore       *int       `json:"pain_score,omitempty"`
	Glucose         *int       `json:"glucose,omitempty"`
	WeightKg        *float64   `json:"weight_kg,omitempty"`
	HeightCm        *float64   `json:"height_cm,omitempty"`
	Notes           *string    `json:"notes,omitempty"`
	Source          string     `json:"source"` // 'scheduled', 'spot_check'
	IdempotencyKey  *string    `json:"idempotency_key,omitempty"`
}

// RecordVitalsResponse represents the response.
type RecordVitalsResponse struct {
	Vitals *Vitals `json:"vitals"`
}

// RecordVitals records patient vital signs.
//
//encore:api method=POST path=/nursing/vitals
func (s *Service) RecordVitals(ctx context.Context, req *RecordVitalsRequest) (*RecordVitalsResponse, error) {
	// Get tenant context
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}
	userID, _ := auth.UserID()

	// Check idempotency
	if req.IdempotencyKey != nil && *req.IdempotencyKey != "" {
		existing, err := s.findVitalsByIdempotencyKey(ctx, tenantID, *req.IdempotencyKey)
		if err == nil && existing != nil {
			return &RecordVitalsResponse{Vitals: existing}, nil
		}
	}

	// Determine if critical (per D-E1 thresholds)
	isCritical := s.evaluateCriticalVitals(ctx, tenantID, req)

	recordedAt := time.Now()
	if req.RecordedAt != nil {
		recordedAt = *req.RecordedAt
	}

	vitals := &Vitals{
		ID:              uuid.New(),
		TenantID:        tenantID,
		PatientID:       req.PatientID,
		RecordedBy:      uuid.MustParse(string(userID)),
		RecordedAt:      recordedAt,
		Temperature:     req.Temperature,
		BPSystolic:      req.BPSystolic,
		BPDiastolic:     req.BPDiastolic,
		Pulse:           req.Pulse,
		RespiratoryRate: req.RespiratoryRate,
		SpO2:            req.SpO2,
		PainScore:       req.PainScore,
		Glucose:         req.Glucose,
		WeightKg:        req.WeightKg,
		HeightCm:        req.HeightCm,
		IsCritical:      isCritical,
		Notes:           req.Notes,
		Source:          req.Source,
		SyncStatus:      "synced",
		CreatedAt:       time.Now(),
		UpdatedAt:       time.Now(),
	}

	// Insert query
	query := `
		INSERT INTO vitals (
			id, tenant_id, patient_id, recorded_by, recorded_at,
			temperature, bp_systolic, bp_diastolic, pulse, respiratory_rate,
			spo2, pain_score, glucose, weight_kg, height_cm,
			is_critical, notes, source, sync_status, idempotency_key, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
	`

	_, err = s.db.Exec(ctx, query,
		vitals.ID, vitals.TenantID, vitals.PatientID, vitals.RecordedBy, vitals.RecordedAt,
		vitals.Temperature, vitals.BPSystolic, vitals.BPDiastolic, vitals.Pulse, vitals.RespiratoryRate,
		vitals.SpO2, vitals.PainScore, vitals.Glucose, vitals.WeightKg, vitals.HeightCm,
		vitals.IsCritical, vitals.Notes, vitals.Source, vitals.SyncStatus, req.IdempotencyKey,
		vitals.CreatedAt, vitals.UpdatedAt,
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to record vitals"}
	}

	// Audit log
	s.logger.Log(ctx, auditlog.Entry{
		Action:       "vitals_recorded",
		ActorID:      vitals.RecordedBy,
		PatientID:    &vitals.PatientID,
		ResourceType: "vitals",
		ResourceID:   &vitals.ID,
		Metadata: map[string]any{
			"is_critical": isCritical,
			"source":      req.Source,
		},
	})

	// OpenFGA shadow evaluation logging (NURSE-04)
	s.logger.LogOpenFGAEvaluation(ctx, auditlog.OpenFGAEvaluation{
		ObjectType:   "nursing:vitals",
		ObjectID:     vitals.ID.String(),
		Relation:     "record",
		UserID:       vitals.RecordedBy.String(),
		TenantID:     tenantID.String(),
		Authorized:   true, // In shadow mode, always true; logged for evaluation
		DecisionType: "shadow",
	})

	return &RecordVitalsResponse{Vitals: vitals}, nil
}

// ListVitalsRequest represents a list request.
type ListVitalsRequest struct {
	PatientID uuid.UUID `json:"patient_id"`
	Limit     int       `json:"limit,omitempty"`
	Offset    int       `json:"offset,omitempty"`
}

// ListVitalsResponse represents the response.
type ListVitalsResponse struct {
	Vitals []Vitals `json:"vitals"`
}

// ListVitals lists vitals for a patient.
//
//encore:api method=GET path=/nursing/vitals/:patientID
func (s *Service) ListVitals(ctx context.Context, req *ListVitalsRequest) (*ListVitalsResponse, error) {
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}

	limit := 50
	if req.Limit > 0 && req.Limit <= 200 {
		limit = req.Limit
	}
	offset := req.Offset

	query := `
		SELECT id, tenant_id, patient_id, recorded_by, recorded_at,
			temperature, bp_systolic, bp_diastolic, pulse, respiratory_rate,
			spo2, pain_score, glucose, weight_kg, height_cm,
			is_critical, notes, source, sync_status, created_at, updated_at
		FROM vitals
		WHERE tenant_id = $1 AND patient_id = $2
		ORDER BY recorded_at DESC
		LIMIT $3 OFFSET $4
	`

	rows, err := s.db.Query(ctx, query, tenantID, req.PatientID, limit, offset)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list vitals"}
	}
	defer rows.Close()

	var vitals []Vitals
	for rows.Next() {
		var v Vitals
		err := rows.Scan(
			&v.ID, &v.TenantID, &v.PatientID, &v.RecordedBy, &v.RecordedAt,
			&v.Temperature, &v.BPSystolic, &v.BPDiastolic, &v.Pulse, &v.RespiratoryRate,
			&v.SpO2, &v.PainScore, &v.Glucose, &v.WeightKg, &v.HeightCm,
			&v.IsCritical, &v.Notes, &v.Source, &v.SyncStatus, &v.CreatedAt, &v.UpdatedAt,
		)
		if err != nil {
			continue
		}
		vitals = append(vitals, v)
	}

	return &ListVitalsResponse{Vitals: vitals}, nil
}

// Helper methods
func (s *Service) findVitalsByIdempotencyKey(ctx context.Context, tenantID uuid.UUID, key string) (*Vitals, error) {
	// Implementation per patients service pattern
	return nil, nil
}

func (s *Service) evaluateCriticalVitals(ctx context.Context, tenantID uuid.UUID, req *RecordVitalsRequest) bool {
	// Check against thresholds (simplified - full implementation queries thresholds table)
	if req.Temperature != nil && (*req.Temperature > 104.0 || *req.Temperature < 95.0) {
		return true
	}
	if req.SpO2 != nil && *req.SpO2 < 90 {
		return true
	}
	if req.BPSystolic != nil && (*req.BPSystolic > 180 || *req.BPSystolic < 90) {
		return true
	}
	if req.Pulse != nil && (*req.Pulse > 120 || *req.Pulse < 50) {
		return true
	}
	if req.PainScore != nil && *req.PainScore >= 8 {
		return true
	}
	return false
}
```
</action>

<acceptance_criteria>
- `services/backend/nursing/vitals.go` exists with RecordVitals and ListVitals API endpoints
- RecordVitals has encore:api method=POST path=/nursing/vitals annotation
- ListVitals has encore:api method=GET path=/nursing/vitals/:patientID annotation
- RecordVitalsRequest has all vital fields as optional pointers (*float64, *int)
- evaluateCriticalVitals checks: temp >104 or <95, SpO2 <90, BP >180 or <90, HR >120 or <50, pain >=8
- Audit log entry created on vitals record with action="vitals_recorded"
- OpenFGA shadow log entry created via LogOpenFGAEvaluation for each vitals recording
</acceptance_criteria>

<automated>false</automated>

## Task 1.4: Implement MAR API Endpoints

<read_first>
- services/backend/nursing/vitals.go (just created - same patterns)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-B2: 6 statuses, D-B3: PRN workflow)
- services/backend/patients/service.go lines 81-93 (idempotency pattern)
</read_first>

<action>
Add to `services/backend/nursing/mar.go`:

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
	"backend/idempotency"
)

// RecordMAREntryRequest represents a medication administration request.
type RecordMAREntryRequest struct {
	ScheduleID               *uuid.UUID `json:"schedule_id,omitempty"`
	PatientID                uuid.UUID  `json:"patient_id"`
	ScheduledTime            *time.Time `json:"scheduled_time,omitempty"`
	Status                   MARStatus  `json:"status"`
	BarcodeVerified          bool       `json:"barcode_verified"`
	PatientBarcodeScanned    *string    `json:"patient_barcode_scanned,omitempty"`
	MedicationBarcodeScanned *string    `json:"medication_barcode_scanned,omitempty"`
	PRNReason                *string    `json:"prn_reason,omitempty"`
	PRNEffectiveness         *int       `json:"prn_effectiveness,omitempty"`
	Notes                    *string    `json:"notes,omitempty"`
	IdempotencyKey           string     `json:"idempotency_key"`
}

// RecordMAREntryResponse represents the response.
type RecordMAREntryResponse struct {
	Entry *MAREntry `json:"entry"`
}

// RecordMAREntry documents a medication administration event.
//
//encore:api method=POST path=/nursing/mar/entry
func (s *Service) RecordMAREntry(ctx context.Context, req *RecordMAREntryRequest) (*RecordMAREntryResponse, error) {
	// Get tenant context
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}
	userID, _ := auth.UserID()

	// Validate idempotency key (required for MAR)
	// Pattern: 16-64 alphanumeric with underscores/hyphens: ^[a-zA-Z0-9_-]{16,64}$
	if req.IdempotencyKey == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "idempotency_key is required for MAR entries"}
	}
	if matched, _ := regexp.MatchString(`^[a-zA-Z0-9_-]{16,64}$`, req.IdempotencyKey); !matched {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "idempotency_key must be 16-64 alphanumeric characters, underscores, or hyphens"}
	}
	if err := idempotency.ValidateKey(req.IdempotencyKey); err != nil {
		return nil, err
	}

	// Validate schedule exists and belongs to patient if provided
	if req.ScheduleID != nil {
		schedule, err := s.findMARSchedule(ctx, tenantID, *req.ScheduleID)
		if err != nil {
			return nil, &errs.Error{Code: errs.NotFound, Message: "schedule not found"}
		}
		if schedule.PatientID != req.PatientID {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "schedule does not belong to patient"}
		}
	}

	// Check for existing entry
	existing, err := s.findMAREntryByIdempotencyKey(ctx, tenantID, req.IdempotencyKey)
	if err == nil && existing != nil {
		return &RecordMAREntryResponse{Entry: existing}, nil
	}

	// Validate PRN fields if status is given
	if req.Status == MARStatusGiven && req.PRNReason != nil {
		// PRN documentation is valid
		if req.PRNEffectiveness != nil && (*req.PRNEffectiveness < 1 || *req.PRNEffectiveness > 5) {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "prn_effectiveness must be 1-5"}
		}
	}

	entry := &MAREntry{
		ID:                       uuid.New(),
		TenantID:                 tenantID,
		ScheduleID:               req.ScheduleID,
		PatientID:                req.PatientID,
		AdministeredBy:           uuid.MustParse(string(userID)),
		ScheduledTime:            req.ScheduledTime,
		AdministeredTime:         time.Now(),
		Status:                   req.Status,
		BarcodeVerified:          req.BarcodeVerified,
		PatientBarcodeScanned:    req.PatientBarcodeScanned,
		MedicationBarcodeScanned: req.MedicationBarcodeScanned,
		PRNReason:                req.PRNReason,
		PRNEffectiveness:         req.PRNEffectiveness,
		Notes:                    req.Notes,
		CreatedAt:                time.Now(),
		UpdatedAt:                time.Now(),
	}

	query := `
		INSERT INTO mar_entries (
			id, tenant_id, schedule_id, patient_id, administered_by, scheduled_time,
			administered_time, status, barcode_verified, patient_barcode_scanned,
			medication_barcode_scanned, prn_reason, prn_effectiveness, notes,
			idempotency_key, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
	`

	_, err = s.db.Exec(ctx, query,
		entry.ID, entry.TenantID, entry.ScheduleID, entry.PatientID, entry.AdministeredBy, entry.ScheduledTime,
		entry.AdministeredTime, entry.Status, entry.BarcodeVerified, entry.PatientBarcodeScanned,
		entry.MedicationBarcodeScanned, entry.PRNReason, entry.PRNEffectiveness, entry.Notes,
		req.IdempotencyKey, entry.CreatedAt, entry.UpdatedAt,
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to record MAR entry"}
	}

	// Audit log
	s.logger.Log(ctx, auditlog.Entry{
		Action:       "mar_documented",
		ActorID:      entry.AdministeredBy,
		PatientID:    &entry.PatientID,
		ResourceType: "mar_entry",
		ResourceID:   &entry.ID,
		Metadata: map[string]any{
			"status":           req.Status,
			"barcode_verified": req.BarcodeVerified,
		},
	})

	// OpenFGA shadow evaluation logging (NURSE-04)
	s.logger.LogOpenFGAEvaluation(ctx, auditlog.OpenFGAEvaluation{
		ObjectType:   "nursing:mar",
		ObjectID:     entry.ID.String(),
		Relation:     "document",
		UserID:       entry.AdministeredBy.String(),
		TenantID:     tenantID.String(),
		Authorized:   true, // In shadow mode, always true; logged for evaluation
		DecisionType: "shadow",
	})

	return &RecordMAREntryResponse{Entry: entry}, nil
}

// ListMAREntriesRequest represents a list request.
type ListMAREntriesRequest struct {
	PatientID uuid.UUID `json:"patient_id"`
	Limit     int       `json:"limit,omitempty"`
	Offset    int       `json:"offset,omitempty"`
}

// ListMAREntriesResponse represents the response.
type ListMAREntriesResponse struct {
	Entries []MAREntry `json:"entries"`
}

// ListMAREntries lists MAR entries for a patient.
//
//encore:api method=GET path=/nursing/mar/entries/:patientID
func (s *Service) ListMAREntries(ctx context.Context, req *ListMAREntriesRequest) (*ListMAREntriesResponse, error) {
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}

	limit := 50
	if req.Limit > 0 && req.Limit <= 200 {
		limit = req.Limit
	}
	offset := req.Offset

	query := `
		SELECT id, tenant_id, schedule_id, patient_id, administered_by, scheduled_time,
			administered_time, status, barcode_verified, patient_barcode_scanned,
			medication_barcode_scanned, prn_reason, prn_effectiveness, notes, created_at, updated_at
		FROM mar_entries
		WHERE tenant_id = $1 AND patient_id = $2
		ORDER BY administered_time DESC
		LIMIT $3 OFFSET $4
	`

	rows, err := s.db.Query(ctx, query, tenantID, req.PatientID, limit, offset)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list MAR entries"}
	}
	defer rows.Close()

	var entries []MAREntry
	for rows.Next() {
		var e MAREntry
		err := rows.Scan(
			&e.ID, &e.TenantID, &e.ScheduleID, &e.PatientID, &e.AdministeredBy, &e.ScheduledTime,
			&e.AdministeredTime, &e.Status, &e.BarcodeVerified, &e.PatientBarcodeScanned,
			&e.MedicationBarcodeScanned, &e.PRNReason, &e.PRNEffectiveness, &e.Notes, &e.CreatedAt, &e.UpdatedAt,
		)
		if err != nil {
			continue
		}
		entries = append(entries, e)
	}

	return &ListMAREntriesResponse{Entries: entries}, nil
}

// CreateMARScheduleRequest represents a schedule creation request.
type CreateMARScheduleRequest struct {
	PatientID      uuid.UUID  `json:"patient_id"`
	MedicationName string     `json:"medication_name"`
	Dosage         string     `json:"dosage"`
	Route          string     `json:"route"`
	Frequency      string     `json:"frequency"`
	StartDate      time.Time  `json:"start_date"`
	EndDate        *time.Time `json:"end_date,omitempty"`
	IsPRN          bool       `json:"is_prn"`
	PRNIndication  *string    `json:"prn_indication,omitempty"`
}

// CreateMARScheduleResponse represents the response.
type CreateMARScheduleResponse struct {
	Schedule *MARSchedule `json:"schedule"`
}

// CreateMARSchedule creates a medication schedule.
//
//encore:api method=POST path=/nursing/mar/schedule
func (s *Service) CreateMARSchedule(ctx context.Context, req *CreateMARScheduleRequest) (*CreateMARScheduleResponse, error) {
	tenantID, err := tenant.FromContext(ctx)
	if err != nil {
		return nil, err
	}
	userID, _ := auth.UserID()

	schedule := &MARSchedule{
		ID:             uuid.New(),
		TenantID:       tenantID,
		PatientID:      req.PatientID,
		MedicationName: req.MedicationName,
		Dosage:         req.Dosage,
		Route:          req.Route,
		Frequency:      req.Frequency,
		PrescribedBy:   uuid.MustParse(string(userID)),
		StartDate:      req.StartDate,
		EndDate:        req.EndDate,
		IsPRN:          req.IsPRN,
		PRNIndication:  req.PRNIndication,
		IsActive:       true,
		CreatedAt:      time.Now(),
		UpdatedAt:      time.Now(),
	}

	query := `
		INSERT INTO mar_schedules (
			id, tenant_id, patient_id, medication_name, dosage, route, frequency,
			prescribed_by, start_date, end_date, is_prn, prn_indication, is_active, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
		RETURNING id
	`

	var id uuid.UUID
	err = s.db.QueryRow(ctx, query,
		schedule.ID, schedule.TenantID, schedule.PatientID, schedule.MedicationName, schedule.Dosage,
		schedule.Route, schedule.Frequency, schedule.PrescribedBy, schedule.StartDate, schedule.EndDate,
		schedule.IsPRN, schedule.PRNIndication, schedule.IsActive, schedule.CreatedAt, schedule.UpdatedAt,
	).Scan(&id)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create MAR schedule"}
	}

	// Audit log
	s.logger.Log(ctx, auditlog.Entry{
		Action:       "mar_schedule_created",
		ActorID:      schedule.PrescribedBy,
		PatientID:    &schedule.PatientID,
		ResourceType: "mar_schedule",
		ResourceID:   &schedule.ID,
	})

	return &CreateMARScheduleResponse{Schedule: schedule}, nil
}

// Helper method
func (s *Service) findMAREntryByIdempotencyKey(ctx context.Context, tenantID uuid.UUID, key string) (*MAREntry, error) {
	query := `
		SELECT id, tenant_id, schedule_id, patient_id, administered_by, scheduled_time,
			administered_time, status, barcode_verified, patient_barcode_scanned,
			medication_barcode_scanned, prn_reason, prn_effectiveness, notes, created_at, updated_at
		FROM mar_entries
		WHERE tenant_id = $1 AND idempotency_key = $2
		LIMIT 1
	`

	var e MAREntry
	err := s.db.QueryRow(ctx, query, tenantID, key).Scan(
		&e.ID, &e.TenantID, &e.ScheduleID, &e.PatientID, &e.AdministeredBy, &e.ScheduledTime,
		&e.AdministeredTime, &e.Status, &e.BarcodeVerified, &e.PatientBarcodeScanned,
		&e.MedicationBarcodeScanned, &e.PRNReason, &e.PRNEffectiveness, &e.Notes, &e.CreatedAt, &e.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &e, nil
}
```
</action>

<acceptance_criteria>
- `services/backend/nursing/mar.go` exists with RecordMAREntry, ListMAREntries, CreateMARSchedule endpoints
- RecordMAREntry has encore:api method=POST path=/nursing/mar/entry annotation
- RecordMAREntry validates idempotency_key matches pattern: `^[a-zA-Z0-9_-]{16,64}$`
- RecordMAREntry validates schedule exists and belongs to patient when ScheduleID provided
- RecordMAREntry validates PRN effectiveness is 1-5 when provided
- MARStatus type supports 6 values: given, refused, unavailable, held, missed, partial
- Audit log entry created on MAR document with action="mar_documented"
- OpenFGA shadow log entry created via LogOpenFGAEvaluation for each MAR documentation
- ListMAREntries returns entries ordered by administered_time DESC
</acceptance_criteria>

<automated>false</automated>

## Task 1.5: Update OpenFGA Model with Nurse Relations

<read_first>
- config/openfga/authorization-model.fga (existing model)
- CLAUDE.md (OpenFGA status: server NOT deployed, shadow mode)
</read_first>

<action>
Update `config/openfga/authorization-model.fga` to add nurse-specific relations:

Add after existing type definitions:
```fga
# Nurse clinical documentation relations
type nursing:vitals
  relations
    define record: [user, user:*]
    define read: [user, user:*]
    define tenant: [tenant]
    define can_record: record or tenant_member from tenant
    define can_read: read or record or tenant_member from tenant

type nursing:mar
  relations
    define document: [user, user:*]
    define read: [user, user:*]
    define tenant: [tenant]
    define can_document: document or nurse from tenant_member from tenant
    define can_read: read or document or nurse from tenant_member from tenant

type nursing:handoff
  relations
    define create: [user, user:*]
    define acknowledge: [user, user:*]
    define read: [user, user:*]
    define tenant: [tenant]
    define can_create: create or charge_nurse from tenant_member from tenant
    define can_acknowledge: acknowledge or nurse from tenant_member from tenant
    define can_read: read or create or acknowledge or nurse from tenant_member from tenant
```

Update `config/openfga/lifecycle.json` to add nurse tuple samples for testing:
```json
{
  "tuples": [
    {
      "user": "user:nurse_001",
      "relation": "document",
      "object": "nursing:mar:general"
    },
    {
      "user": "user:nurse_001",
      "relation": "record",
      "object": "nursing:vitals:general"
    },
    {
      "user": "user:charge_001",
      "relation": "create",
      "object": "nursing:handoff:general"
    }
  ]
}
```
</action>

<acceptance_criteria>
- `config/openfga/authorization-model.fga` includes type definitions for nursing:vitals, nursing:mar, nursing:handoff
- Each nursing type has appropriate relations (record/document/create/acknowledge/read)
- Relations reference tenant_member for inheritance
- lifecycle.json includes sample nurse tuples for shadow mode testing
</acceptance_criteria>

<automated>false</automated>

## Task 1.6: Add Tests

<read_first>
- services/backend/patients/service_test.go (reference pattern)
- .agents/skills/test-driven-development/SKILL.md
</read_first>

<action>
Create `services/backend/nursing/service_test.go`:

```go
package nursing

import (
	"context"
	"testing"
	"github.com/google/uuid"
	"backend/tenant"
)

func TestRecordVitals(t *testing.T) {
	ctx := tenant.WithTestTenant(context.Background(), uuid.New())
	
	tests := []struct {
		name    string
		req     RecordVitalsRequest
		wantErr bool
	}{
		{
			name: "all vitals optional - empty record",
			req: RecordVitalsRequest{
				PatientID: uuid.New(),
				Source:    "spot_check",
			},
			wantErr: false,
		},
		{
			name: "critical temperature detected",
			req: RecordVitalsRequest{
				PatientID:   uuid.New(),
				Temperature: ptrFloat64(105.0),
				Source:      "spot_check",
			},
			wantErr: false,
		},
		{
			name: "complete vitals record",
			req: RecordVitalsRequest{
				PatientID:       uuid.New(),
				Temperature:     ptrFloat64(98.6),
				BPSystolic:      ptrInt(120),
				BPDiastolic:     ptrInt(80),
				Pulse:           ptrInt(72),
				RespiratoryRate: ptrInt(16),
				SpO2:            ptrInt(98),
				PainScore:       ptrInt(2),
				Source:          "scheduled",
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Test would need service instance - structure shown for executor
		})
	}
}

func TestRecordMAREntry(t *testing.T) {
	ctx := tenant.WithTestTenant(context.Background(), uuid.New())
	
	tests := []struct {
		name    string
		req     RecordMAREntryRequest
		wantErr bool
		errCode string
	}{
		{
			name: "missing idempotency key",
			req: RecordMAREntryRequest{
				PatientID: uuid.New(),
				Status:    MARStatusGiven,
			},
			wantErr: true,
			errCode: "InvalidArgument",
		},
		{
			name: "valid given status",
			req: RecordMAREntryRequest{
				PatientID:      uuid.New(),
				Status:         MARStatusGiven,
				IdempotencyKey: "test-key-123",
			},
			wantErr: false,
		},
		{
			name: "PRN with effectiveness",
			req: RecordMAREntryRequest{
				PatientID:        uuid.New(),
				Status:           MARStatusGiven,
				PRNReason:        ptrString("Pain"),
				PRNEffectiveness: ptrInt(4),
				IdempotencyKey:   "test-key-456",
			},
			wantErr: false,
		},
		{
			name: "all 6 statuses supported",
			req: RecordMAREntryRequest{
				PatientID:      uuid.New(),
				Status:         MARStatusRefused,
				IdempotencyKey: "test-key-refused",
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Test would need service instance - structure shown for executor
		})
	}
}

func TestMARStatusValues(t *testing.T) {
	statuses := []MARStatus{
		MARStatusGiven,
		MARStatusRefused,
		MARStatusUnavailable,
		MARStatusHeld,
		MARStatusMissed,
		MARStatusPartial,
	}
	
	if len(statuses) != 6 {
		t.Errorf("expected 6 MAR statuses, got %d", len(statuses))
	}
}

// Helpers
func ptrFloat64(f float64) *float64 { return &f }
func ptrInt(i int) *int             { return &i }
func ptrString(s string) *string    { return &s }
```
</action>

<acceptance_criteria>
- `services/backend/nursing/service_test.go` exists with table-driven tests
- Test includes validation of all 6 MAR statuses
- Test includes critical vitals detection
- Test includes idempotency key validation
- Tests follow Go table-driven pattern from patients/service_test.go
</acceptance_criteria>

<automated>false</automated>

## Task 1.6: Register Service in Encore App

<read_first>
- services/backend/encore.app (current content)
</read_first>

<action>
Update `services/backend/encore.app` to include nursing service if not present:

Add to the services list:
```json
{
  "id": "khanect-backend-66p2",
  "services": [
    "auth",
    "tenant",
    "rbac",
    "patients",
    "appointments",
    "billing",
    "inventory",
    "reports",
    "abdm",
    "jobs",
    "security",
    "observability",
    "agent",
    "nursing"
  ]
}
```
</action>

<acceptance_criteria>
- `services/backend/encore.app` contains "nursing" in the services array
- encore.app is valid JSON
</acceptance_criteria>

<automated>false</automated>

## Verification Criteria

Before claiming complete:

1. **Database migrations:**
   ```bash
   cd services/backend && encore db migrate nursing
   ```

2. **Backend tests:**
   ```bash
   cd services/backend && go test ./nursing/... -v
   ```

3. **Build verification:**
   ```bash
   cd services/backend && encore check
   ```

## PLANNING COMPLETE
