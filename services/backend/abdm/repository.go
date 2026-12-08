// Package abdm provides database operations for ABDM integration.
package abdm

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

// Repository provides database operations for ABDM entities.
type Repository struct {
	db *sqldb.Database
}

// NewRepository creates a new ABDM repository.
func NewRepository(db *sqldb.Database) *Repository {
	return &Repository{db: db}
}

// ABHA Record Operations

// CreateABHARecord creates a new ABHA record.
func (r *Repository) CreateABHARecord(ctx context.Context, record *ABHARecord) error {
	query := `
		INSERT INTO abdm_abha_records (
			id, tenant_id, patient_id, abha_number, abha_address, status,
			linked_at, linked_by, kyc_status, profile_data, created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
	`

	_, err := r.db.Exec(ctx, query,
		record.ID,
		record.TenantID,
		record.PatientID,
		record.ABHANumber,
		record.ABHAAddress,
		record.Status,
		record.LinkedAt,
		record.LinkedBy,
		record.KYCStatus,
		record.ProfileData,
		record.CreatedAt,
		record.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("failed to create ABHA record: %w", err)
	}
	return nil
}

// GetABHARecordByID retrieves an ABHA record by ID.
func (r *Repository) GetABHARecordByID(ctx context.Context, tenantID, id uuid.UUID) (*ABHARecord, error) {
	query := `
		SELECT id, tenant_id, patient_id, abha_number, abha_address, status,
			linked_at, unlinked_at, linked_by, kyc_status, profile_data, created_at, updated_at
		FROM abdm_abha_records
		WHERE id = $1 AND tenant_id = $2
	`

	var record ABHARecord
	var profileData []byte
	err := r.db.QueryRow(ctx, query, id, tenantID).Scan(
		&record.ID,
		&record.TenantID,
		&record.PatientID,
		&record.ABHANumber,
		&record.ABHAAddress,
		&record.Status,
		&record.LinkedAt,
		&record.UnlinkedAt,
		&record.LinkedBy,
		&record.KYCStatus,
		&profileData,
		&record.CreatedAt,
		&record.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get ABHA record: %w", err)
	}

	if profileData != nil {
		raw := json.RawMessage(profileData)
		record.ProfileData = &raw
	}

	return &record, nil
}

// GetABHARecordByNumber retrieves an ABHA record by ABHA number.
func (r *Repository) GetABHARecordByNumber(ctx context.Context, tenantID uuid.UUID, abhaNumber string) (*ABHARecord, error) {
	query := `
		SELECT id, tenant_id, patient_id, abha_number, abha_address, status,
			linked_at, unlinked_at, linked_by, kyc_status, profile_data, created_at, updated_at
		FROM abdm_abha_records
		WHERE tenant_id = $1 AND abha_number = $2
	`

	var record ABHARecord
	var profileData []byte
	err := r.db.QueryRow(ctx, query, tenantID, abhaNumber).Scan(
		&record.ID,
		&record.TenantID,
		&record.PatientID,
		&record.ABHANumber,
		&record.ABHAAddress,
		&record.Status,
		&record.LinkedAt,
		&record.UnlinkedAt,
		&record.LinkedBy,
		&record.KYCStatus,
		&profileData,
		&record.CreatedAt,
		&record.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get ABHA record: %w", err)
	}

	if profileData != nil {
		raw := json.RawMessage(profileData)
		record.ProfileData = &raw
	}

	return &record, nil
}

// GetABHARecordByPatient retrieves an ABHA record by patient ID.
func (r *Repository) GetABHARecordByPatient(ctx context.Context, tenantID, patientID uuid.UUID) (*ABHARecord, error) {
	query := `
		SELECT id, tenant_id, patient_id, abha_number, abha_address, status,
			linked_at, unlinked_at, linked_by, kyc_status, profile_data, created_at, updated_at
		FROM abdm_abha_records
		WHERE tenant_id = $1 AND patient_id = $2 AND status = 'LINKED'
		ORDER BY linked_at DESC
		LIMIT 1
	`

	var record ABHARecord
	var profileData []byte
	err := r.db.QueryRow(ctx, query, tenantID, patientID).Scan(
		&record.ID,
		&record.TenantID,
		&record.PatientID,
		&record.ABHANumber,
		&record.ABHAAddress,
		&record.Status,
		&record.LinkedAt,
		&record.UnlinkedAt,
		&record.LinkedBy,
		&record.KYCStatus,
		&profileData,
		&record.CreatedAt,
		&record.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get ABHA record: %w", err)
	}

	if profileData != nil {
		raw := json.RawMessage(profileData)
		record.ProfileData = &raw
	}

	return &record, nil
}

func (r *Repository) ResolveTenantByPatientReference(ctx context.Context, patientRef string) (uuid.UUID, error) {
	query := `
		SELECT tenant_id
		FROM abdm_abha_records
		WHERE abha_address = $1 OR abha_number = $1
		ORDER BY linked_at DESC
		LIMIT 1
	`

	var tenantID uuid.UUID
	if err := r.db.QueryRow(ctx, query, patientRef).Scan(&tenantID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return uuid.Nil, nil
		}
		return uuid.Nil, fmt.Errorf("failed to resolve tenant by patient reference: %w", err)
	}

	return tenantID, nil
}

// UpdateABHARecordStatus updates the status of an ABHA record.
func (r *Repository) UpdateABHARecordStatus(ctx context.Context, tenantID, id uuid.UUID, status string, unlinkedAt *time.Time) error {
	query := `
		UPDATE abdm_abha_records
		SET status = $1, unlinked_at = $2, updated_at = $3
		WHERE id = $4 AND tenant_id = $5
	`

	_, err := r.db.Exec(ctx, query, status, unlinkedAt, time.Now(), id, tenantID)
	if err != nil {
		return fmt.Errorf("failed to update ABHA record status: %w", err)
	}
	return nil
}

// Consent Artifact Operations

// CreateConsentArtifact creates a new consent artifact.
func (r *Repository) CreateConsentArtifact(ctx context.Context, artifact *ConsentArtifact) error {
	hiTypesJSON, err := json.Marshal(artifact.HiTypes)
	if err != nil {
		return fmt.Errorf("failed to marshal hi_types: %w", err)
	}

	frequencyJSON, err := json.Marshal(artifact.Frequency)
	if err != nil {
		return fmt.Errorf("failed to marshal frequency: %w", err)
	}

	purposeJSON, err := json.Marshal(artifact.Purpose)
	if err != nil {
		return fmt.Errorf("failed to marshal purpose: %w", err)
	}

	query := `
		INSERT INTO abdm_consent_artifacts (
			id, tenant_id, patient_id, abha_address, consent_id, request_id, status,
			purpose, hi_types, access_mode, from_date, to_date, data_erase_at,
			frequency, granted_at, revoked_at, denied_at, expiry_at,
			abdm_response, created_at, updated_at, created_by
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
	`

	_, err = r.db.Exec(ctx, query,
		artifact.ID,
		artifact.TenantID,
		artifact.PatientID,
		artifact.ABHAAddress,
		artifact.ConsentID,
		artifact.RequestID,
		artifact.Status,
		purposeJSON,
		hiTypesJSON,
		artifact.AccessMode,
		artifact.FromDate,
		artifact.ToDate,
		artifact.DataEraseAt,
		frequencyJSON,
		artifact.GrantedAt,
		artifact.RevokedAt,
		artifact.DeniedAt,
		artifact.ExpiryAt,
		artifact.ABDMResponse,
		artifact.CreatedAt,
		artifact.UpdatedAt,
		artifact.CreatedBy,
	)
	if err != nil {
		return fmt.Errorf("failed to create consent artifact: %w", err)
	}
	return nil
}

// GetConsentArtifactByID retrieves a consent artifact by ID.
func (r *Repository) GetConsentArtifactByID(ctx context.Context, tenantID, id uuid.UUID) (*ConsentArtifact, error) {
	query := `
		SELECT id, tenant_id, patient_id, abha_address, consent_id, request_id, status,
			purpose, hi_types, access_mode, from_date, to_date, data_erase_at,
			frequency, granted_at, revoked_at, denied_at, expiry_at,
			abdm_response, created_at, updated_at, created_by
		FROM abdm_consent_artifacts
		WHERE id = $1 AND tenant_id = $2
	`

	var artifact ConsentArtifact
	var purposeJSON, hiTypesJSON, frequencyJSON, abdmResp []byte

	err := r.db.QueryRow(ctx, query, id, tenantID).Scan(
		&artifact.ID,
		&artifact.TenantID,
		&artifact.PatientID,
		&artifact.ABHAAddress,
		&artifact.ConsentID,
		&artifact.RequestID,
		&artifact.Status,
		&purposeJSON,
		&hiTypesJSON,
		&artifact.AccessMode,
		&artifact.FromDate,
		&artifact.ToDate,
		&artifact.DataEraseAt,
		&frequencyJSON,
		&artifact.GrantedAt,
		&artifact.RevokedAt,
		&artifact.DeniedAt,
		&artifact.ExpiryAt,
		&abdmResp,
		&artifact.CreatedAt,
		&artifact.UpdatedAt,
		&artifact.CreatedBy,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get consent artifact: %w", err)
	}

	// Unmarshal JSON fields
	if purposeJSON != nil {
		json.Unmarshal(purposeJSON, &artifact.Purpose)
	}
	if hiTypesJSON != nil {
		json.Unmarshal(hiTypesJSON, &artifact.HiTypes)
	}
	if frequencyJSON != nil {
		json.Unmarshal(frequencyJSON, &artifact.Frequency)
	}
	if abdmResp != nil {
		raw := json.RawMessage(abdmResp)
		artifact.ABDMResponse = &raw
	}

	return &artifact, nil
}

func (r *Repository) GetConsentArtifactByRequestID(ctx context.Context, tenantID uuid.UUID, requestID string) (*ConsentArtifact, error) {
	query := `
		SELECT id, tenant_id, patient_id, abha_address, consent_id, request_id, status,
			purpose, hi_types, access_mode, from_date, to_date, data_erase_at,
			frequency, granted_at, revoked_at, denied_at, expiry_at,
			abdm_response, created_at, updated_at, created_by
		FROM abdm_consent_artifacts
		WHERE tenant_id = $1 AND request_id = $2
		ORDER BY created_at DESC
		LIMIT 1
	`

	var artifact ConsentArtifact
	var purposeJSON, hiTypesJSON, frequencyJSON, abdmResp []byte

	err := r.db.QueryRow(ctx, query, tenantID, requestID).Scan(
		&artifact.ID,
		&artifact.TenantID,
		&artifact.PatientID,
		&artifact.ABHAAddress,
		&artifact.ConsentID,
		&artifact.RequestID,
		&artifact.Status,
		&purposeJSON,
		&hiTypesJSON,
		&artifact.AccessMode,
		&artifact.FromDate,
		&artifact.ToDate,
		&artifact.DataEraseAt,
		&frequencyJSON,
		&artifact.GrantedAt,
		&artifact.RevokedAt,
		&artifact.DeniedAt,
		&artifact.ExpiryAt,
		&abdmResp,
		&artifact.CreatedAt,
		&artifact.UpdatedAt,
		&artifact.CreatedBy,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get consent artifact by request ID: %w", err)
	}

	if purposeJSON != nil {
		json.Unmarshal(purposeJSON, &artifact.Purpose)
	}
	if hiTypesJSON != nil {
		json.Unmarshal(hiTypesJSON, &artifact.HiTypes)
	}
	if frequencyJSON != nil {
		json.Unmarshal(frequencyJSON, &artifact.Frequency)
	}
	if abdmResp != nil {
		raw := json.RawMessage(abdmResp)
		artifact.ABDMResponse = &raw
	}

	return &artifact, nil
}

// GetConsentArtifactByConsentID retrieves a consent artifact by ABDM consent ID.
func (r *Repository) GetConsentArtifactByConsentID(ctx context.Context, tenantID uuid.UUID, consentID string) (*ConsentArtifact, error) {
	query := `
		SELECT id, tenant_id, patient_id, abha_address, consent_id, request_id, status,
			purpose, hi_types, access_mode, from_date, to_date, data_erase_at,
			frequency, granted_at, revoked_at, denied_at, expiry_at,
			abdm_response, created_at, updated_at, created_by
		FROM abdm_consent_artifacts
		WHERE tenant_id = $1 AND consent_id = $2
	`

	var artifact ConsentArtifact
	var purposeJSON, hiTypesJSON, frequencyJSON, abdmResp []byte

	err := r.db.QueryRow(ctx, query, tenantID, consentID).Scan(
		&artifact.ID,
		&artifact.TenantID,
		&artifact.PatientID,
		&artifact.ABHAAddress,
		&artifact.ConsentID,
		&artifact.RequestID,
		&artifact.Status,
		&purposeJSON,
		&hiTypesJSON,
		&artifact.AccessMode,
		&artifact.FromDate,
		&artifact.ToDate,
		&artifact.DataEraseAt,
		&frequencyJSON,
		&artifact.GrantedAt,
		&artifact.RevokedAt,
		&artifact.DeniedAt,
		&artifact.ExpiryAt,
		&abdmResp,
		&artifact.CreatedAt,
		&artifact.UpdatedAt,
		&artifact.CreatedBy,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get consent artifact: %w", err)
	}

	// Unmarshal JSON fields
	if purposeJSON != nil {
		json.Unmarshal(purposeJSON, &artifact.Purpose)
	}
	if hiTypesJSON != nil {
		json.Unmarshal(hiTypesJSON, &artifact.HiTypes)
	}
	if frequencyJSON != nil {
		json.Unmarshal(frequencyJSON, &artifact.Frequency)
	}
	if abdmResp != nil {
		raw := json.RawMessage(abdmResp)
		artifact.ABDMResponse = &raw
	}

	return &artifact, nil
}

func (r *Repository) ResolveTenantByConsentID(ctx context.Context, consentID string) (uuid.UUID, error) {
	query := `
		SELECT tenant_id
		FROM abdm_consent_artifacts
		WHERE consent_id = $1
		ORDER BY created_at DESC
		LIMIT 1
	`

	var tenantID uuid.UUID
	if err := r.db.QueryRow(ctx, query, consentID).Scan(&tenantID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return uuid.Nil, nil
		}
		return uuid.Nil, fmt.Errorf("failed to resolve tenant by consent ID: %w", err)
	}

	return tenantID, nil
}

// ListPatientConsents lists consents for a patient.
func (r *Repository) ListPatientConsents(ctx context.Context, criteria *ConsentSearchCriteria) ([]ConsentArtifact, error) {
	query := `
		SELECT id, tenant_id, patient_id, abha_address, consent_id, request_id, status,
			purpose, hi_types, access_mode, from_date, to_date, data_erase_at,
			frequency, granted_at, revoked_at, denied_at, expiry_at,
			abdm_response, created_at, updated_at, created_by
		FROM abdm_consent_artifacts
		WHERE tenant_id = $1 AND patient_id = $2
	`
	args := []any{criteria.TenantID, criteria.PatientID}

	if criteria.Status != "" {
		query += " AND status = $3"
		args = append(args, criteria.Status)
	}

	if criteria.FromDate != "" {
		query += fmt.Sprintf(" AND created_at >= $%d", len(args)+1)
		args = append(args, criteria.FromDate)
	}

	if criteria.ToDate != "" {
		query += fmt.Sprintf(" AND created_at <= $%d", len(args)+1)
		args = append(args, criteria.ToDate)
	}

	query += " ORDER BY created_at DESC"

	if criteria.Limit > 0 {
		query += fmt.Sprintf(" LIMIT $%d", len(args)+1)
		args = append(args, criteria.Limit)
	}

	if criteria.Offset > 0 {
		query += fmt.Sprintf(" OFFSET $%d", len(args)+1)
		args = append(args, criteria.Offset)
	}

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list consents: %w", err)
	}
	defer rows.Close()

	var consents []ConsentArtifact
	for rows.Next() {
		var artifact ConsentArtifact
		var purposeJSON, hiTypesJSON, frequencyJSON, abdmResp []byte

		err := rows.Scan(
			&artifact.ID,
			&artifact.TenantID,
			&artifact.PatientID,
			&artifact.ABHAAddress,
			&artifact.ConsentID,
			&artifact.RequestID,
			&artifact.Status,
			&purposeJSON,
			&hiTypesJSON,
			&artifact.AccessMode,
			&artifact.FromDate,
			&artifact.ToDate,
			&artifact.DataEraseAt,
			&frequencyJSON,
			&artifact.GrantedAt,
			&artifact.RevokedAt,
			&artifact.DeniedAt,
			&artifact.ExpiryAt,
			&abdmResp,
			&artifact.CreatedAt,
			&artifact.UpdatedAt,
			&artifact.CreatedBy,
		)
		if err != nil {
			return nil, err
		}

		// Unmarshal JSON fields
		if purposeJSON != nil {
			json.Unmarshal(purposeJSON, &artifact.Purpose)
		}
		if hiTypesJSON != nil {
			json.Unmarshal(hiTypesJSON, &artifact.HiTypes)
		}
		if frequencyJSON != nil {
			json.Unmarshal(frequencyJSON, &artifact.Frequency)
		}
		if abdmResp != nil {
			raw := json.RawMessage(abdmResp)
			artifact.ABDMResponse = &raw
		}

		consents = append(consents, artifact)
	}

	return consents, nil
}

// UpdateConsentStatus updates the status of a consent artifact.
func (r *Repository) UpdateConsentStatus(ctx context.Context, tenantID, id uuid.UUID, status ConsentStatus, abdmResponse *json.RawMessage) error {
	var grantedAt, revokedAt, deniedAt *time.Time
	now := time.Now()

	switch status {
	case ConsentStatusGranted:
		grantedAt = &now
	case ConsentStatusRevoked:
		revokedAt = &now
	case ConsentStatusDenied:
		deniedAt = &now
	}

	query := `
		UPDATE abdm_consent_artifacts
		SET status = $1, granted_at = $2, revoked_at = $3, denied_at = $4,
			abdm_response = $5, updated_at = $6
		WHERE id = $7 AND tenant_id = $8
	`

	_, err := r.db.Exec(ctx, query, status, grantedAt, revokedAt, deniedAt, abdmResponse, now, id, tenantID)
	if err != nil {
		return fmt.Errorf("failed to update consent status: %w", err)
	}
	return nil
}

func (r *Repository) UpdateConsentGrant(ctx context.Context, tenantID, id uuid.UUID, consentID string, status ConsentStatus, abdmResponse *json.RawMessage) error {
	var grantedAt *time.Time
	now := time.Now()
	if status == ConsentStatusGranted {
		grantedAt = &now
	}

	query := `
		UPDATE abdm_consent_artifacts
		SET consent_id = $1, status = $2, granted_at = $3, abdm_response = $4, updated_at = $5
		WHERE id = $6 AND tenant_id = $7
	`

	_, err := r.db.Exec(ctx, query, consentID, status, grantedAt, abdmResponse, now, id, tenantID)
	if err != nil {
		return fmt.Errorf("failed to update consent grant: %w", err)
	}
	return nil
}

// Callback Log Operations

// IsCallbackProcessed checks if a callback has already been processed.
func (r *Repository) IsCallbackProcessed(ctx context.Context, tenantID uuid.UUID, callbackID string) (bool, error) {
	query := `
		SELECT EXISTS(
			SELECT 1 FROM abdm_callback_logs
			WHERE tenant_id = $1 AND callback_id = $2
		)
	`

	var exists bool
	err := r.db.QueryRow(ctx, query, tenantID, callbackID).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("failed to check callback log: %w", err)
	}
	return exists, nil
}

// LogCallback logs a processed callback for idempotency.
func (r *Repository) LogCallback(ctx context.Context, log *CallbackLog) error {
	query := `
		INSERT INTO abdm_callback_logs (
			id, tenant_id, callback_id, callback_type, payload,
			processed_at, signature, created_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		ON CONFLICT (tenant_id, callback_id) DO NOTHING
	`

	_, err := r.db.Exec(ctx, query,
		log.ID,
		log.TenantID,
		log.CallbackID,
		log.CallbackType,
		log.Payload,
		log.ProcessedAt,
		log.Signature,
		log.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("failed to log callback: %w", err)
	}
	return nil
}

// GetCallbackLog retrieves a callback log by callback ID.
func (r *Repository) GetCallbackLog(ctx context.Context, tenantID uuid.UUID, callbackID string) (*CallbackLog, error) {
	query := `
		SELECT id, tenant_id, callback_id, callback_type, payload,
			processed_at, signature, created_at
		FROM abdm_callback_logs
		WHERE tenant_id = $1 AND callback_id = $2
	`

	var log CallbackLog
	var payload []byte
	err := r.db.QueryRow(ctx, query, tenantID, callbackID).Scan(
		&log.ID,
		&log.TenantID,
		&log.CallbackID,
		&log.CallbackType,
		&payload,
		&log.ProcessedAt,
		&log.Signature,
		&log.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get callback log: %w", err)
	}

	log.Payload = json.RawMessage(payload)
	return &log, nil
}
