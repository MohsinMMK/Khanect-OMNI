// Package patients provides the patient service implementation.
package patients

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	"backend/idempotency"
	"backend/tenant"
)

// Service provides patient operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbPatients = sqldb.NewDatabase("patients", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the patients service with its database.
func initService() (*Service, error) {
	return &Service{
		db:     dbPatients,
		logger: auditlog.NewLogger(dbPatients),
	}, nil
}

// CreatePatientRequest represents a create request.
type CreatePatientRequest struct {
	ABHANumber       *string           `json:"abha_number,omitempty"`
	FirstName        string            `json:"first_name"`
	LastName         string            `json:"last_name"`
	DateOfBirth      *time.Time        `json:"date_of_birth,omitempty"`
	Gender           string            `json:"gender"`
	Phone            string            `json:"phone"`
	Email            *string           `json:"email,omitempty"`
	Address          *Address          `json:"address,omitempty"`
	EmergencyContact *EmergencyContact `json:"emergency_contact,omitempty"`
	BloodGroup       *string           `json:"blood_group,omitempty"`
	Allergies        []string          `json:"allergies,omitempty"`
}

// UpdatePatientRequest represents an update request.
type UpdatePatientRequest struct {
	FirstName        string            `json:"first_name"`
	LastName         string            `json:"last_name"`
	DateOfBirth      *time.Time        `json:"date_of_birth,omitempty"`
	Gender           string            `json:"gender"`
	Phone            string            `json:"phone"`
	Email            *string           `json:"email,omitempty"`
	Address          *Address          `json:"address,omitempty"`
	EmergencyContact *EmergencyContact `json:"emergency_contact,omitempty"`
	BloodGroup       *string           `json:"blood_group,omitempty"`
	Allergies        []string          `json:"allergies,omitempty"`
}

// CreatePatient creates a new patient with idempotency.
//
//encore:api method=POST path=/patients
func (s *Service) CreatePatient(ctx context.Context, req *CreatePatientRequest) (*Patient, error) {
	// Get tenant context
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Check idempotency key (if provided in header)
	idempotencyKey := getIdempotencyKey(ctx)
	if idempotencyKey != "" {
		// Validate key format
		if err := idempotency.ValidateKey(idempotencyKey); err != nil {
			return nil, err
		}

		// Check for existing patient with this key
		existing, err := s.findByIdempotencyKey(ctx, tenantID, idempotencyKey)
		if err == nil && existing != nil {
			return existing, nil // Return existing patient
		}
	}

	// Create patient
	patient := &Patient{
		ID:          uuid.New(),
		TenantID:    tenantID,
		ABHANumber:  req.ABHANumber,
		FirstName:   req.FirstName,
		LastName:    req.LastName,
		DateOfBirth: req.DateOfBirth,
		Gender:      req.Gender,
		Phone:       req.Phone,
		Email:       req.Email,
		BloodGroup:  req.BloodGroup,
		Allergies:   req.Allergies,
		IsActive:    true,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
		CreatedBy:   getUserID(ctx),
		UpdatedBy:   getUserID(ctx),
	}

	// Marshal complex fields
	if req.Address != nil {
		addrJSON, _ := json.Marshal(req.Address)
		_ = addrJSON // Use in SQL
	}
	if req.EmergencyContact != nil {
		contactJSON, _ := json.Marshal(req.EmergencyContact)
		_ = contactJSON // Use in SQL
	}
	if req.Allergies != nil {
		allergiesJSON, _ := json.Marshal(req.Allergies)
		_ = allergiesJSON // Use in SQL
	}

	// Validate
	if err := patient.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	// Insert into database
	query := `
		INSERT INTO patients (
			id, tenant_id, abha_number, first_name, last_name, date_of_birth,
			gender, phone, email, address, emergency_contact, blood_group,
			allergies, medical_history, is_active, created_at, updated_at,
			created_by, updated_by, idempotency_key
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
		)
	`

	_, err = s.db.Exec(ctx, query,
		patient.ID, patient.TenantID, patient.ABHANumber, patient.FirstName,
		patient.LastName, patient.DateOfBirth, patient.Gender, patient.Phone,
		patient.Email, req.Address, req.EmergencyContact, patient.BloodGroup,
		req.Allergies, nil, patient.IsActive, patient.CreatedAt,
		patient.UpdatedAt, patient.CreatedBy, patient.UpdatedBy, idempotencyKey,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create patient: %w", err)
	}

	// Audit log
	s.auditLog(ctx, "PATIENT_CREATED", "patient", patient.ID, nil, patient)

	return patient, nil
}

// GetPatient retrieves a patient by ID.
//
//encore:api method=GET path=/patients/:id
func (s *Service) GetPatient(ctx context.Context, id string) (*Patient, error) {
	patientID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patient, err := s.getPatientByID(ctx, tenantID, patientID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "patient not found"}
		}
		return nil, err
	}

	return patient, nil
}

// UpdatePatient updates a patient.
//
//encore:api method=PUT path=/patients/:id
func (s *Service) UpdatePatient(ctx context.Context, id string, req *UpdatePatientRequest) (*Patient, error) {
	patientID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Get existing patient
	oldPatient, err := s.getPatientByID(ctx, tenantID, patientID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "patient not found"}
		}
		return nil, err
	}

	// Update fields
	newPatient := *oldPatient
	newPatient.FirstName = req.FirstName
	newPatient.LastName = req.LastName
	newPatient.DateOfBirth = req.DateOfBirth
	newPatient.Gender = req.Gender
	newPatient.Phone = req.Phone
	newPatient.Email = req.Email
	newPatient.BloodGroup = req.BloodGroup
	newPatient.Allergies = req.Allergies
	newPatient.UpdatedAt = time.Now()
	newPatient.UpdatedBy = getUserID(ctx)

	// Validate
	if err := newPatient.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	// Update in database
	query := `
		UPDATE patients SET
			first_name = $1, last_name = $2, date_of_birth = $3, gender = $4,
			phone = $5, email = $6, address = $7, emergency_contact = $8,
			blood_group = $9, allergies = $10, updated_at = $11, updated_by = $12
		WHERE id = $13 AND tenant_id = $14
	`

	_, err = s.db.Exec(ctx, query,
		newPatient.FirstName, newPatient.LastName, newPatient.DateOfBirth,
		newPatient.Gender, newPatient.Phone, newPatient.Email,
		req.Address, req.EmergencyContact, newPatient.BloodGroup,
		req.Allergies, newPatient.UpdatedAt, newPatient.UpdatedBy,
		patientID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update patient: %w", err)
	}

	// Audit log for sensitive changes
	if IsSensitiveChange(oldPatient, &newPatient) {
		s.auditLog(ctx, "PATIENT_UPDATED_SENSITIVE", "patient", patientID, oldPatient, &newPatient)
	} else {
		s.auditLog(ctx, "PATIENT_UPDATED", "patient", patientID, oldPatient, &newPatient)
	}

	return &newPatient, nil
}

// ListPatients lists patients with search and pagination.
//
//encore:api method=GET path=/patients
func (s *Service) ListPatients(ctx context.Context, criteria *PatientSearchCriteria) (*PatientListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &PatientSearchCriteria{Limit: 20, Offset: 0}
	}
	if criteria.Limit <= 0 || criteria.Limit > 100 {
		criteria.Limit = 20
	}

	query := `
		SELECT id, tenant_id, abha_number, first_name, last_name, date_of_birth,
			gender, phone, email, address, emergency_contact, blood_group,
			allergies, is_active, created_at, updated_at
		FROM patients
		WHERE tenant_id = $1 AND is_active = true
	`
	args := []interface{}{tenantID}
	argCount := 1

	if criteria.Query != "" {
		argCount++
		query += fmt.Sprintf(` AND (
			first_name ILIKE $%d OR 
			last_name ILIKE $%d OR 
			phone ILIKE $%d
		)`, argCount, argCount, argCount)
		args = append(args, "%"+criteria.Query+"%")
	}

	if criteria.Phone != "" {
		argCount++
		query += fmt.Sprintf(" AND phone = $%d", argCount)
		args = append(args, criteria.Phone)
	}

	if criteria.ABHANumber != "" {
		argCount++
		query += fmt.Sprintf(" AND abha_number = $%d", argCount)
		args = append(args, criteria.ABHANumber)
	}

	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argCount+1, argCount+2)
	args = append(args, criteria.Limit, criteria.Offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list patients: %w", err)
	}
	defer rows.Close()

	var patients []Patient
	for rows.Next() {
		var p Patient
		err := rows.Scan(
			&p.ID, &p.TenantID, &p.ABHANumber, &p.FirstName, &p.LastName,
			&p.DateOfBirth, &p.Gender, &p.Phone, &p.Email,
			&p.Address, &p.EmergencyContact, &p.BloodGroup,
			&p.Allergies, &p.IsActive, &p.CreatedAt, &p.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		patients = append(patients, p)
	}

	// Get total count
	var total int
	countQuery := "SELECT COUNT(*) FROM patients WHERE tenant_id = $1 AND is_active = true"
	err = s.db.QueryRow(ctx, countQuery, tenantID).Scan(&total)
	if err != nil {
		return nil, err
	}

	return &PatientListResponse{
		Patients: patients,
		Total:    total,
		Limit:    criteria.Limit,
		Offset:   criteria.Offset,
	}, nil
}

// Helper functions

func (s *Service) getPatientByID(ctx context.Context, tenantID, patientID uuid.UUID) (*Patient, error) {
	query := `
		SELECT id, tenant_id, abha_number, first_name, last_name, date_of_birth,
			gender, phone, email, address, emergency_contact, blood_group,
			allergies, medical_history, is_active, created_at, updated_at,
			created_by, updated_by
		FROM patients
		WHERE id = $1 AND tenant_id = $2 AND is_active = true
	`

	var p Patient
	err := s.db.QueryRow(ctx, query, patientID, tenantID).Scan(
		&p.ID, &p.TenantID, &p.ABHANumber, &p.FirstName, &p.LastName,
		&p.DateOfBirth, &p.Gender, &p.Phone, &p.Email,
		&p.Address, &p.EmergencyContact, &p.BloodGroup,
		&p.Allergies, &p.MedicalHistory, &p.IsActive,
		&p.CreatedAt, &p.UpdatedAt, &p.CreatedBy, &p.UpdatedBy,
	)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (s *Service) findByIdempotencyKey(ctx context.Context, tenantID uuid.UUID, key string) (*Patient, error) {
	query := `
		SELECT id, tenant_id, abha_number, first_name, last_name, date_of_birth,
			gender, phone, email, address, emergency_contact, blood_group,
			allergies, is_active, created_at, updated_at
		FROM patients
		WHERE tenant_id = $1 AND idempotency_key = $2
	`

	var p Patient
	err := s.db.QueryRow(ctx, query, tenantID, key).Scan(
		&p.ID, &p.TenantID, &p.ABHANumber, &p.FirstName, &p.LastName,
		&p.DateOfBirth, &p.Gender, &p.Phone, &p.Email,
		&p.Address, &p.EmergencyContact, &p.BloodGroup,
		&p.Allergies, &p.IsActive, &p.CreatedAt, &p.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal interface{}) {
	if s.logger == nil {
		return
	}

	// Determine the type of audit log based on old/new values
	if oldVal == nil && newVal != nil {
		// Create operation
		s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
	} else if oldVal != nil && newVal == nil {
		// Delete operation
		s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
	} else {
		// Update operation
		s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
	}
}

func (s *Service) auditLogRead(ctx context.Context, action string, resourceType string, entityID uuid.UUID) {
	if s.logger == nil {
		return
	}
	s.logger.LogRead(ctx, action, resourceType, entityID)
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func getIdempotencyKey(ctx context.Context) string {
	// First try to get from context (set by middleware)
	if key, ok := idempotency.KeyFrom(ctx); ok {
		return key
	}
	return ""
}
