package mobile

import (
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

func TestRecordVitalValidation(t *testing.T) {
	validUUID := uuid.New().String()
	tests := []struct {
		name    string
		req     RecordVitalRequest
		wantErr bool
		code    errs.ErrCode
	}{
		{
			name: "valid vital",
			req: RecordVitalRequest{
				PatientID:           validUUID,
				TemperatureC:        float64Ptr(37.0),
				PulseBpm:            intPtr(72),
				SystolicBp:          intPtr(120),
				DiastolicBp:         intPtr(80),
				OxygenSaturationPct: float64Ptr(98.0),
				RespiratoryRateBpm:  intPtr(16),
			},
			wantErr: false,
		},
		{
			name: "temperature too low",
			req: RecordVitalRequest{
				PatientID:    validUUID,
				TemperatureC: float64Ptr(20.0),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "temperature too high",
			req: RecordVitalRequest{
				PatientID:    validUUID,
				TemperatureC: float64Ptr(50.0),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "pulse too low",
			req: RecordVitalRequest{
				PatientID: validUUID,
				PulseBpm:  intPtr(10),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "pulse too high",
			req: RecordVitalRequest{
				PatientID: validUUID,
				PulseBpm:  intPtr(300),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "systolic bp too high",
			req: RecordVitalRequest{
				PatientID:  validUUID,
				SystolicBp: intPtr(400),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "spo2 over 100",
			req: RecordVitalRequest{
				PatientID:           validUUID,
				OxygenSaturationPct: float64Ptr(101.0),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "spo2 negative",
			req: RecordVitalRequest{
				PatientID:           validUUID,
				OxygenSaturationPct: float64Ptr(-1.0),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "respiratory rate too high",
			req: RecordVitalRequest{
				PatientID:          validUUID,
				RespiratoryRateBpm: intPtr(101),
			},
			wantErr: true,
			code:    errs.InvalidArgument,
		},
		{
			name: "all optional omitted",
			req: RecordVitalRequest{
				PatientID: validUUID,
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validate.Struct(tt.req)
			if tt.wantErr {
				if err == nil {
					t.Fatalf("expected validation error, got nil")
				}
			} else {
				if err != nil {
					t.Fatalf("unexpected validation error: %v", err)
				}
			}
		})
	}
}

func TestCreateShiftValidation(t *testing.T) {
	now := time.Now()
	tests := []struct {
		name    string
		req     CreateShiftRequest
		wantErr bool
	}{
		{
			name: "valid shift",
			req: CreateShiftRequest{
				StaffID:   uuid.New().String(),
				ShiftType: "day",
				StartsAt:  now,
				EndsAt:    now.Add(8 * time.Hour),
			},
			wantErr: false,
		},
		{
			name: "invalid shift type",
			req: CreateShiftRequest{
				StaffID:   uuid.New().String(),
				ShiftType: "malicious",
				StartsAt:  now,
				EndsAt:    now.Add(8 * time.Hour),
			},
			wantErr: true,
		},
		{
			name: "missing shift type",
			req: CreateShiftRequest{
				StaffID:  uuid.New().String(),
				StartsAt: now,
				EndsAt:   now.Add(8 * time.Hour),
			},
			wantErr: true,
		},
		{
			name: "starts_at after ends_at",
			req: CreateShiftRequest{
				StaffID:   uuid.New().String(),
				ShiftType: "night",
				StartsAt:  now.Add(8 * time.Hour),
				EndsAt:    now,
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validate.Struct(tt.req)
			if tt.wantErr {
				if err == nil {
					t.Fatalf("expected validation error, got nil")
				}
			} else {
				if err != nil {
					t.Fatalf("unexpected validation error: %v", err)
				}
			}
		})
	}
}

func TestUpdateTaskValidation(t *testing.T) {
	tests := []struct {
		name    string
		req     UpdateTaskRequest
		wantErr bool
	}{
		{
			name:    "empty update",
			req:     UpdateTaskRequest{},
			wantErr: false,
		},
		{
			name: "valid status",
			req: UpdateTaskRequest{
				Status: strPtr("completed"),
			},
			wantErr: false,
		},
		{
			name: "invalid status",
			req: UpdateTaskRequest{
				Status: strPtr("deleted"),
			},
			wantErr: true,
		},
		{
			name: "invalid priority",
			req: UpdateTaskRequest{
				Priority: strPtr("critical"),
			},
			wantErr: true,
		},
		{
			name: "valid priority",
			req: UpdateTaskRequest{
				Priority: strPtr("urgent"),
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validate.Struct(tt.req)
			if tt.wantErr {
				if err == nil {
					t.Fatalf("expected validation error, got nil")
				}
			} else {
				if err != nil {
					t.Fatalf("unexpected validation error: %v", err)
				}
			}
		})
	}
}

func TestAddClinicalNoteValidation(t *testing.T) {
	tests := []struct {
		name    string
		req     AddClinicalNoteRequest
		wantErr bool
	}{
		{
			name: "valid note",
			req: AddClinicalNoteRequest{
				PatientID: uuid.New().String(),
				NoteType:  "progress",
				Title:     "Daily progress",
				Body:      "Patient showing improvement.",
			},
			wantErr: false,
		},
		{
			name: "invalid note type",
			req: AddClinicalNoteRequest{
				PatientID: uuid.New().String(),
				NoteType:  "random",
				Title:     "Daily progress",
				Body:      "Patient showing improvement.",
			},
			wantErr: true,
		},
		{
			name: "title too long",
			req: AddClinicalNoteRequest{
				PatientID: uuid.New().String(),
				NoteType:  "progress",
				Title:     string(make([]byte, 201)),
				Body:      "Patient showing improvement.",
			},
			wantErr: true,
		},
		{
			name: "missing title",
			req: AddClinicalNoteRequest{
				PatientID: uuid.New().String(),
				NoteType:  "progress",
				Body:      "Patient showing improvement.",
			},
			wantErr: true,
		},
		{
			name: "missing body",
			req: AddClinicalNoteRequest{
				PatientID: uuid.New().String(),
				NoteType:  "progress",
				Title:     "Daily progress",
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validate.Struct(tt.req)
			if tt.wantErr {
				if err == nil {
					t.Fatalf("expected validation error, got nil")
				}
			} else {
				if err != nil {
					t.Fatalf("unexpected validation error: %v", err)
				}
			}
		})
	}
}

func TestUpdateClinicalNoteValidation(t *testing.T) {
	tests := []struct {
		name    string
		req     UpdateClinicalNoteRequest
		wantErr bool
	}{
		{
			name:    "empty update",
			req:     UpdateClinicalNoteRequest{},
			wantErr: false,
		},
		{
			name: "title too long",
			req: UpdateClinicalNoteRequest{
				Title: strPtr(string(make([]byte, 201))),
			},
			wantErr: true,
		},
		{
			name: "valid partial update",
			req: UpdateClinicalNoteRequest{
				Title: strPtr("Updated title"),
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validate.Struct(tt.req)
			if tt.wantErr {
				if err == nil {
					t.Fatalf("expected validation error, got nil")
				}
			} else {
				if err != nil {
					t.Fatalf("unexpected validation error: %v", err)
				}
			}
		})
	}
}

func float64Ptr(v float64) *float64 { return &v }
func intPtr(v int) *int             { return &v }
func strPtr(v string) *string       { return &v }
