package referrals

import (
	"context"
	"database/sql"
	"errors"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// CreateReferral creates a new cross-hospital referral.
//
//encore:api auth method=POST path=/referrals
func (s *Service) CreateReferral(ctx context.Context, input *CreateReferralInput) (*Referral, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	if !rbac.CanModifyPatientData(role) {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "insufficient permissions"}
	}

	providerID := getUserID(ctx)

	var patientExists int
	err = s.db.QueryRow(ctx, `
		SELECT 1
		FROM patients
		WHERE id = $1 AND tenant_id = $2
	`, input.PatientID, tenantID).Scan(&patientExists)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, &errs.Error{Code: errs.NotFound, Message: "patient not found"}
	}
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to validate patient")
	}

	medicalSummaryJSON := sql.Null[string]{}
	if len(input.MedicalSummary) > 0 {
		medicalSummaryJSON = sql.Null[string]{V: string(input.MedicalSummary), Valid: true}
	}

	clinicalNotes := sql.Null[string]{}
	if input.ClinicalNotes != nil {
		clinicalNotes = sql.Null[string]{V: *input.ClinicalNotes, Valid: true}
	}

	receivingProviderID := sql.Null[string]{}
	if input.ReceivingProviderID != nil {
		receivingProviderID = sql.Null[string]{V: input.ReceivingProviderID.String(), Valid: true}
	}

	var referral Referral
	err = s.db.QueryRow(ctx, `
		INSERT INTO referrals (
			tenant_id, patient_id, from_hospital_id, to_hospital_id,
			referring_provider_id, receiving_provider_id,
			reason, priority, clinical_notes, medical_summary, status
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
		RETURNING id, patient_id, from_hospital_id, to_hospital_id,
			referring_provider_id, receiving_provider_id,
			reason, priority, clinical_notes, medical_summary, status,
			rejection_reason, scheduled_appointment_id, created_at, updated_at
	`, tenantID, input.PatientID, tenantID, input.ToHospitalID,
		providerID, receivingProviderID,
		input.Reason, input.Priority, clinicalNotes, medicalSummaryJSON, ReferralStatusPending,
	).Scan(
		&referral.ID, &referral.PatientID, &referral.FromHospitalID, &referral.ToHospitalID,
		&sql.Null[string]{}, &sql.Null[string]{},
		&referral.Reason, &referral.Priority, &sql.Null[string]{}, &sql.Null[string]{}, &referral.Status,
		&sql.Null[string]{}, &sql.Null[string]{}, &referral.CreatedAt, &referral.UpdatedAt,
	)
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to create referral")
	}

	s.auditLog(ctx, "referral.create", "referral", referral.ID, nil, &referral)
	return &referral, nil
}

// ListReferralsInput is the request type for ListReferrals.
type ListReferralsInput struct {
	Direction string `json:"direction"`
}

// ListReferrals returns referrals for the current tenant.
// Query param `direction` filters by "sent" or "received".
//
//encore:api auth method=GET path=/referrals
func (s *Service) ListReferrals(ctx context.Context, input *ListReferralsInput) (*ReferralListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	var query string
	var args []any

	switch input.Direction {
	case "sent":
		query = `
			SELECT r.id, r.patient_id, r.from_hospital_id, r.to_hospital_id,
				r.referring_provider_id, r.receiving_provider_id,
				r.reason, r.priority, r.clinical_notes, r.medical_summary, r.status,
				r.rejection_reason, r.scheduled_appointment_id, r.created_at, r.updated_at,
				p.full_name as patient_name, h.name as to_hospital_name
			FROM referrals r
			JOIN patients p ON r.patient_id = p.id AND p.tenant_id = r.from_hospital_id
			JOIN hospitals h ON r.to_hospital_id = h.id
			WHERE r.from_hospital_id = $1
			ORDER BY r.created_at DESC
		`
		args = append(args, tenantID)
	case "received":
		query = `
			SELECT r.id, r.patient_id, r.from_hospital_id, r.to_hospital_id,
				r.referring_provider_id, r.receiving_provider_id,
				r.reason, r.priority, r.clinical_notes, r.medical_summary, r.status,
				r.rejection_reason, r.scheduled_appointment_id, r.created_at, r.updated_at,
				p.full_name as patient_name, h.name as from_hospital_name
			FROM referrals r
			JOIN patients p ON r.patient_id = p.id AND p.tenant_id = r.from_hospital_id
			JOIN hospitals h ON r.from_hospital_id = h.id
			WHERE r.to_hospital_id = $1
			ORDER BY r.created_at DESC
		`
		args = append(args, tenantID)
	default:
		query = `
			SELECT r.id, r.patient_id, r.from_hospital_id, r.to_hospital_id,
				r.referring_provider_id, r.receiving_provider_id,
				r.reason, r.priority, r.clinical_notes, r.medical_summary, r.status,
				r.rejection_reason, r.scheduled_appointment_id, r.created_at, r.updated_at,
				p.full_name as patient_name, hf.name as from_hospital_name, ht.name as to_hospital_name
			FROM referrals r
			JOIN patients p ON r.patient_id = p.id AND p.tenant_id = r.from_hospital_id
			JOIN hospitals hf ON r.from_hospital_id = hf.id
			JOIN hospitals ht ON r.to_hospital_id = ht.id
			WHERE r.from_hospital_id = $1 OR r.to_hospital_id = $1
			ORDER BY r.created_at DESC
		`
		args = append(args, tenantID)
	}

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to list referrals")
	}
	defer rows.Close()

	var referrals []ReferralDetail
	for rows.Next() {
		var rd ReferralDetail
		var referringProviderID, receivingProviderID sql.Null[string]
		var clinicalNotes, rejectionReason sql.Null[string]
		var medicalSummary sql.Null[string]
		var scheduledAppointmentID sql.Null[string]

		err := rows.Scan(
			&rd.ID, &rd.PatientID, &rd.FromHospitalID, &rd.ToHospitalID,
			&referringProviderID, &receivingProviderID,
			&rd.Reason, &rd.Priority, &clinicalNotes, &medicalSummary, &rd.Status,
			&rejectionReason, &scheduledAppointmentID, &rd.CreatedAt, &rd.UpdatedAt,
			&rd.PatientName, &rd.FromHospitalName, &rd.ToHospitalName,
		)
		if err != nil {
			continue
		}

		if referringProviderID.Valid {
			id, _ := uuid.Parse(referringProviderID.V)
			rd.ReferringProviderID = &id
		}
		if receivingProviderID.Valid {
			id, _ := uuid.Parse(receivingProviderID.V)
			rd.ReceivingProviderID = &id
		}
		if clinicalNotes.Valid {
			rd.ClinicalNotes = &clinicalNotes.V
		}
		if rejectionReason.Valid {
			rd.RejectionReason = &rejectionReason.V
		}
		if scheduledAppointmentID.Valid {
			id, _ := uuid.Parse(scheduledAppointmentID.V)
			rd.ScheduledAppointmentID = &id
		}

		referrals = append(referrals, rd)
	}

	return &ReferralListResponse{
		Referrals: func() []Referral {
			result := make([]Referral, len(referrals))
			for i, rd := range referrals {
				result[i] = rd.Referral
			}
			return result
		}(),
		Count: len(referrals),
	}, nil
}

// GetReferral returns a single referral by ID.
//
//encore:api auth method=GET path=/referrals/by-id/:id
func (s *Service) GetReferral(ctx context.Context, id string) (*ReferralDetail, error) {
	referralID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid referral ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	var rd ReferralDetail
	var referringProviderID, receivingProviderID sql.Null[string]
	var clinicalNotes, rejectionReason sql.Null[string]
	var medicalSummary sql.Null[string]
	var scheduledAppointmentID sql.Null[string]

	err = s.db.QueryRow(ctx, `
		SELECT r.id, r.patient_id, r.from_hospital_id, r.to_hospital_id,
			r.referring_provider_id, r.receiving_provider_id,
			r.reason, r.priority, r.clinical_notes, r.medical_summary, r.status,
			r.rejection_reason, r.scheduled_appointment_id, r.created_at, r.updated_at,
			p.full_name as patient_name, hf.name as from_hospital_name, ht.name as to_hospital_name,
			pr.full_name as referring_provider_name, pr2.full_name as receiving_provider_name
		FROM referrals r
		JOIN patients p ON r.patient_id = p.id AND p.tenant_id = r.from_hospital_id
		JOIN hospitals hf ON r.from_hospital_id = hf.id
		JOIN hospitals ht ON r.to_hospital_id = ht.id
		LEFT JOIN profiles pr ON r.referring_provider_id = pr.id AND pr.tenant_id = r.from_hospital_id
		LEFT JOIN profiles pr2 ON r.receiving_provider_id = pr2.id AND pr2.tenant_id = r.to_hospital_id
		WHERE r.id = $1
			AND (r.from_hospital_id = $2 OR r.to_hospital_id = $2)
	`, referralID, tenantID).Scan(
		&rd.ID, &rd.PatientID, &rd.FromHospitalID, &rd.ToHospitalID,
		&referringProviderID, &receivingProviderID,
		&rd.Reason, &rd.Priority, &clinicalNotes, &medicalSummary, &rd.Status,
		&rejectionReason, &scheduledAppointmentID, &rd.CreatedAt, &rd.UpdatedAt,
		&rd.PatientName, &rd.FromHospitalName, &rd.ToHospitalName,
		&sql.Null[string]{}, &sql.Null[string]{},
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.NotFound, Message: "referral not found"}
	}

	if referringProviderID.Valid {
		id, _ := uuid.Parse(referringProviderID.V)
		rd.ReferringProviderID = &id
	}
	if receivingProviderID.Valid {
		id, _ := uuid.Parse(receivingProviderID.V)
		rd.ReceivingProviderID = &id
	}
	if clinicalNotes.Valid {
		rd.ClinicalNotes = &clinicalNotes.V
	}
	if rejectionReason.Valid {
		rd.RejectionReason = &rejectionReason.V
	}
	if scheduledAppointmentID.Valid {
		id, _ := uuid.Parse(scheduledAppointmentID.V)
		rd.ScheduledAppointmentID = &id
	}

	return &rd, nil
}

// UpdateReferralStatus updates the status of a referral.
//
//encore:api auth method=POST path=/referrals/by-id/:id/status
func (s *Service) UpdateReferralStatus(ctx context.Context, id string, input *UpdateReferralStatusInput) (*Referral, error) {
	referralID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid referral ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Get current referral to check permissions
	var currentStatus ReferralStatus
	var toHospitalID uuid.UUID
	err = s.db.QueryRow(ctx, `
		SELECT status, to_hospital_id
		FROM referrals
		WHERE id = $1
			AND (from_hospital_id = $2 OR to_hospital_id = $2)
	`, referralID, tenantID).Scan(&currentStatus, &toHospitalID)
	if err != nil {
		return nil, &errs.Error{Code: errs.NotFound, Message: "referral not found"}
	}

	// Only receiving hospital can accept/reject; sending hospital can cancel
	if (input.Status == ReferralStatusAccepted || input.Status == ReferralStatusRejected) && toHospitalID != tenantID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "only receiving hospital can accept or reject"}
	}

	rejectionReason := sql.Null[string]{}
	if input.RejectionReason != nil {
		rejectionReason = sql.Null[string]{V: *input.RejectionReason, Valid: true}
	}

	var referral Referral
	err = s.db.QueryRow(ctx, `
		UPDATE referrals
		SET status = $1, rejection_reason = $2, updated_at = NOW()
		WHERE id = $3
			AND (from_hospital_id = $4 OR to_hospital_id = $4)
		RETURNING id, patient_id, from_hospital_id, to_hospital_id,
			referring_provider_id, receiving_provider_id,
			reason, priority, clinical_notes, medical_summary, status,
			rejection_reason, scheduled_appointment_id, created_at, updated_at
	`, input.Status, rejectionReason, referralID, tenantID).Scan(
		&referral.ID, &referral.PatientID, &referral.FromHospitalID, &referral.ToHospitalID,
		&sql.Null[string]{}, &sql.Null[string]{},
		&referral.Reason, &referral.Priority, &sql.Null[string]{}, &sql.Null[string]{}, &referral.Status,
		&sql.Null[string]{}, &sql.Null[string]{}, &referral.CreatedAt, &referral.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, &errs.Error{Code: errs.NotFound, Message: "referral not found"}
	}
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to update referral")
	}

	s.auditLog(ctx, "referral.status.update", "referral", referral.ID, &currentStatus, &referral.Status)
	return &referral, nil
}

// NetworkHospital represents a hospital in the network list.
type NetworkHospital struct {
	ID       uuid.UUID `json:"id"`
	Name     string    `json:"name"`
	City     string    `json:"city"`
	Status   string    `json:"status"`
	BedCount int       `json:"bed_count"`
}

// NetworkHospitalListResponse is the response for ListNetworkHospitals.
type NetworkHospitalListResponse struct {
	Hospitals []NetworkHospital `json:"hospitals"`
}

// ListNetworkHospitals returns all active hospitals in the network.
//
//encore:api auth method=GET path=/hospitals/network
func (s *Service) ListNetworkHospitals(ctx context.Context) (*NetworkHospitalListResponse, error) {
	rows, err := s.db.Query(ctx, `
		SELECT h.id, h.name, h.city, h.status, COUNT(b.id) as bed_count
		FROM hospitals h
		LEFT JOIN wards w ON w.hospital_id = h.id
		LEFT JOIN beds b ON b.ward_id = w.id
		WHERE h.status = 'active'
		GROUP BY h.id, h.name, h.city, h.status
		ORDER BY h.name
	`)
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to list network hospitals")
	}
	defer rows.Close()

	var hospitals []NetworkHospital
	for rows.Next() {
		var h NetworkHospital
		var city sql.Null[string]
		err := rows.Scan(&h.ID, &h.Name, &city, &h.Status, &h.BedCount)
		if err != nil {
			continue
		}
		if city.Valid {
			h.City = city.V
		}
		hospitals = append(hospitals, h)
	}

	return &NetworkHospitalListResponse{Hospitals: hospitals}, nil
}
