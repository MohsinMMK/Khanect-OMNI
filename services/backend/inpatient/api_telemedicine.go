package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Tele Consultations ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-consultations auth
func (s *Service) ListTeleConsultations(ctx context.Context) (*TeleConsultationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, doctor_id, appointment_id, consultation_type, status, scheduled_at, started_at, ended_at, duration_minutes, notes, recording_url, created_at, updated_at FROM tele_consultations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele consultations"}
	}
	defer rows.Close()
	var items []TeleConsultation
	for rows.Next() {
		var i TeleConsultation
		var appointmentID sql.Null[uuid.UUID]
		var startedAt, endedAt sql.Null[time.Time]
		var durationMinutes sql.Null[int]
		var notes, recordingURL sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.DoctorID, &appointmentID, &i.ConsultationType, &i.Status, &i.ScheduledAt, &startedAt, &endedAt, &durationMinutes, &notes, &recordingURL, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele consultation"}
		}
		if appointmentID.Valid {
			i.AppointmentID = &appointmentID.V
		}
		if startedAt.Valid {
			i.StartedAt = &startedAt.V
		}
		if endedAt.Valid {
			i.EndedAt = &endedAt.V
		}
		if durationMinutes.Valid {
			i.DurationMinutes = &durationMinutes.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if recordingURL.Valid {
			i.RecordingURL = &recordingURL.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele consultations"}
	}
	return &TeleConsultationListResponse{Data: items}, nil
}

// ── 02 Tele Prescriptions ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-prescriptions auth
func (s *Service) ListTelePrescriptions(ctx context.Context) (*TelePrescriptionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, consultation_id, patient_id, doctor_id, medications, diagnosis, instructions, status, created_at, updated_at FROM tele_prescriptions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele prescriptions"}
	}
	defer rows.Close()
	var items []TelePrescription
	for rows.Next() {
		var i TelePrescription
		var diagnosis, instructions sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ConsultationID, &i.PatientID, &i.DoctorID, &i.Medications, &diagnosis, &instructions, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele prescription"}
		}
		if diagnosis.Valid {
			i.Diagnosis = &diagnosis.V
		}
		if instructions.Valid {
			i.Instructions = &instructions.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele prescriptions"}
	}
	return &TelePrescriptionListResponse{Data: items}, nil
}

// ── 03 Tele Monitoring ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-monitoring auth
func (s *Service) ListTeleMonitoring(ctx context.Context) (*TeleMonitoringListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, device_id, metric_type, metric_value, unit, recorded_at, alert_threshold_min, alert_threshold_max, is_alert, created_at FROM tele_monitoring WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele monitoring"}
	}
	defer rows.Close()
	var items []TeleMonitoring
	for rows.Next() {
		var i TeleMonitoring
		var deviceID sql.Null[string]
		var alertThresholdMin, alertThresholdMax sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &deviceID, &i.MetricType, &i.MetricValue, &i.Unit, &i.RecordedAt, &alertThresholdMin, &alertThresholdMax, &i.IsAlert, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele monitoring"}
		}
		if deviceID.Valid {
			i.DeviceID = &deviceID.V
		}
		if alertThresholdMin.Valid {
			i.AlertThresholdMin = &alertThresholdMin.V
		}
		if alertThresholdMax.Valid {
			i.AlertThresholdMax = &alertThresholdMax.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele monitoring"}
	}
	return &TeleMonitoringListResponse{Data: items}, nil
}

// ── 04 Tele SOAP Notes ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-soap-notes auth
func (s *Service) ListTeleSOAPNotes(ctx context.Context) (*TeleSOAPNoteListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, consultation_id, patient_id, doctor_id, subjective, objective, assessment, plan, created_at, updated_at FROM tele_soap_notes WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele SOAP notes"}
	}
	defer rows.Close()
	var items []TeleSOAPNote
	for rows.Next() {
		var i TeleSOAPNote
		var subjective, objective, assessment, plan sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ConsultationID, &i.PatientID, &i.DoctorID, &subjective, &objective, &assessment, &plan, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele SOAP note"}
		}
		if subjective.Valid {
			i.Subjective = &subjective.V
		}
		if objective.Valid {
			i.Objective = &objective.V
		}
		if assessment.Valid {
			i.Assessment = &assessment.V
		}
		if plan.Valid {
			i.Plan = &plan.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele SOAP notes"}
	}
	return &TeleSOAPNoteListResponse{Data: items}, nil
}

// ── 05 Virtual Wards ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-virtual-wards auth
func (s *Service) ListVirtualWards(ctx context.Context) (*VirtualWardListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, ward_name, admission_date, discharge_date, care_team, monitoring_plan, status, created_at, updated_at FROM virtual_wards WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list virtual wards"}
	}
	defer rows.Close()
	var items []VirtualWard
	for rows.Next() {
		var i VirtualWard
		var dischargeDate sql.Null[time.Time]
		var monitoringPlan sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.WardName, &i.AdmissionDate, &dischargeDate, &i.CareTeam, &monitoringPlan, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan virtual ward"}
		}
		if dischargeDate.Valid {
			i.DischargeDate = &dischargeDate.V
		}
		if monitoringPlan.Valid {
			i.MonitoringPlan = &monitoringPlan.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate virtual wards"}
	}
	return &VirtualWardListResponse{Data: items}, nil
}

// ── 06 Tele ICU Sessions ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-icu-sessions auth
func (s *Service) ListTeleICUSessions(ctx context.Context) (*TeleICUSessionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, bed_id, specialist_id, session_type, status, started_at, ended_at, vitals_snapshot, notes, created_at, updated_at FROM tele_icu_sessions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele ICU sessions"}
	}
	defer rows.Close()
	var items []TeleICUSession
	for rows.Next() {
		var i TeleICUSession
		var bedID sql.Null[uuid.UUID]
		var endedAt sql.Null[time.Time]
		var notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &bedID, &i.SpecialistID, &i.SessionType, &i.Status, &i.StartedAt, &endedAt, &i.VitalsSnapshot, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele ICU session"}
		}
		if bedID.Valid {
			i.BedID = &bedID.V
		}
		if endedAt.Valid {
			i.EndedAt = &endedAt.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele ICU sessions"}
	}
	return &TeleICUSessionListResponse{Data: items}, nil
}

// ── 07 Caregiver Connect ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-caregivers auth
func (s *Service) ListCaregiverConnects(ctx context.Context) (*CaregiverConnectListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, caregiver_name, caregiver_phone, caregiver_email, relationship, access_level, is_active, created_at, updated_at FROM caregiver_connect WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list caregiver connects"}
	}
	defer rows.Close()
	var items []CaregiverConnect
	for rows.Next() {
		var i CaregiverConnect
		var caregiverPhone, caregiverEmail, relationship sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.CaregiverName, &caregiverPhone, &caregiverEmail, &relationship, &i.AccessLevel, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan caregiver connect"}
		}
		if caregiverPhone.Valid {
			i.CaregiverPhone = &caregiverPhone.V
		}
		if caregiverEmail.Valid {
			i.CaregiverEmail = &caregiverEmail.V
		}
		if relationship.Valid {
			i.Relationship = &relationship.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate caregiver connects"}
	}
	return &CaregiverConnectListResponse{Data: items}, nil
}

// ── 08 Remote Vitals ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-vitals auth
func (s *Service) ListRemoteVitals(ctx context.Context) (*RemoteVitalsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, vital_type, vital_value, unit, recorded_at, device_id, is_synced, created_at FROM remote_vitals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list remote vitals"}
	}
	defer rows.Close()
	var items []RemoteVitals
	for rows.Next() {
		var i RemoteVitals
		var deviceID sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VitalType, &i.VitalValue, &i.Unit, &i.RecordedAt, &deviceID, &i.IsSynced, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan remote vital"}
		}
		if deviceID.Valid {
			i.DeviceID = &deviceID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate remote vitals"}
	}
	return &RemoteVitalsListResponse{Data: items}, nil
}

// ── 09 Digital Referrals ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-referrals auth
func (s *Service) ListDigitalReferrals(ctx context.Context) (*DigitalReferralListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, from_doctor_id, to_doctor_id, to_facility_id, referral_type, reason, priority, status, created_at, updated_at FROM digital_referrals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list digital referrals"}
	}
	defer rows.Close()
	var items []DigitalReferral
	for rows.Next() {
		var i DigitalReferral
		var toDoctorID, toFacilityID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.FromDoctorID, &toDoctorID, &toFacilityID, &i.ReferralType, &i.Reason, &i.Priority, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan digital referral"}
		}
		if toDoctorID.Valid {
			i.ToDoctorID = &toDoctorID.V
		}
		if toFacilityID.Valid {
			i.ToFacilityID = &toFacilityID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate digital referrals"}
	}
	return &DigitalReferralListResponse{Data: items}, nil
}

// ── 10 Tele Schedules ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-schedules auth
func (s *Service) ListTeleSchedules(ctx context.Context) (*TeleScheduleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_available, created_at, updated_at FROM tele_schedules WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele schedules"}
	}
	defer rows.Close()
	var items []TeleSchedule
	for rows.Next() {
		var i TeleSchedule
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DoctorID, &i.DayOfWeek, &i.StartTime, &i.EndTime, &i.SlotDurationMinutes, &i.IsAvailable, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele schedule"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele schedules"}
	}
	return &TeleScheduleListResponse{Data: items}, nil
}

// ── 11 Tele Recordings ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-recordings auth
func (s *Service) ListTeleRecordings(ctx context.Context) (*TeleRecordingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, consultation_id, recording_url, duration_seconds, file_size_bytes, format, storage_provider, retention_until, created_at FROM tele_recordings WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele recordings"}
	}
	defer rows.Close()
	var items []TeleRecording
	for rows.Next() {
		var i TeleRecording
		var durationSeconds sql.Null[int]
		var fileSizeBytes sql.Null[int64]
		var storageProvider sql.Null[string]
		var retentionUntil sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ConsultationID, &i.RecordingURL, &durationSeconds, &fileSizeBytes, &i.Format, &storageProvider, &retentionUntil, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele recording"}
		}
		if durationSeconds.Valid {
			i.DurationSeconds = &durationSeconds.V
		}
		if fileSizeBytes.Valid {
			i.FileSizeBytes = &fileSizeBytes.V
		}
		if storageProvider.Valid {
			i.StorageProvider = &storageProvider.V
		}
		if retentionUntil.Valid {
			i.RetentionUntil = &retentionUntil.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele recordings"}
	}
	return &TeleRecordingListResponse{Data: items}, nil
}

// ── 12 Tele Billing ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/telemedicine-billing auth
func (s *Service) ListTeleBilling(ctx context.Context) (*TeleBillingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermTelemedicineView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, consultation_id, patient_id, billing_code, description, amount, tax_amount, total_amount, status, payment_method, created_at, updated_at FROM tele_billing WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tele billing"}
	}
	defer rows.Close()
	var items []TeleBilling
	for rows.Next() {
		var i TeleBilling
		var description, paymentMethod sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ConsultationID, &i.PatientID, &i.BillingCode, &description, &i.Amount, &i.TaxAmount, &i.TotalAmount, &i.Status, &paymentMethod, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tele billing"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if paymentMethod.Valid {
			i.PaymentMethod = &paymentMethod.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tele billing"}
	}
	return &TeleBillingListResponse{Data: items}, nil
}
