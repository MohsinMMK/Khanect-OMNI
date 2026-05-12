package mobile

import (
	"context"
	"database/sql"
	"errors"
	"testing"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

type fakeExecResult struct {
	rowsAffected int64
}

func (r fakeExecResult) RowsAffected() int64 {
	return r.rowsAffected
}

type fakeRow struct {
	scanFn func(dest ...any) error
}

func (r fakeRow) Scan(dest ...any) error {
	if r.scanFn != nil {
		return r.scanFn(dest...)
	}
	return nil
}

type fakeRows struct {
	data   []map[int]any
	idx    int
	closed bool
}

func (r *fakeRows) Close() {
	r.closed = true
}

func (r *fakeRows) Next() bool {
	r.idx++
	return r.idx <= len(r.data)
}

func (r *fakeRows) Scan(dest ...any) error {
	if r.idx <= 0 || r.idx > len(r.data) {
		return errors.New("no current row")
	}
	row := r.data[r.idx-1]
	for i, d := range dest {
		if val, ok := row[i]; ok {
			switch ptr := d.(type) {
			case *uuid.UUID:
				*ptr = val.(uuid.UUID)
			case *time.Time:
				*ptr = val.(time.Time)
			case *string:
				*ptr = val.(string)
			case **string:
				*ptr = val.(*string)
			case **uuid.UUID:
				*ptr = val.(*uuid.UUID)
			case *int:
				*ptr = val.(int)
			case **int:
				*ptr = val.(*int)
			case *ShiftType:
				switch v := val.(type) {
				case string:
					*ptr = ShiftType(v)
				case ShiftType:
					*ptr = v
				}
			case *ShiftStatus:
				switch v := val.(type) {
				case string:
					*ptr = ShiftStatus(v)
				case ShiftStatus:
					*ptr = v
				}
			case *TaskPriority:
				switch v := val.(type) {
				case string:
					*ptr = TaskPriority(v)
				case TaskPriority:
					*ptr = v
				}
			case *TaskStatus:
				switch v := val.(type) {
				case string:
					*ptr = TaskStatus(v)
				case TaskStatus:
					*ptr = v
				}
			}
		}
	}
	return nil
}

func (r *fakeRows) Err() error {
	return nil
}

type fakeQueryExecutor struct {
	execQuery      string
	execArgs       []any
	execErr        error
	execResult     sqldb.ExecResult
	query          string
	queryArgs      []any
	queryErr       error
	rows           rowIterator
	queryRowQuery  string
	queryRowArgs   []any
	queryRowResult rowScanner
	queryRowErr    error
}

func (e *fakeQueryExecutor) Exec(_ context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	e.execQuery = query
	e.execArgs = args
	if e.execErr != nil {
		return nil, e.execErr
	}
	if e.execResult != nil {
		return e.execResult, nil
	}
	return fakeExecResult{rowsAffected: 1}, nil
}

func (e *fakeQueryExecutor) QueryRow(_ context.Context, query string, args ...any) rowScanner {
	e.queryRowQuery = query
	e.queryRowArgs = args
	if e.queryRowErr != nil {
		return fakeRow{scanFn: func(dest ...any) error {
			return e.queryRowErr
		}}
	}
	if e.queryRowResult != nil {
		return e.queryRowResult
	}
	return fakeRow{scanFn: func(dest ...any) error {
		return sql.ErrNoRows
	}}
}

func (e *fakeQueryExecutor) Query(_ context.Context, query string, args ...any) (rowIterator, error) {
	e.query = query
	e.queryArgs = args
	if e.queryErr != nil {
		return nil, e.queryErr
	}
	if e.rows != nil {
		return e.rows, nil
	}
	return &fakeRows{}, nil
}

func testContext(tenantID, userID, role string) context.Context {
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     role,
		Email:    "test@example.com",
	})
	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	return ctx
}

func newTestService(db dbQueryExecutor) *Service {
	return &Service{db: db, logger: nil}
}

func TestRecordVital_Success(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	patientID := "550e8400-e29b-41d4-a716-446655440002"
	temp := 37.5
	pulse := 72
	req := &RecordVitalRequest{
		PatientID:    uuid.MustParse(patientID),
		TemperatureC: &temp,
		PulseBpm:     &pulse,
	}

	resp, err := svc.RecordVital(ctx, patientID, req)
	if err != nil {
		if e, ok := err.(*errs.Error); ok {
			t.Fatalf("RecordVital() error code = %v, msg = %s", e.Code, e.Message)
		}
		t.Fatalf("RecordVital() error = %T", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected vital response")
	}
	if resp.Data.PatientID != req.PatientID {
		t.Errorf("PatientID = %v, want %v", resp.Data.PatientID, req.PatientID)
	}
	if resp.Data.TemperatureC == nil || *resp.Data.TemperatureC != temp {
		t.Errorf("TemperatureC = %v, want %v", resp.Data.TemperatureC, temp)
	}
	if resp.Data.PulseBpm == nil || *resp.Data.PulseBpm != pulse {
		t.Errorf("PulseBpm = %v, want %v", resp.Data.PulseBpm, pulse)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected insert query to be executed")
	}
}

func TestAddClinicalNote_Success(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	req := &AddClinicalNoteRequest{
		PatientID: uuid.MustParse("550e8400-e29b-41d4-a716-446655440002"),
		NoteType:  "progress",
		Title:     "Morning rounds",
		Body:      "Patient stable.",
	}

	resp, err := svc.AddClinicalNote(ctx, req)
	if err != nil {
		t.Fatalf("AddClinicalNote() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected note response")
	}
	if resp.Data.Title != req.Title {
		t.Errorf("Title = %v, want %v", resp.Data.Title, req.Title)
	}
	if resp.Data.Body != req.Body {
		t.Errorf("Body = %v, want %v", resp.Data.Body, req.Body)
	}
	if resp.Data.AuthorID == nil || *resp.Data.AuthorID != uuid.MustParse("550e8400-e29b-41d4-a716-446655440001") {
		t.Errorf("AuthorID = %v, want user ID", resp.Data.AuthorID)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected insert query to be executed")
	}
}

func TestUpdateClinicalNote_Within24h_Success(t *testing.T) {
	authorID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	now := time.Now().Add(-1 * time.Hour)
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
			*(dest[1].(*uuid.UUID)) = uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")
			*(dest[2].(*time.Time)) = now
			*(dest[3].(**uuid.UUID)) = &authorID
			*(dest[4].(**string)) = &[]string{"Dr. Test"}[0]
			*(dest[5].(*string)) = "soap"
			*(dest[6].(*string)) = "Old title"
			*(dest[7].(*string)) = "Old body"
			*(dest[8].(*time.Time)) = now
			*(dest[9].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", authorID.String(), "provider")

	req := &UpdateClinicalNoteRequest{Title: "New title", Body: "New body"}
	resp, err := svc.UpdateClinicalNote(ctx, "550e8400-e29b-41d4-a716-446655440003", req)
	if err != nil {
		t.Fatalf("UpdateClinicalNote() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected note response")
	}
	if resp.Data.Title != "New title" {
		t.Errorf("Title = %v, want New title", resp.Data.Title)
	}
	if resp.Data.Body != "New body" {
		t.Errorf("Body = %v, want New body", resp.Data.Body)
	}
}

func TestUpdateClinicalNote_After24h_Fails(t *testing.T) {
	authorID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	createdAt := time.Now().Add(-25 * time.Hour)
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
			*(dest[1].(*uuid.UUID)) = uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")
			*(dest[2].(*time.Time)) = createdAt
			*(dest[3].(**uuid.UUID)) = &authorID
			*(dest[4].(**string)) = &[]string{"Dr. Test"}[0]
			*(dest[5].(*string)) = "soap"
			*(dest[6].(*string)) = "Old title"
			*(dest[7].(*string)) = "Old body"
			*(dest[8].(*time.Time)) = createdAt
			*(dest[9].(*time.Time)) = createdAt
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", authorID.String(), "provider")

	req := &UpdateClinicalNoteRequest{Title: "New title", Body: "New body"}
	_, err := svc.UpdateClinicalNote(ctx, "550e8400-e29b-41d4-a716-446655440003", req)
	if err == nil {
		t.Fatal("expected error for note older than 24h")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument, got %v", err)
	}
}

func TestUpdateClinicalNote_NotAuthor_Fails(t *testing.T) {
	authorID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	otherUserID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440009")
	now := time.Now().Add(-1 * time.Hour)
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
			*(dest[1].(*uuid.UUID)) = uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")
			*(dest[2].(*time.Time)) = now
			*(dest[3].(**uuid.UUID)) = &authorID
			*(dest[4].(**string)) = &[]string{"Dr. Test"}[0]
			*(dest[5].(*string)) = "soap"
			*(dest[6].(*string)) = "Old title"
			*(dest[7].(*string)) = "Old body"
			*(dest[8].(*time.Time)) = now
			*(dest[9].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", otherUserID.String(), "provider")

	req := &UpdateClinicalNoteRequest{Title: "New title", Body: "New body"}
	_, err := svc.UpdateClinicalNote(ctx, "550e8400-e29b-41d4-a716-446655440003", req)
	if err == nil {
		t.Fatal("expected error for non-author edit")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("expected PermissionDenied, got %v", err)
	}
}

func TestListDiagnoses_Success(t *testing.T) {
	fakeDB := &fakeQueryExecutor{
		rows: &fakeRows{
			data: []map[int]any{
				{
					0: uuid.MustParse("550e8400-e29b-41d4-a716-446655440003"),
					1: uuid.MustParse("550e8400-e29b-41d4-a716-446655440002"),
					2: time.Now(),
					3: &[]string{"J45"}[0],
					4: &[]string{"ICD-10"}[0],
					5: "Asthma",
					6: "active",
					7: (*string)(nil),
					8: time.Now(),
					9: time.Now(),
				},
			},
		},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	resp, err := svc.ListDiagnoses(ctx, "550e8400-e29b-41d4-a716-446655440002")
	if err != nil {
		t.Fatalf("ListDiagnoses() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Fatalf("expected 1 diagnosis, got %d", len(resp.Data))
	}
	if resp.Data[0].Label != "Asthma" {
		t.Errorf("Label = %v, want Asthma", resp.Data[0].Label)
	}
	if resp.Data[0].Status != "active" {
		t.Errorf("Status = %v, want active", resp.Data[0].Status)
	}
}

func TestListMedications_Success(t *testing.T) {
	fakeDB := &fakeQueryExecutor{
		rows: &fakeRows{
			data: []map[int]any{
				{
					0:  uuid.MustParse("550e8400-e29b-41d4-a716-446655440003"),
					1:  uuid.MustParse("550e8400-e29b-41d4-a716-446655440002"),
					2:  time.Now(),
					3:  "Paracetamol",
					4:  &[]string{"Acetaminophen"}[0],
					5:  &[]string{"500mg"}[0],
					6:  &[]string{"TID"}[0],
					7:  &[]string{"oral"}[0],
					8:  &[]int{7}[0],
					9:  "active",
					10: &[]string{"After meals"}[0],
					11: func() *uuid.UUID { u := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001"); return &u }(),
					12: &[]string{"Dr. Test"}[0],
					13: time.Now(),
					14: time.Now(),
				},
			},
		},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "nurse")

	resp, err := svc.ListMedications(ctx, "550e8400-e29b-41d4-a716-446655440002")
	if err != nil {
		t.Fatalf("ListMedications() error = %v", err)
	}
	if len(resp.Data) != 1 {
		t.Fatalf("expected 1 medication, got %d", len(resp.Data))
	}
	if resp.Data[0].Name != "Paracetamol" {
		t.Errorf("Name = %v, want Paracetamol", resp.Data[0].Name)
	}
}

func TestUpdateTask_SetsClaimedBy(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	taskID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = taskID
			*(dest[1].(*uuid.UUID)) = tenantUUID
			*(dest[2].(*uuid.UUID)) = userID
			*(dest[3].(*uuid.UUID)) = userID
			*(dest[4].(*string)) = "Check vitals"
			*(dest[5].(**string)) = &[]string{"Q4h vitals"}[0]
			*(dest[6].(*TaskPriority)) = TaskPriorityMedium
			*(dest[7].(*TaskStatus)) = TaskStatusPending
			*(dest[8].(**time.Time)) = nil
			*(dest[9].(**time.Time)) = nil
			*(dest[10].(**uuid.UUID)) = nil
			*(dest[11].(**uuid.UUID)) = nil
			*(dest[12].(**time.Time)) = nil
			*(dest[13].(*int)) = 1
			*(dest[14].(*time.Time)) = now
			*(dest[15].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext(tenantUUID.String(), userID.String(), "admin")

	status := TaskStatusInProgress
	req := &UpdateTaskRequest{Status: &status}
	resp, err := svc.UpdateTask(ctx, taskID.String(), req)
	if err != nil {
		t.Fatalf("UpdateTask() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected task response")
	}
	if resp.Data.Status != TaskStatusInProgress {
		t.Errorf("Status = %v, want %v", resp.Data.Status, TaskStatusInProgress)
	}
	if resp.Data.ClaimedBy == nil || *resp.Data.ClaimedBy != userID {
		t.Errorf("ClaimedBy = %v, want %v", resp.Data.ClaimedBy, userID)
	}
	if resp.Data.LockVersion != 2 {
		t.Errorf("LockVersion = %d, want 2", resp.Data.LockVersion)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected update query to be executed")
	}
}

func TestCompleteTask_SetsCompletedBy(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	taskID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = taskID
			*(dest[1].(*uuid.UUID)) = tenantUUID
			*(dest[2].(*uuid.UUID)) = userID
			*(dest[3].(*uuid.UUID)) = userID
			*(dest[4].(*string)) = "Administer medication"
			*(dest[5].(**string)) = &[]string{"Paracetamol 500mg"}[0]
			*(dest[6].(*TaskPriority)) = TaskPriorityHigh
			*(dest[7].(*TaskStatus)) = TaskStatusInProgress
			*(dest[8].(**time.Time)) = nil
			*(dest[9].(**time.Time)) = nil
			*(dest[10].(**uuid.UUID)) = nil
			*(dest[11].(**uuid.UUID)) = nil
			*(dest[12].(**time.Time)) = nil
			*(dest[13].(*int)) = 3
			*(dest[14].(*time.Time)) = now
			*(dest[15].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext(tenantUUID.String(), userID.String(), "provider")

	req := &CompleteTaskRequest{}
	resp, err := svc.CompleteTask(ctx, taskID.String(), req)
	if err != nil {
		t.Fatalf("CompleteTask() error = %v", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected task response")
	}
	if resp.Data.Status != TaskStatusCompleted {
		t.Errorf("Status = %v, want %v", resp.Data.Status, TaskStatusCompleted)
	}
	if resp.Data.CompletedBy == nil || *resp.Data.CompletedBy != userID {
		t.Errorf("CompletedBy = %v, want %v", resp.Data.CompletedBy, userID)
	}
	if resp.Data.LockVersion != 4 {
		t.Errorf("LockVersion = %d, want 4", resp.Data.LockVersion)
	}
	if fakeDB.execQuery == "" {
		t.Error("expected update query to be executed")
	}
}

func TestUpdateTask_RaceCondition_409(t *testing.T) {
	tenantUUID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440000")
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	taskID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	now := time.Now()

	callCount := 0
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			callCount++
			*(dest[0].(*uuid.UUID)) = taskID
			*(dest[1].(*uuid.UUID)) = tenantUUID
			*(dest[2].(*uuid.UUID)) = userID
			*(dest[3].(*uuid.UUID)) = userID
			*(dest[4].(*string)) = "Check vitals"
			*(dest[5].(**string)) = &[]string{"Q4h vitals"}[0]
			*(dest[6].(*TaskPriority)) = TaskPriorityMedium
			*(dest[7].(*TaskStatus)) = TaskStatusPending
			*(dest[8].(**time.Time)) = nil
			*(dest[9].(**time.Time)) = nil
			*(dest[10].(**uuid.UUID)) = nil
			*(dest[11].(**uuid.UUID)) = nil
			*(dest[12].(**time.Time)) = nil
			*(dest[13].(*int)) = 1
			*(dest[14].(*time.Time)) = now
			*(dest[15].(*time.Time)) = now
			return nil
		}},
		execResult: fakeExecResult{rowsAffected: 0},
	}
	svc := newTestService(fakeDB)
	ctx := testContext(tenantUUID.String(), userID.String(), "admin")

	status := TaskStatusInProgress
	req := &UpdateTaskRequest{Status: &status}
	_, err := svc.UpdateTask(ctx, taskID.String(), req)
	if err == nil {
		t.Fatal("expected error for stale lock_version")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.FailedPrecondition {
		t.Fatalf("expected Conflict, got %v", err)
	}
}

func TestAdministerMedication_Success(t *testing.T) {
	medID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440003")
	patientID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440002")
	prescriberID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	prescriberName := "Dr. Test"
	now := time.Now()

	callCount := 0
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			callCount++
			*(dest[0].(*uuid.UUID)) = medID
			*(dest[1].(*uuid.UUID)) = patientID
			*(dest[2].(*time.Time)) = now
			*(dest[3].(*string)) = "Paracetamol"
			*(dest[4].(**string)) = &[]string{"Acetaminophen"}[0]
			*(dest[5].(**string)) = &[]string{"500mg"}[0]
			*(dest[6].(**string)) = &[]string{"TID"}[0]
			*(dest[7].(**string)) = &[]string{"oral"}[0]
			*(dest[8].(**int)) = &[]int{7}[0]
			if callCount >= 2 {
				*(dest[9].(*string)) = "administered"
			} else {
				*(dest[9].(*string)) = "active"
			}
			*(dest[10].(**string)) = &[]string{"After meals"}[0]
			*(dest[11].(**uuid.UUID)) = &prescriberID
			*(dest[12].(**string)) = &prescriberName
			*(dest[13].(*time.Time)) = now
			*(dest[14].(*time.Time)) = now
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440005", "fulfillment")

	req := &AdministerMedicationRequest{}
	resp, err := svc.AdministerMedication(ctx, medID.String(), req)
	if err != nil {
		if e, ok := err.(*errs.Error); ok {
			t.Fatalf("AdministerMedication() error code = %v, msg = %s", e.Code, e.Message)
		}
		t.Fatalf("AdministerMedication() error = %T", err)
	}
	if resp == nil || resp.Data == nil {
		t.Fatal("expected medication response")
	}
	if resp.Data.Status != "administered" {
		t.Errorf("Status = %v, want administered", resp.Data.Status)
	}
	if callCount < 2 {
		t.Errorf("expected at least 2 QueryRow calls (fetch + refetch), got %d", callCount)
	}
}
