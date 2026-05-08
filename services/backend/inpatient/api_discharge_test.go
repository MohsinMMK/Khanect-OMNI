package inpatient

import (
	"database/sql"
	"testing"

	"github.com/google/uuid"
)

func TestGetDischargeSummary_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	_, err := svc.GetDischargeSummary(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
}

func TestGetDischargeSummary_NotFound(t *testing.T) {
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			return sql.ErrNoRows
		}},
	}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext(uuid.New().String(), uuid.New().String(), "provider")

	_, err := svc.GetDischargeSummary(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error for not found")
	}
}

func TestGetDischargeSummaryHTML_MissingTenant(t *testing.T) {
	fakeDB := &fakeQueryExecutor{}
	svc := newTestInpatientService(fakeDB)
	ctx := testAPIContext("", uuid.New().String(), "provider")

	_, err := svc.GetDischargeSummaryHTML(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
}
