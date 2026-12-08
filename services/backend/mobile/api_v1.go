package mobile

import "context"

// V1 API wrappers provide versioned paths at /mobile/v1/* for critical mobile endpoints.
// Each wrapper delegates to the existing unversioned handler.

// RecordVitalV1 records a patient vital.
//
//encore:api method=POST path=/mobile/v1/patients/:id/vitals auth
func (s *Service) RecordVitalV1(ctx context.Context, id string, req *RecordVitalRequest) (*VitalResponse, error) {
	return s.RecordVital(ctx, id, req)
}

// AddClinicalNoteV1 adds a clinical note.
//
//encore:api method=POST path=/mobile/v1/clinical-notes auth
func (s *Service) AddClinicalNoteV1(ctx context.Context, req *AddClinicalNoteRequest) (*ClinicalNoteResponse, error) {
	return s.AddClinicalNote(ctx, req)
}

// UpdateClinicalNoteV1 updates a clinical note.
//
//encore:api method=PATCH path=/mobile/v1/clinical-notes/:id auth
func (s *Service) UpdateClinicalNoteV1(ctx context.Context, id string, req *UpdateClinicalNoteRequest) (*ClinicalNoteResponse, error) {
	return s.UpdateClinicalNote(ctx, id, req)
}

// UpdateTaskV1 updates a task's status and/or priority.
//
//encore:api method=POST path=/mobile/v1/tasks/:id/update auth
func (s *Service) UpdateTaskV1(ctx context.Context, id string, req *UpdateTaskRequest) (*TaskResponse, error) {
	return s.UpdateTask(ctx, id, req)
}

// CompleteTaskV1 marks a task as completed.
//
//encore:api method=POST path=/mobile/v1/tasks/:id/complete auth
func (s *Service) CompleteTaskV1(ctx context.Context, id string, req *CompleteTaskRequest) (*TaskResponse, error) {
	return s.CompleteTask(ctx, id, req)
}

// AdministerMedicationV1 marks a medication as administered.
//
//encore:api method=POST path=/mobile/v1/medications/:id/administer auth
func (s *Service) AdministerMedicationV1(ctx context.Context, id string, req *AdministerMedicationRequest) (*MedicationResponse, error) {
	return s.AdministerMedication(ctx, id, req)
}

// CreateShiftV1 creates a new shift.
//
//encore:api method=POST path=/mobile/v1/shifts auth
func (s *Service) CreateShiftV1(ctx context.Context, req *CreateShiftRequest) (*ShiftListResponse, error) {
	return s.CreateShift(ctx, req)
}

// ClockInV1 marks a shift as in_progress.
//
//encore:api method=PATCH path=/mobile/v1/shifts/:id/clock-in auth
func (s *Service) ClockInV1(ctx context.Context, id string) (*ClockInResponse, error) {
	return s.ClockIn(ctx, id)
}

// ClockOutV1 marks a shift as completed.
//
//encore:api method=PATCH path=/mobile/v1/shifts/:id/clock-out auth
func (s *Service) ClockOutV1(ctx context.Context, id string) (*ClockOutResponse, error) {
	return s.ClockOut(ctx, id)
}

// GetMyVitalsV1 returns the authenticated patient's own vitals history.
//
//encore:api method=GET path=/mobile/v1/patient/vitals auth tag:patient_access
func (s *Service) GetMyVitalsV1(ctx context.Context) (*ListVitalsResponse, error) {
	return s.GetMyVitals(ctx)
}

// GetMyLabResultsV1 returns the authenticated patient's own lab results.
//
//encore:api method=GET path=/mobile/v1/patient/labs auth tag:patient_access
func (s *Service) GetMyLabResultsV1(ctx context.Context) (*ListLabResultsResponse, error) {
	return s.GetMyLabResults(ctx)
}

// GetMyTimelineV1 returns a chronological health timeline for the authenticated patient.
//
//encore:api method=GET path=/mobile/v1/patient/timeline auth tag:patient_access
func (s *Service) GetMyTimelineV1(ctx context.Context) (*TimelineResponse, error) {
	return s.GetMyTimeline(ctx)
}

// ListDiagnosesV1 lists active diagnoses for a patient.
//
//encore:api method=GET path=/mobile/v1/patients/:id/diagnoses auth
func (s *Service) ListDiagnosesV1(ctx context.Context, id string) (*ListDiagnosesResponse, error) {
	return s.ListDiagnoses(ctx, id)
}

// ListMedicationsV1 lists medications for a patient.
//
//encore:api method=GET path=/mobile/v1/patients/:id/medications auth
func (s *Service) ListMedicationsV1(ctx context.Context, id string) (*ListMedicationsResponse, error) {
	return s.ListMedications(ctx, id)
}

// RegisterDeviceTokenV1 validates a device token hash.
//
//encore:api method=POST path=/mobile/v1/auth/device-token auth
func (s *Service) RegisterDeviceTokenV1(ctx context.Context, req *ExchangeDeviceTokenRequest) (*ExchangeDeviceTokenResponse, error) {
	return s.ExchangeDeviceToken(ctx, req)
}

// LogBiometricAuthV1 logs a biometric authentication attempt.
//
//encore:api method=POST path=/mobile/v1/auth/biometric-log auth
func (s *Service) LogBiometricAuthV1(ctx context.Context, req *LogBiometricAttemptRequest) (*LogBiometricAttemptResponse, error) {
	return s.LogBiometricAttempt(ctx, req)
}
