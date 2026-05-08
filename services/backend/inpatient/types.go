package inpatient

import (
	"fmt"
	"time"

	"github.com/google/uuid"
)

// WardType represents the classification of a hospital ward.
type WardType string

const (
	WardTypeGeneral WardType = "general"
	WardTypeICU     WardType = "icu"
	WardTypeNICU    WardType = "nicu"
	WardTypePICU    WardType = "picu"
	WardTypeHDU     WardType = "hdu"
)

// BedStatus represents the current state of a bed.
type BedStatus string

const (
	BedStatusAvailable   BedStatus = "available"
	BedStatusOccupied    BedStatus = "occupied"
	BedStatusMaintenance BedStatus = "maintenance"
	BedStatusCleaning    BedStatus = "cleaning"
)

// Ward represents a hospital ward.
type Ward struct {
	ID        uuid.UUID `json:"id"`
	TenantID  uuid.UUID `json:"tenant_id"`
	Name      string    `json:"name"`
	Floor     *string   `json:"floor,omitempty"`
	WardType  WardType  `json:"ward_type"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	CreatedBy uuid.UUID `json:"created_by"`
	UpdatedBy uuid.UUID `json:"updated_by"`
}

// Bed represents a hospital bed.
type Bed struct {
	ID        uuid.UUID  `json:"id"`
	TenantID  uuid.UUID  `json:"tenant_id"`
	WardID    uuid.UUID  `json:"ward_id"`
	BedNumber string     `json:"bed_number"`
	Status    BedStatus  `json:"status"`
	PatientID *uuid.UUID `json:"patient_id,omitempty"`
	BedType   *string    `json:"bed_type,omitempty"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

// Admission represents a patient admission record.
type Admission struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	WardID             uuid.UUID  `json:"ward_id"`
	BedID              uuid.UUID  `json:"bed_id"`
	AdmissionDiagnosis string     `json:"admission_diagnosis"`
	ExpectedStayDays   int        `json:"expected_stay_days"`
	AdmittedAt         time.Time  `json:"admitted_at"`
	AdmittedBy         *uuid.UUID `json:"admitted_by,omitempty"`
	DischargedAt       *time.Time `json:"discharged_at,omitempty"`
	DischargeSummaryID *uuid.UUID `json:"discharge_summary_id,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// DischargeSummary represents the clinical summary at discharge.
type DischargeSummary struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	AdmissionID          uuid.UUID  `json:"admission_id"`
	DischargeDiagnosis   string     `json:"discharge_diagnosis"`
	DischargeNotes       *string    `json:"discharge_notes,omitempty"`
	FollowUpInstructions *string    `json:"follow_up_instructions,omitempty"`
	DischargedAt         time.Time  `json:"discharged_at"`
	DischargedBy         *uuid.UUID `json:"discharged_by,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

// WardWithBeds extends Ward with its bed list and occupancy counts.
type WardWithBeds struct {
	Ward
	Beds      []Bed `json:"beds"`
	Occupied  int   `json:"occupied"`
	Available int   `json:"available"`
}

// Request / Response wrappers

type CreateWardRequest struct {
	Name  string  `json:"name"`
	Floor *string `json:"floor,omitempty"`
}

type UpdateWardRequest struct {
	Name  string  `json:"name"`
	Floor *string `json:"floor,omitempty"`
}

type WardResponse struct {
	Data *Ward `json:"data"`
}

type WardWithBedsResponse struct {
	Data *WardWithBeds `json:"data"`
}

type WardListResponse struct {
	Data []WardWithBeds `json:"data"`
}

type UpdateBedStatusRequest struct {
	Status BedStatus `json:"status"`
}

type BedListCriteria struct {
	WardID string `json:"ward_id,omitempty"`
}

type BedResponse struct {
	Data *Bed `json:"data"`
}

type BedListResponse struct {
	Data []Bed `json:"data"`
}

type AdmitPatientRequest struct {
	PatientID          uuid.UUID `json:"patient_id"`
	WardID             uuid.UUID `json:"ward_id"`
	BedID              uuid.UUID `json:"bed_id"`
	AdmissionDiagnosis string    `json:"admission_diagnosis"`
	ExpectedStayDays   int       `json:"expected_stay_days"`
}

type AdmissionResponse struct {
	Data *Admission `json:"data"`
}

type DischargePatientRequest struct {
	DischargeDiagnosis   string  `json:"discharge_diagnosis"`
	DischargeNotes       *string `json:"discharge_notes,omitempty"`
	FollowUpInstructions *string `json:"follow_up_instructions,omitempty"`
}

type DischargeSummaryResponse struct {
	Data *DischargeSummary `json:"data"`
}

// Validate ensures bed status is one of the allowed values.
func (s BedStatus) Validate() error {
	switch s {
	case BedStatusAvailable, BedStatusOccupied, BedStatusMaintenance, BedStatusCleaning:
		return nil
	}
	return fmt.Errorf("invalid bed status: %s", s)
}
