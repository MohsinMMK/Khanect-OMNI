package patients

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// AgentAdapter provides patient operations for voice agent
type AgentAdapter struct {
	svc *Service
}

// NewAgentAdapter creates a new agent adapter for patients
func NewAgentAdapter(svc *Service) *AgentAdapter {
	return &AgentAdapter{svc: svc}
}

// VoicePatientContext represents patient data optimized for voice sessions
type VoicePatientContext struct {
	PatientID      string     `json:"patient_id"`
	FullName       string     `json:"full_name"`
	Phone          string     `json:"phone"`
	ABHANumber     *string    `json:"abha_number,omitempty"`
	LastVisit      *time.Time `json:"last_visit,omitempty"`
	PreferredLang  string     `json:"preferred_language"`
	HasAppointment bool       `json:"has_upcoming_appointment"`
}

// AppointmentSummary represents a simplified appointment for voice context
type AppointmentSummary struct {
	AppointmentID string    `json:"appointment_id"`
	Date          time.Time `json:"date"`
	Department    string    `json:"department,omitempty"`
	Status        string    `json:"status"`
}

// GetPatientForVoice returns patient context for voice session
func (a *AgentAdapter) GetPatientForVoice(
	ctx context.Context,
	tenantID uuid.UUID,
	patientID uuid.UUID,
) (*VoicePatientContext, error) {
	patient, err := a.svc.GetPatient(ctx, patientID.String())
	if err != nil {
		return nil, fmt.Errorf("unable to find patient: %w", err)
	}

	return &VoicePatientContext{
		PatientID:      patient.ID.String(),
		FullName:       patient.FirstName + " " + patient.LastName,
		Phone:          patient.Phone,
		ABHANumber:     patient.ABHANumber,
		PreferredLang:  "en",  // Default, could be from patient profile
		HasAppointment: false, // Would be populated from appointments service
	}, nil
}

// FindPatientByPhone lookups patient by phone for voice identification
func (a *AgentAdapter) FindPatientByPhone(
	ctx context.Context,
	tenantID uuid.UUID,
	phone string,
) (*VoicePatientContext, error) {
	criteria := &PatientSearchCriteria{
		Phone:  phone,
		Limit:  5,
		Offset: 0,
	}

	resp, err := a.svc.ListPatients(ctx, criteria)
	if err != nil {
		return nil, fmt.Errorf("unable to search patients: %w", err)
	}

	if len(resp.Patients) == 0 {
		return nil, fmt.Errorf("no patient found with phone %s", phone)
	}

	if len(resp.Patients) > 1 {
		return nil, fmt.Errorf("multiple patients found with phone %s, please provide additional information", phone)
	}

	patient := resp.Patients[0]
	return &VoicePatientContext{
		PatientID:      patient.ID.String(),
		FullName:       patient.FirstName + " " + patient.LastName,
		Phone:          patient.Phone,
		ABHANumber:     patient.ABHANumber,
		PreferredLang:  "en",
		HasAppointment: false,
	}, nil
}

// GetPatientHistory retrieves recent appointments for context.
//
// TODO(Phase 22): Implement cross-service call to appointments service.
// Currently returns empty slice as intentional scaffolding - voice agent
// operates with reduced context rather than failing.
//
// Integration path: Use appointments.Service.ListAppointments with:
//   - PatientID filter (string conversion of patientID)
//   - Status: ["scheduled", "completed", "confirmed"]
//   - Sort by date descending (default in ListAppointments)
//   - Limit as provided
//
// Mapping from appointments.Appointment to AppointmentSummary:
//   - Appointment.ID.String() -> AppointmentSummary.AppointmentID
//   - Appointment.ScheduledAt -> AppointmentSummary.Date
//   - Appointment.DepartmentID ( dereference if not nil) -> AppointmentSummary.Department
//   - Appointment.Status (string) -> AppointmentSummary.Status
func (a *AgentAdapter) GetPatientHistory(
	ctx context.Context,
	tenantID uuid.UUID,
	patientID uuid.UUID,
	limit int,
) ([]AppointmentSummary, error) {
	// Intentional scaffolding: Returns empty slice.
	// Future implementation should:
	// 1. Import appointments service client or use encore client
	// 2. Call ListAppointments with patient filter using patientID.String()
	// 3. Map Appointment objects to AppointmentSummary slice
	// 4. Respect limit parameter
	// 5. Handle empty results gracefully (already handled by returning empty slice)
	return []AppointmentSummary{}, nil
}

// VerifyPatientIdentity confirms patient identity before sensitive operations
func (a *AgentAdapter) VerifyPatientIdentity(
	ctx context.Context,
	tenantID uuid.UUID,
	patientID uuid.UUID,
	phone string,
) (bool, error) {
	patient, err := a.svc.GetPatient(ctx, patientID.String())
	if err != nil {
		return false, fmt.Errorf("unable to verify patient: %w", err)
	}

	// Simple phone verification - could be enhanced with additional factors
	return patient.Phone == phone, nil
}
