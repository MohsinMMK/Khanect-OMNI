package referrals

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// ReferralPriority represents urgency levels.
type ReferralPriority string

const (
	ReferralPriorityRoutine   ReferralPriority = "routine"
	ReferralPriorityUrgent    ReferralPriority = "urgent"
	ReferralPriorityEmergency ReferralPriority = "emergency"
)

// ReferralStatus represents the lifecycle state.
type ReferralStatus string

const (
	ReferralStatusPending   ReferralStatus = "pending"
	ReferralStatusAccepted  ReferralStatus = "accepted"
	ReferralStatusRejected  ReferralStatus = "rejected"
	ReferralStatusCompleted ReferralStatus = "completed"
	ReferralStatusCancelled ReferralStatus = "cancelled"
)

// Referral represents a cross-hospital patient referral.
type Referral struct {
	ID                     uuid.UUID        `json:"id"`
	PatientID              uuid.UUID        `json:"patient_id"`
	FromHospitalID         uuid.UUID        `json:"from_hospital_id"`
	ToHospitalID           uuid.UUID        `json:"to_hospital_id"`
	ReferringProviderID    *uuid.UUID       `json:"referring_provider_id,omitempty"`
	ReceivingProviderID    *uuid.UUID       `json:"receiving_provider_id,omitempty"`
	Reason                 string           `json:"reason"`
	Priority               ReferralPriority `json:"priority"`
	ClinicalNotes          *string          `json:"clinical_notes,omitempty"`
	MedicalSummary         json.RawMessage  `json:"medical_summary,omitempty"`
	Status                 ReferralStatus   `json:"status"`
	RejectionReason        *string          `json:"rejection_reason,omitempty"`
	ScheduledAppointmentID *uuid.UUID       `json:"scheduled_appointment_id,omitempty"`
	CreatedAt              time.Time        `json:"created_at"`
	UpdatedAt              time.Time        `json:"updated_at"`
}

// CreateReferralInput is used to create a new referral.
type CreateReferralInput struct {
	PatientID           uuid.UUID        `json:"patient_id"`
	ToHospitalID        uuid.UUID        `json:"to_hospital_id"`
	ReceivingProviderID *uuid.UUID       `json:"receiving_provider_id,omitempty"`
	Reason              string           `json:"reason"`
	Priority            ReferralPriority `json:"priority"`
	ClinicalNotes       *string          `json:"clinical_notes,omitempty"`
	MedicalSummary      json.RawMessage  `json:"medical_summary,omitempty"`
}

// UpdateReferralStatusInput is used to accept/reject/complete a referral.
type UpdateReferralStatusInput struct {
	Status          ReferralStatus `json:"status"`
	RejectionReason *string        `json:"rejection_reason,omitempty"`
}

// ReferralListResponse wraps a list of referrals.
type ReferralListResponse struct {
	Referrals []Referral `json:"referrals"`
	Count     int        `json:"count"`
}

// ReferralDetail extends Referral with patient and hospital names.
type ReferralDetail struct {
	Referral
	PatientName           string  `json:"patient_name"`
	FromHospitalName      string  `json:"from_hospital_name"`
	ToHospitalName        string  `json:"to_hospital_name"`
	ReferringProviderName *string `json:"referring_provider_name,omitempty"`
	ReceivingProviderName *string `json:"receiving_provider_name,omitempty"`
}
