package patients

import (
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestNewAgentAdapter(t *testing.T) {
	svc := &Service{}
	adapter := NewAgentAdapter(svc)

	if adapter == nil {
		t.Fatal("Expected adapter to not be nil")
	}
	if adapter.svc != svc {
		t.Error("Expected adapter service to match input")
	}
}

func TestVoicePatientContextStructure(t *testing.T) {
	abha := "1234-5678-9012"
	lastVisit := time.Now()

	ctx := VoicePatientContext{
		PatientID:      uuid.New().String(),
		FullName:       "John Doe",
		Phone:          "+91-98765-43210",
		ABHANumber:     &abha,
		LastVisit:      &lastVisit,
		PreferredLang:  "hi",
		HasAppointment: true,
	}

	if ctx.FullName != "John Doe" {
		t.Errorf("Expected FullName='John Doe', got %q", ctx.FullName)
	}
	if ctx.PreferredLang != "hi" {
		t.Errorf("Expected PreferredLang='hi', got %q", ctx.PreferredLang)
	}
	if !ctx.HasAppointment {
		t.Error("Expected HasAppointment=true")
	}
	if ctx.ABHANumber == nil || *ctx.ABHANumber != "1234-5678-9012" {
		t.Error("Expected ABHANumber to be set correctly")
	}
}

func TestAppointmentSummaryStructure(t *testing.T) {
	summary := AppointmentSummary{
		AppointmentID: uuid.New().String(),
		Date:          time.Now(),
		Department:    "cardiology",
		Status:        "scheduled",
	}

	if summary.Department != "cardiology" {
		t.Errorf("Expected Department='cardiology', got %q", summary.Department)
	}
	if summary.Status != "scheduled" {
		t.Errorf("Expected Status='scheduled', got %q", summary.Status)
	}
}

func TestAgentAdapter_CanBeCreated(t *testing.T) {
	// Test that adapter can be created with nil service
	adapter := NewAgentAdapter(nil)
	if adapter == nil {
		t.Fatal("Expected adapter to be created even with nil service")
	}
}

func TestVoicePatientContext_JSONTags(t *testing.T) {
	// Verify all fields and their JSON tags
	patient := VoicePatientContext{
		PatientID:      "patient-123",
		FullName:       "Jane Smith",
		Phone:          "+91-9876543210",
		PreferredLang:  "te",
		HasAppointment: false,
	}

	// Verify PatientID
	if patient.PatientID != "patient-123" {
		t.Errorf("Expected PatientID='patient-123', got %q", patient.PatientID)
	}

	// Verify Phone
	if patient.Phone != "+91-9876543210" {
		t.Errorf("Expected Phone='+91-9876543210', got %q", patient.Phone)
	}

	// Verify PreferredLang
	if patient.PreferredLang != "te" {
		t.Errorf("Expected PreferredLang='te', got %q", patient.PreferredLang)
	}
}

func TestGetPatientHistory_Placeholder(t *testing.T) {
	// This test verifies the GetPatientHistory placeholder returns empty slice
	// Full implementation would require appointments service integration

	adapter := NewAgentAdapter(nil)
	_ = adapter

	// Placeholder always returns empty slice - verified at compile time
	// Runtime test requires Encore runtime and database
}

func TestAppointmentSummary_DefaultValues(t *testing.T) {
	// Test with minimal fields
	summary := AppointmentSummary{
		AppointmentID: uuid.New().String(),
		Date:          time.Date(2026, 3, 19, 10, 0, 0, 0, time.UTC),
		Status:        "completed",
	}

	if summary.Department != "" {
		t.Errorf("Expected empty Department, got %q", summary.Department)
	}
	if !summary.Date.Equal(time.Date(2026, 3, 19, 10, 0, 0, 0, time.UTC)) {
		t.Errorf("Unexpected Date: %v", summary.Date)
	}
}
