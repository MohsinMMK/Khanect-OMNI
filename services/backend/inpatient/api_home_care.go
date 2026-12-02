package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Home Care Bookings ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-bookings auth
func (s *Service) ListHomeCareBookings(ctx context.Context) (*HomeCareBookingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, booking_type, scheduled_date, status, address, notes, assigned_staff_id, created_at, updated_at FROM home_care_bookings WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home care bookings"}
	}
	defer rows.Close()
	var items []HomeCareBooking
	for rows.Next() {
		var i HomeCareBooking
		var notes sql.Null[string]
		var assignedStaffID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.BookingType, &i.ScheduledDate, &i.Status, &i.Address, &notes, &assignedStaffID, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home care booking"}
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if assignedStaffID.Valid {
			i.AssignedStaffID = &assignedStaffID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home care bookings"}
	}
	return &HomeCareBookingListResponse{Data: items}, nil
}

// ── 02 Home Nurse Visits ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-nurse-visits auth
func (s *Service) ListHomeNurseVisits(ctx context.Context) (*HomeNurseVisitListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, booking_id, patient_id, nurse_id, visit_date, status, vitals_recorded, procedures_done, notes, patient_signature, created_at, updated_at FROM home_nurse_visits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home nurse visits"}
	}
	defer rows.Close()
	var items []HomeNurseVisit
	for rows.Next() {
		var i HomeNurseVisit
		var bookingID sql.Null[uuid.UUID]
		var notes, patientSignature sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &bookingID, &i.PatientID, &i.NurseID, &i.VisitDate, &i.Status, &i.VitalsRecorded, &i.ProceduresDone, &notes, &patientSignature, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home nurse visit"}
		}
		if bookingID.Valid {
			i.BookingID = &bookingID.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if patientSignature.Valid {
			i.PatientSignature = &patientSignature.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home nurse visits"}
	}
	return &HomeNurseVisitListResponse{Data: items}, nil
}

// ── 03 Home Medicine Delivery ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-medicine-delivery auth
func (s *Service) ListHomeMedicineDelivery(ctx context.Context) (*HomeMedicineDeliveryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, prescription_id, delivery_date, status, items, delivery_address, delivery_notes, delivered_by, created_at, updated_at FROM home_medicine_delivery WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home medicine delivery"}
	}
	defer rows.Close()
	var items []HomeMedicineDelivery
	for rows.Next() {
		var i HomeMedicineDelivery
		var prescriptionID, deliveredBy sql.Null[uuid.UUID]
		var deliveryDate sql.Null[time.Time]
		var deliveryNotes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &prescriptionID, &deliveryDate, &i.Status, &i.Items, &i.DeliveryAddress, &deliveryNotes, &deliveredBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home medicine delivery"}
		}
		if prescriptionID.Valid {
			i.PrescriptionID = &prescriptionID.V
		}
		if deliveryDate.Valid {
			i.DeliveryDate = &deliveryDate.V
		}
		if deliveryNotes.Valid {
			i.DeliveryNotes = &deliveryNotes.V
		}
		if deliveredBy.Valid {
			i.DeliveredBy = &deliveredBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home medicine delivery"}
	}
	return &HomeMedicineDeliveryListResponse{Data: items}, nil
}

// ── 04 Home Device Rentals ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-device-rentals auth
func (s *Service) ListHomeDeviceRentals(ctx context.Context) (*HomeDeviceRentalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, device_name, device_type, rental_start_date, rental_end_date, status, daily_rent, deposit_amount, total_paid, notes, created_at, updated_at FROM home_device_rentals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home device rentals"}
	}
	defer rows.Close()
	var items []HomeDeviceRental
	for rows.Next() {
		var i HomeDeviceRental
		var rentalEndDate sql.Null[time.Time]
		var notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.DeviceName, &i.DeviceType, &i.RentalStartDate, &rentalEndDate, &i.Status, &i.DailyRent, &i.DepositAmount, &i.TotalPaid, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home device rental"}
		}
		if rentalEndDate.Valid {
			i.RentalEndDate = &rentalEndDate.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home device rentals"}
	}
	return &HomeDeviceRentalListResponse{Data: items}, nil
}

// ── 05 Home Recovery Tracking ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-recovery-tracking auth
func (s *Service) ListHomeRecoveryTracking(ctx context.Context) (*HomeRecoveryTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, tracking_date, recovery_score, mobility_status, pain_level, wound_healing_status, medication_compliance, follow_up_needed, notes, recorded_by, created_at, updated_at FROM home_recovery_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home recovery tracking"}
	}
	defer rows.Close()
	var items []HomeRecoveryTracking
	for rows.Next() {
		var i HomeRecoveryTracking
		var recoveryScore, painLevel sql.Null[int]
		var mobilityStatus, woundHealingStatus sql.Null[string]
		var medicationCompliance sql.Null[bool]
		var notes sql.Null[string]
		var recordedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TrackingDate, &recoveryScore, &mobilityStatus, &painLevel, &woundHealingStatus, &medicationCompliance, &i.FollowUpNeeded, &notes, &recordedBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home recovery tracking"}
		}
		if recoveryScore.Valid {
			i.RecoveryScore = &recoveryScore.V
		}
		if mobilityStatus.Valid {
			i.MobilityStatus = &mobilityStatus.V
		}
		if painLevel.Valid {
			i.PainLevel = &painLevel.V
		}
		if woundHealingStatus.Valid {
			i.WoundHealingStatus = &woundHealingStatus.V
		}
		if medicationCompliance.Valid {
			i.MedicationCompliance = &medicationCompliance.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if recordedBy.Valid {
			i.RecordedBy = &recordedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home recovery tracking"}
	}
	return &HomeRecoveryTrackingListResponse{Data: items}, nil
}

// ── 06 Home Readmission Alerts ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-readmission-alerts auth
func (s *Service) ListHomeReadmissionAlerts(ctx context.Context) (*HomeReadmissionAlertListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, alert_type, severity, status, description, triggered_at, resolved_at, resolved_by, action_taken, created_at, updated_at FROM home_readmission_alerts WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home readmission alerts"}
	}
	defer rows.Close()
	var items []HomeReadmissionAlert
	for rows.Next() {
		var i HomeReadmissionAlert
		var resolvedAt sql.Null[time.Time]
		var resolvedBy sql.Null[uuid.UUID]
		var actionTaken sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AlertType, &i.Severity, &i.Status, &i.Description, &i.TriggeredAt, &resolvedAt, &resolvedBy, &actionTaken, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home readmission alert"}
		}
		if resolvedAt.Valid {
			i.ResolvedAt = &resolvedAt.V
		}
		if resolvedBy.Valid {
			i.ResolvedBy = &resolvedBy.V
		}
		if actionTaken.Valid {
			i.ActionTaken = &actionTaken.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home readmission alerts"}
	}
	return &HomeReadmissionAlertListResponse{Data: items}, nil
}

// ── 07 Home Caregivers ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-caregivers auth
func (s *Service) ListHomeCaregivers(ctx context.Context) (*HomeCaregiverListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, name, phone, email, relationship, patient_id, is_primary, is_emergency_contact, address, notes, created_at, updated_at FROM home_caregivers WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home caregivers"}
	}
	defer rows.Close()
	var items []HomeCaregiver
	for rows.Next() {
		var i HomeCaregiver
		var email, address, notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Name, &i.Phone, &email, &i.Relationship, &i.PatientID, &i.IsPrimary, &i.IsEmergencyContact, &address, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home caregiver"}
		}
		if email.Valid {
			i.Email = &email.V
		}
		if address.Valid {
			i.Address = &address.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home caregivers"}
	}
	return &HomeCaregiverListResponse{Data: items}, nil
}

// ── 08 Home Care Plans ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-plans auth
func (s *Service) ListHomeCarePlans(ctx context.Context) (*HomeCarePlanListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, plan_name, plan_type, start_date, end_date, goals, interventions, schedule, status, created_by, created_at, updated_at FROM home_care_plans WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home care plans"}
	}
	defer rows.Close()
	var items []HomeCarePlan
	for rows.Next() {
		var i HomeCarePlan
		var endDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.PlanName, &i.PlanType, &i.StartDate, &endDate, &i.Goals, &i.Interventions, &i.Schedule, &i.Status, &i.CreatedBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home care plan"}
		}
		if endDate.Valid {
			i.EndDate = &endDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home care plans"}
	}
	return &HomeCarePlanListResponse{Data: items}, nil
}

// ── 09 Home Vitals ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-vitals auth
func (s *Service) ListHomeVitals(ctx context.Context) (*HomeVitalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, recorded_at, blood_pressure_systolic, blood_pressure_diastolic, heart_rate, respiratory_rate, temperature, oxygen_saturation, blood_glucose, weight, notes, recorded_by, device_id, is_alert_triggered, created_at FROM home_vitals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home vitals"}
	}
	defer rows.Close()
	var items []HomeVital
	for rows.Next() {
		var i HomeVital
		var bps, bpd, hr, rr sql.Null[int]
		var temp, o2, bg, weight sql.Null[float64]
		var notes, deviceID sql.Null[string]
		var recordedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.RecordedAt, &bps, &bpd, &hr, &rr, &temp, &o2, &bg, &weight, &notes, &recordedBy, &deviceID, &i.IsAlertTriggered, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home vital"}
		}
		if bps.Valid {
			i.BloodPressureSystolic = &bps.V
		}
		if bpd.Valid {
			i.BloodPressureDiastolic = &bpd.V
		}
		if hr.Valid {
			i.HeartRate = &hr.V
		}
		if rr.Valid {
			i.RespiratoryRate = &rr.V
		}
		if temp.Valid {
			i.Temperature = &temp.V
		}
		if o2.Valid {
			i.OxygenSaturation = &o2.V
		}
		if bg.Valid {
			i.BloodGlucose = &bg.V
		}
		if weight.Valid {
			i.Weight = &weight.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if recordedBy.Valid {
			i.RecordedBy = &recordedBy.V
		}
		if deviceID.Valid {
			i.DeviceID = &deviceID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home vitals"}
	}
	return &HomeVitalListResponse{Data: items}, nil
}

// ── 10 Home Medication Adherence ───────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-medication-adherence auth
func (s *Service) ListHomeMedicationAdherence(ctx context.Context) (*HomeMedicationAdherenceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, medication_name, dosage, schedule, scheduled_time, taken_at, status, notes, created_at, updated_at FROM home_medication_adherence WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home medication adherence"}
	}
	defer rows.Close()
	var items []HomeMedicationAdherence
	for rows.Next() {
		var i HomeMedicationAdherence
		var takenAt sql.Null[time.Time]
		var notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.MedicationName, &i.Dosage, &i.Schedule, &i.ScheduledTime, &takenAt, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home medication adherence"}
		}
		if takenAt.Valid {
			i.TakenAt = &takenAt.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home medication adherence"}
	}
	return &HomeMedicationAdherenceListResponse{Data: items}, nil
}

// ── 11 Home Incidents ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-incidents auth
func (s *Service) ListHomeIncidents(ctx context.Context) (*HomeIncidentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, incident_type, severity, status, description, occurred_at, reported_by, action_taken, follow_up_required, follow_up_notes, created_at, updated_at FROM home_incidents WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home incidents"}
	}
	defer rows.Close()
	var items []HomeIncident
	for rows.Next() {
		var i HomeIncident
		var reportedBy sql.Null[uuid.UUID]
		var actionTaken, followUpNotes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.IncidentType, &i.Severity, &i.Status, &i.Description, &i.OccurredAt, &reportedBy, &actionTaken, &i.FollowUpRequired, &followUpNotes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home incident"}
		}
		if reportedBy.Valid {
			i.ReportedBy = &reportedBy.V
		}
		if actionTaken.Valid {
			i.ActionTaken = &actionTaken.V
		}
		if followUpNotes.Valid {
			i.FollowUpNotes = &followUpNotes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home incidents"}
	}
	return &HomeIncidentListResponse{Data: items}, nil
}

// ── 12 Home Feedback ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/home-care-feedback auth
func (s *Service) ListHomeFeedback(ctx context.Context) (*HomeFeedbackListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermHomeCareView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, feedback_type, rating, comment, is_anonymous, status, response, responded_by, responded_at, created_at, updated_at FROM home_feedback WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list home feedback"}
	}
	defer rows.Close()
	var items []HomeFeedback
	for rows.Next() {
		var i HomeFeedback
		var rating sql.Null[int]
		var comment, response sql.Null[string]
		var respondedBy sql.Null[uuid.UUID]
		var respondedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.FeedbackType, &rating, &comment, &i.IsAnonymous, &i.Status, &response, &respondedBy, &respondedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan home feedback"}
		}
		if rating.Valid {
			i.Rating = &rating.V
		}
		if comment.Valid {
			i.Comment = &comment.V
		}
		if response.Valid {
			i.Response = &response.V
		}
		if respondedBy.Valid {
			i.RespondedBy = &respondedBy.V
		}
		if respondedAt.Valid {
			i.RespondedAt = &respondedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate home feedback"}
	}
	return &HomeFeedbackListResponse{Data: items}, nil
}
