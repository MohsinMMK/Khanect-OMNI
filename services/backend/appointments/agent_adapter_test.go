package appointments

import (
	"context"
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

func TestVoiceSlotInfoStructure(t *testing.T) {
	slot := VoiceSlotInfo{
		SlotID:       "slot-123",
		StartTime:    time.Now(),
		EndTime:      time.Now().Add(30 * time.Minute),
		ProviderID:   uuid.New().String(),
		ProviderName: "Dr. Test",
		Department:   "cardiology",
		IsAvailable:  true,
	}

	if slot.SlotID != "slot-123" {
		t.Errorf("Expected SlotID='slot-123', got %q", slot.SlotID)
	}
	if !slot.IsAvailable {
		t.Error("Expected IsAvailable=true")
	}
}

func TestAgentAdapterMethodsExist(t *testing.T) {
	// This test verifies the adapter has all required methods
	// Full integration tests require database setup

	svc := &Service{}
	adapter := NewAgentAdapter(svc)

	// Verify methods exist by checking they don't panic on nil service
	// Real tests would mock the service or use test database

	ctx := context.Background()
	tenantID := uuid.New()
	patientID := uuid.New()

	// Test FindAvailableSlots (will fail with nil service, but verifies method exists)
	_, err := adapter.FindAvailableSlots(ctx, tenantID, "cardiology", time.Now(), 30)
	if err == nil {
		t.Log("FindAvailableSlots method exists and executed")
	}

	// Test GetPatientUpcomingAppointments
	_, err = adapter.GetPatientUpcomingAppointments(ctx, tenantID, patientID, 5)
	if err == nil {
		t.Log("GetPatientUpcomingAppointments method exists and executed")
	}
}

func TestCreateBookingFromVoice_InvalidProviderID(t *testing.T) {
	svc := &Service{}
	adapter := NewAgentAdapter(svc)

	ctx := context.Background()
	tenantID := uuid.New()
	patientID := uuid.New()

	slot := VoiceSlotInfo{
		SlotID:       "slot-123",
		StartTime:    time.Now(),
		EndTime:      time.Now().Add(30 * time.Minute),
		ProviderID:   "invalid-uuid",
		ProviderName: "Dr. Test",
		Department:   "cardiology",
		IsAvailable:  true,
	}

	_, err := adapter.CreateBookingFromVoice(ctx, tenantID, patientID, slot, "Checkup")
	if err == nil {
		t.Error("Expected error for invalid provider ID")
	}
}
