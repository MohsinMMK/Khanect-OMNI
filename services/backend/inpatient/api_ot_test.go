package inpatient

import (
	"context"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestCreateOTSchedule_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	req := &CreateOTScheduleRequest{
		RoomName:     "OT-1",
		ScheduleDate: "2026-05-10",
		StartTime:    "08:00",
		EndTime:      "10:00",
	}
	_, err := svc.CreateOTSchedule(ctx, req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
}

func TestCreateOTSchedule_InvalidDate(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &CreateOTScheduleRequest{
		RoomName:     "OT-1",
		ScheduleDate: "invalid",
		StartTime:    "08:00",
		EndTime:      "10:00",
	}
	_, err := svc.CreateOTSchedule(ctx, req)
	if err == nil {
		t.Fatal("expected error for invalid date")
	}
}

func TestCreateOTSchedule_InvalidTimeRange(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &CreateOTScheduleRequest{
		RoomName:     "OT-1",
		ScheduleDate: "2026-05-10",
		StartTime:    "10:00",
		EndTime:      "08:00",
	}
	_, err := svc.CreateOTSchedule(ctx, req)
	if err == nil {
		t.Fatal("expected error for invalid time range")
	}
}

func TestCreateOTSchedule_Success(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &CreateOTScheduleRequest{
		RoomName:     "OT-1",
		ScheduleDate: "2026-05-10",
		StartTime:    "08:00",
		EndTime:      "10:00",
	}
	resp, err := svc.CreateOTSchedule(ctx, req)
	if err != nil {
		t.Fatalf("CreateOTSchedule() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected schedule response")
	}
	if resp.Data.RoomName != req.RoomName {
		t.Errorf("RoomName = %v, want %v", resp.Data.RoomName, req.RoomName)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected exec query to be executed")
	}
}

func TestListOTSchedules_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	_, err := svc.ListOTSchedules(ctx, nil)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
}

func TestCreateOTBooking_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	now := time.Now()
	req := &OTBookingRequest{
		PatientID:     uuid.New(),
		ProcedureName: "Appendectomy",
		StartTime:     now.Format(time.RFC3339),
		EndTime:       now.Add(2 * time.Hour).Format(time.RFC3339),
	}
	_, err := svc.CreateOTBooking(ctx, uuid.New().String(), req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
}

func TestAssignStaff_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	req := &OTAssignStaffRequest{
		StaffID: uuid.New(),
		Role:    "surgeon",
	}
	_, err := svc.AssignStaff(ctx, uuid.New().String(), req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
}

func TestCreateOTEquipment_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	req := &OTEquipmentRequest{
		Name:          "C-Arm X-Ray",
		EquipmentType: "imaging",
		Status:        "available",
	}
	_, err := svc.CreateOTEquipment(ctx, req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
}

func TestCreateOTEquipment_Success(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	req := &OTEquipmentRequest{
		Name:          "C-Arm X-Ray",
		EquipmentType: "imaging",
		Status:        "available",
	}
	resp, err := svc.CreateOTEquipment(ctx, req)
	if err != nil {
		t.Fatalf("CreateOTEquipment() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected equipment response")
	}
	if resp.Data.Name != req.Name {
		t.Errorf("Name = %v, want %v", resp.Data.Name, req.Name)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected exec query to be executed")
	}
}
