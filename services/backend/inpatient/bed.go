package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/rbac"
)

// ListBeds lists all beds for a tenant, optionally filtered by ward.
//
//encore:api method=GET path=/inpatient/beds auth
func (s *Service) ListBeds(ctx context.Context, criteria *BedListCriteria) (*BedListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermBedView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	var rows *sqldb.Rows
	if criteria != nil && criteria.WardID != "" {
		wardID, parseErr := uuid.Parse(criteria.WardID)
		if parseErr != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid ward_id"}
		}
		rows, err = s.db.Query(ctx,
			`SELECT id, ward_id, bed_number, status, patient_id, created_at, updated_at FROM beds WHERE tenant_id = $1 AND ward_id = $2 ORDER BY bed_number`,
			tenantID, wardID)
	} else {
		rows, err = s.db.Query(ctx,
			`SELECT id, ward_id, bed_number, status, patient_id, created_at, updated_at FROM beds WHERE tenant_id = $1 ORDER BY bed_number`,
			tenantID)
	}
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list beds"}
	}
	defer rows.Close()

	var beds []Bed
	for rows.Next() {
		var b Bed
		var patientID sql.NullString
		err := rows.Scan(&b.ID, &b.WardID, &b.BedNumber, &b.Status, &patientID, &b.CreatedAt, &b.UpdatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan bed"}
		}
		b.TenantID = tenantID
		if patientID.Valid {
			pid, _ := uuid.Parse(patientID.String)
			b.PatientID = &pid
		}
		beds = append(beds, b)
	}

	return &BedListResponse{Data: beds}, nil
}

// UpdateBedStatus updates the status of a bed.
//
//encore:api method=PATCH path=/inpatient/beds/:id/status auth
func (s *Service) UpdateBedStatus(ctx context.Context, id string, req *UpdateBedStatusRequest) (*BedResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermBedUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	bedID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid bed ID"}
	}

	if err := req.Status.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	// Reject direct transition to occupied (admission endpoint handles that)
	if req.Status == BedStatusOccupied {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "use the admission endpoint to occupy a bed"}
	}

	var current Bed
	var patientID sql.NullString
	err = s.db.QueryRow(ctx,
		`SELECT id, ward_id, bed_number, status, patient_id, created_at, updated_at FROM beds WHERE id = $1 AND tenant_id = $2`,
		bedID, tenantID).Scan(&current.ID, &current.WardID, &current.BedNumber, &current.Status, &patientID, &current.CreatedAt, &current.UpdatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "bed not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get bed"}
	}
	current.TenantID = tenantID
	if patientID.Valid {
		pid, _ := uuid.Parse(patientID.String)
		current.PatientID = &pid
	}

	// Reject if current status is occupied (must discharge first)
	if current.Status == BedStatusOccupied {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "bed is occupied; must discharge first"}
	}

	_, err = s.db.Exec(ctx,
		`UPDATE beds SET status = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3`,
		string(req.Status), bedID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update bed status"}
	}

	updated := current
	updated.Status = req.Status
	updated.UpdatedAt = s.now()

	s.auditLog(ctx, "BED_STATUS_UPDATED", "bed", bedID, &current, &updated)
	return &BedResponse{Data: &updated}, nil
}

func (s *Service) now() time.Time {
	return time.Now()
}
