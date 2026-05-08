package mobile

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/go-playground/validator/v10"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
)

// UpdateTask updates a task's status and/or priority with RBAC and tenant validation.
//
//encore:api method=POST path=/mobile/tasks/:id/update auth
func (s *Service) UpdateTask(ctx context.Context, id string, req *UpdateTaskRequest) (*TaskResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermTaskUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if err := validate.Struct(req); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: ValidationErrors(err.(validator.ValidationErrors))}
	}

	taskID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid task ID"}
	}

	task, err := s.getTaskByID(ctx, tenantID, taskID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "task not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get task"}
	}

	if task.TenantID != tenantID {
		return nil, &errs.Error{Code: errs.NotFound, Message: "task not found"}
	}

	if !canModifyTask(userID, role, task) {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "insufficient permission to update this task"}
	}

	now := time.Now()
	var completedBy *uuid.UUID
	var claimedBy *uuid.UUID
	var claimedAt *time.Time

	if req.Status != nil {
		if *req.Status == TaskStatusCompleted {
			completedBy = &userID
		}
		if task.Status == TaskStatusPending && *req.Status == TaskStatusInProgress {
			claimedBy = &userID
			claimedAt = &now
		}
	}

	var result sqldb.ExecResult
	switch {
	case req.Status != nil && req.Priority != nil:
		completedAt := task.CompletedAt
		if *req.Status == TaskStatusCompleted {
			completedAt = &now
		}
		result, err = s.db.Exec(ctx,
			`UPDATE tasks SET status=$1, priority=$2, completed_at=$3, completed_by=$4, claimed_by=$5, claimed_at=$6, lock_version=lock_version+1, updated_at=$7 WHERE id=$8 AND tenant_id=$9 AND lock_version=$10`,
			string(*req.Status), string(*req.Priority), completedAt, completedBy, claimedBy, claimedAt, now, taskID, tenantID, task.LockVersion)
		task.Status = *req.Status
		task.Priority = *req.Priority
		task.CompletedAt = completedAt
		task.CompletedBy = completedBy
		task.ClaimedBy = claimedBy
		task.ClaimedAt = claimedAt
	case req.Status != nil:
		completedAt := task.CompletedAt
		if *req.Status == TaskStatusCompleted {
			completedAt = &now
		}
		result, err = s.db.Exec(ctx,
			`UPDATE tasks SET status=$1, completed_at=$2, completed_by=$3, claimed_by=$4, claimed_at=$5, lock_version=lock_version+1, updated_at=$6 WHERE id=$7 AND tenant_id=$8 AND lock_version=$9`,
			string(*req.Status), completedAt, completedBy, claimedBy, claimedAt, now, taskID, tenantID, task.LockVersion)
		task.Status = *req.Status
		task.CompletedAt = completedAt
		task.CompletedBy = completedBy
		task.ClaimedBy = claimedBy
		task.ClaimedAt = claimedAt
	case req.Priority != nil:
		result, err = s.db.Exec(ctx,
			`UPDATE tasks SET priority=$1, lock_version=lock_version+1, updated_at=$2 WHERE id=$3 AND tenant_id=$4 AND lock_version=$5`,
			string(*req.Priority), now, taskID, tenantID, task.LockVersion)
		task.Priority = *req.Priority
	default:
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "at least one of status or priority is required"}
	}

	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update task"}
	}

	if result != nil && result.RowsAffected() == 0 {
		_, fetchErr := s.getTaskByID(ctx, tenantID, taskID)
		if fetchErr != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to fetch current task state"}
		}
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: "task was modified by another user",
		}
	}

	task.LockVersion++
	task.UpdatedAt = now
	s.auditLog(ctx, "TASK_UPDATED", "task", taskID, nil, task)
	return &TaskResponse{Data: task}, nil
}

// CompleteTask marks a task as completed with RBAC validation.
//
//encore:api method=POST path=/mobile/tasks/:id/complete auth
func (s *Service) CompleteTask(ctx context.Context, id string, req *CompleteTaskRequest) (*TaskResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermTaskComplete); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	taskID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid task ID"}
	}

	task, err := s.getTaskByID(ctx, tenantID, taskID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "task not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get task"}
	}

	if task.TenantID != tenantID {
		return nil, &errs.Error{Code: errs.NotFound, Message: "task not found"}
	}

	if !canModifyTask(userID, role, task) {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "insufficient permission to complete this task"}
	}

	now := time.Now()
	if req != nil && req.CompletedAt != nil {
		now = *req.CompletedAt
	}

	result, err := s.db.Exec(ctx,
		`UPDATE tasks SET status=$1, completed_at=$2, completed_by=$3, lock_version=lock_version+1, updated_at=$4 WHERE id=$5 AND tenant_id=$6 AND lock_version=$7`,
		TaskStatusCompleted, now, userID, now, taskID, tenantID, task.LockVersion)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to complete task"}
	}

	if result != nil && result.RowsAffected() == 0 {
		_, fetchErr := s.getTaskByID(ctx, tenantID, taskID)
		if fetchErr != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to fetch current task state"}
		}
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: "task was modified by another user",
		}
	}

	task.Status = TaskStatusCompleted
	task.CompletedAt = &now
	task.CompletedBy = &userID
	task.LockVersion++
	task.UpdatedAt = now

	s.auditLog(ctx, "TASK_COMPLETED", "task", taskID, nil, task)
	return &TaskResponse{Data: task}, nil
}

// RecordVital records a patient vital with RBAC and tenant validation.
//
//encore:api method=POST path=/mobile/patients/:id/vitals auth
func (s *Service) RecordVital(ctx context.Context, id string, req *RecordVitalRequest) (*VitalResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if err := validate.Struct(req); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: ValidationErrors(err.(validator.ValidationErrors))}
	}

	// Alias resolution: canonical fields win if both present
	if req.TemperatureC == nil && req.Temperature != nil {
		req.TemperatureC = req.Temperature
	}
	if req.PulseBpm == nil && req.Pulse != nil {
		req.PulseBpm = req.Pulse
	}
	if req.OxygenSaturationPct == nil && req.SpO2 != nil {
		req.OxygenSaturationPct = req.SpO2
	}
	if req.RespiratoryRateBpm == nil && req.RespiratoryRate != nil {
		req.RespiratoryRateBpm = req.RespiratoryRate
	}
	// Parse blood_pressure "120/80" → systolic/diastolic
	if req.SystolicBp == nil && req.DiastolicBp == nil && req.BloodPressure != "" {
		var sys, dia int
		if _, err := fmt.Sscanf(req.BloodPressure, "%d/%d", &sys, &dia); err == nil {
			if sys >= 0 && sys <= 300 && dia >= 0 && dia <= 300 {
				req.SystolicBp = &sys
				req.DiastolicBp = &dia
			} else {
				return nil, &errs.Error{Code: errs.InvalidArgument, Message: "blood_pressure values out of range"}
			}
		} else {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "blood_pressure must be in NNN/NNN format"}
		}
	}

	patientID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient ID"}
	}

	now := time.Now()
	vitalID := uuid.New()

	source := req.Source
	if source == "" {
		source = "manual"
	}

	var admissionID, bedID *uuid.UUID
	if req.AdmissionID != nil && *req.AdmissionID != "" {
		aid, err := uuid.Parse(*req.AdmissionID)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid admission_id"}
		}
		admissionID = &aid
	}
	if req.BedID != nil && *req.BedID != "" {
		bid, err := uuid.Parse(*req.BedID)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid bed_id"}
		}
		bedID = &bid
	}

	_, err = s.db.Exec(ctx,
		`INSERT INTO patient_vitals (id, tenant_id, patient_id, admission_id, bed_id, source, recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, oxygen_saturation_pct, respiratory_rate_bpm, cvp, etco2, fio2, peep, gcs_total, gcs_eye, gcs_verbal, gcs_motor, notes, created_by, updated_by, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)`,
		vitalID, tenantID, patientID, admissionID, bedID, source, now,
		req.TemperatureC, req.PulseBpm, req.SystolicBp, req.DiastolicBp, req.OxygenSaturationPct, req.RespiratoryRateBpm,
		req.CVP, req.EtCO2, req.FiO2, req.PEEP, req.GCSTotal, req.GCSEye, req.GCSVerbal, req.GCSMotor, req.Notes,
		userID, userID, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to record vital"}
	}

	vital := &Vital{
		ID:                  vitalID,
		PatientID:           patientID,
		RecordedAt:          now,
		TemperatureC:        req.TemperatureC,
		PulseBpm:            req.PulseBpm,
		SystolicBp:          req.SystolicBp,
		DiastolicBp:         req.DiastolicBp,
		OxygenSaturationPct: req.OxygenSaturationPct,
		RespiratoryRateBpm:  req.RespiratoryRateBpm,
		Notes:               req.Notes,
		CVP:                 req.CVP,
		EtCO2:               req.EtCO2,
		FiO2:                req.FiO2,
		PEEP:                req.PEEP,
		GCSTotal:            req.GCSTotal,
		GCSEye:              req.GCSEye,
		GCSVerbal:           req.GCSVerbal,
		GCSMotor:            req.GCSMotor,
		Source:              source,
		CreatedBy:           userID,
		CreatedAt:           now,
		UpdatedAt:           now,
	}
	if admissionID != nil {
		s := admissionID.String()
		vital.AdmissionID = &s
	}
	if bedID != nil {
		s := bedID.String()
		vital.BedID = &s
	}

	s.auditLog(ctx, "VITAL_RECORDED", "patient_vital", vitalID, nil, vital)
	return &VitalResponse{Data: vital}, nil
}

// AddClinicalNote adds a clinical note with RBAC and tenant validation.
//
//encore:api method=POST path=/mobile/clinical-notes auth
func (s *Service) AddClinicalNote(ctx context.Context, req *AddClinicalNoteRequest) (*ClinicalNoteResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if err := validate.Struct(req); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: ValidationErrors(err.(validator.ValidationErrors))}
	}

	now := time.Now()
	noteID := uuid.New()
	authorName := getUserDisplayName(ctx)

	_, err = s.db.Exec(ctx,
		`INSERT INTO patient_clinical_notes (id, tenant_id, patient_id, recorded_at, author_id, author_name, note_type, title, body, created_by, updated_by, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
		noteID, tenantID, req.PatientID, now, userID, authorName, req.NoteType, req.Title, req.Body, userID, userID, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to add clinical note"}
	}

	note := &ClinicalNote{
		ID:         noteID,
		PatientID:  req.PatientID,
		RecordedAt: now,
		AuthorID:   &userID,
		AuthorName: &authorName,
		NoteType:   req.NoteType,
		Title:      req.Title,
		Body:       req.Body,
		CreatedAt:  now,
		UpdatedAt:  now,
	}

	s.auditLog(ctx, "CLINICAL_NOTE_CREATED", "clinical_note", noteID, nil, note)
	return &ClinicalNoteResponse{Data: note}, nil
}

// UpdateClinicalNote updates a clinical note with RBAC, tenant validation, author check, and 24h edit window.
//
//encore:api method=PATCH path=/mobile/clinical-notes/:id auth
func (s *Service) UpdateClinicalNote(ctx context.Context, id string, req *UpdateClinicalNoteRequest) (*ClinicalNoteResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if err := validate.Struct(req); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: ValidationErrors(err.(validator.ValidationErrors))}
	}

	noteID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid note ID"}
	}

	existing, err := s.getClinicalNoteByID(ctx, tenantID, noteID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "clinical note not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get clinical note"}
	}

	if existing.AuthorID == nil || *existing.AuthorID != userID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "only author can edit"}
	}

	if time.Since(existing.CreatedAt) >= 24*time.Hour {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "notes can only be edited within 24 hours"}
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		`UPDATE patient_clinical_notes SET title=$1, body=$2, updated_by=$3, updated_at=$4 WHERE id=$5 AND tenant_id=$6`,
		req.Title, req.Body, userID, now, noteID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update clinical note"}
	}

	updated := &ClinicalNote{
		ID:         existing.ID,
		PatientID:  existing.PatientID,
		RecordedAt: existing.RecordedAt,
		AuthorID:   existing.AuthorID,
		AuthorName: existing.AuthorName,
		NoteType:   existing.NoteType,
		Title:      req.Title,
		Body:       req.Body,
		CreatedAt:  existing.CreatedAt,
		UpdatedAt:  now,
	}

	s.auditLog(ctx, "CLINICAL_NOTE_UPDATED", "clinical_note", noteID, existing, updated)
	return &ClinicalNoteResponse{Data: updated}, nil
}

// ListDiagnoses lists active diagnoses for a patient with RBAC and tenant validation.
//
//encore:api method=GET path=/mobile/patients/:id/diagnoses auth
func (s *Service) ListDiagnoses(ctx context.Context, id string) (*ListDiagnosesResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	patientID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient ID"}
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, patient_id, recorded_at, code, system, label, status, notes, created_at, updated_at
		 FROM patient_diagnoses
		 WHERE tenant_id = $1 AND patient_id = $2 AND status = 'active'
		 ORDER BY recorded_at DESC`,
		tenantID, patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list diagnoses"}
	}
	defer rows.Close()

	var diagnoses []Diagnosis
	for rows.Next() {
		var d Diagnosis
		if err := rows.Scan(&d.ID, &d.PatientID, &d.RecordedAt, &d.Code, &d.System, &d.Label, &d.Status, &d.Notes, &d.CreatedAt, &d.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan diagnosis"}
		}
		diagnoses = append(diagnoses, d)
	}

	return &ListDiagnosesResponse{Data: diagnoses}, nil
}

// ListMedications lists medications for a patient with RBAC and tenant validation.
//
//encore:api method=GET path=/mobile/patients/:id/medications auth
func (s *Service) ListMedications(ctx context.Context, id string) (*ListMedicationsResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermPrescriptionView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	patientID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient ID"}
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, patient_id, prescribed_at, name, generic_name, dosage, frequency, route, duration_days, status, instructions, prescribed_by, prescriber_name, created_at, updated_at
		 FROM patient_medications
		 WHERE tenant_id = $1 AND patient_id = $2
		 ORDER BY prescribed_at DESC`,
		tenantID, patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medications"}
	}
	defer rows.Close()

	var medications []Medication
	for rows.Next() {
		var m Medication
		if err := rows.Scan(&m.ID, &m.PatientID, &m.PrescribedAt, &m.Name, &m.GenericName, &m.Dosage, &m.Frequency, &m.Route, &m.DurationDays, &m.Status, &m.Instructions, &m.PrescribedBy, &m.PrescriberName, &m.CreatedAt, &m.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medication"}
		}
		medications = append(medications, m)
	}

	return &ListMedicationsResponse{Data: medications}, nil
}

// AdministerMedication marks a medication as administered with RBAC and tenant validation.
//
//encore:api method=PATCH path=/mobile/medications/:id/administer auth
func (s *Service) AdministerMedication(ctx context.Context, id string, req *AdministerMedicationRequest) (*MedicationResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermPrescriptionFill); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	medicationID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid medication ID"}
	}

	existing, err := s.getMedicationByID(ctx, tenantID, medicationID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "medication not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get medication"}
	}

	now := time.Now()
	result, err := s.db.Exec(ctx,
		`UPDATE patient_medications SET status=$1, updated_by=$2, updated_at=$3 WHERE id=$4 AND tenant_id=$5 AND patient_id=$6`,
		"administered", userID, now, medicationID, tenantID, existing.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to administer medication"}
	}

	if result != nil && result.RowsAffected() == 0 {
		return nil, &errs.Error{Code: errs.NotFound, Message: "medication not found"}
	}

	updated, err := s.getMedicationByID(ctx, tenantID, medicationID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to fetch updated medication"}
	}

	s.auditLog(ctx, "MEDICATION_ADMINISTERED", "patient_medication", medicationID, existing, updated)
	return &MedicationResponse{Data: updated}, nil
}

func (s *Service) getTaskByID(ctx context.Context, tenantID, taskID uuid.UUID) (*Task, error) {
	query := `
		SELECT id, tenant_id, assigned_to, created_by, title, description, priority, status, due_at, completed_at, completed_by, claimed_by, claimed_at, lock_version, created_at, updated_at
		FROM tasks
		WHERE id = $1 AND tenant_id = $2
	`
	var task Task
	err := s.db.QueryRow(ctx, query, taskID, tenantID).Scan(
		&task.ID, &task.TenantID, &task.AssignedTo, &task.CreatedBy, &task.Title, &task.Description,
		&task.Priority, &task.Status, &task.DueAt, &task.CompletedAt, &task.CompletedBy, &task.ClaimedBy, &task.ClaimedAt, &task.LockVersion, &task.CreatedAt, &task.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &task, nil
}

func (s *Service) getClinicalNoteByID(ctx context.Context, tenantID, noteID uuid.UUID) (*ClinicalNote, error) {
	query := `
		SELECT id, patient_id, recorded_at, author_id, author_name, note_type, title, body, created_at, updated_at
		FROM patient_clinical_notes
		WHERE id = $1 AND tenant_id = $2
	`
	var note ClinicalNote
	err := s.db.QueryRow(ctx, query, noteID, tenantID).Scan(
		&note.ID, &note.PatientID, &note.RecordedAt, &note.AuthorID, &note.AuthorName, &note.NoteType, &note.Title, &note.Body, &note.CreatedAt, &note.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &note, nil
}

func (s *Service) getMedicationByID(ctx context.Context, tenantID, medicationID uuid.UUID) (*Medication, error) {
	query := `
		SELECT id, patient_id, prescribed_at, name, generic_name, dosage, frequency, route, duration_days, status, instructions, prescribed_by, prescriber_name, created_at, updated_at
		FROM patient_medications
		WHERE id = $1 AND tenant_id = $2
	`
	var med Medication
	err := s.db.QueryRow(ctx, query, medicationID, tenantID).Scan(
		&med.ID, &med.PatientID, &med.PrescribedAt, &med.Name, &med.GenericName, &med.Dosage, &med.Frequency, &med.Route, &med.DurationDays, &med.Status, &med.Instructions, &med.PrescribedBy, &med.PrescriberName, &med.CreatedAt, &med.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &med, nil
}

func canModifyTask(userID uuid.UUID, role rbac.Role, task *Task) bool {
	if role == rbac.RoleSuperAdmin {
		return true
	}
	if role.IsAdmin() {
		return true
	}
	if task.AssignedTo == userID {
		return true
	}
	if task.CreatedBy == userID {
		return true
	}
	return false
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.UserID != "" {
		uid, _ := uuid.Parse(uc.UserID)
		return uid
	}
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func getRole(ctx context.Context) rbac.Role {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.Role != "" {
		return rbac.ParseRole(uc.Role)
	}
	if claims := bauth.GetClaims(ctx); claims != nil && claims.Role != "" {
		return rbac.ParseRole(claims.Role)
	}
	return rbac.RoleUnknown
}

func getUserDisplayName(ctx context.Context) string {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.Email != "" {
		return uc.Email
	}
	if claims := bauth.GetClaims(ctx); claims != nil && claims.Email != "" {
		return claims.Email
	}
	return ""
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal any) {
	if s.logger == nil {
		return
	}
	_ = s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
}
