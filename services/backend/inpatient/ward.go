package inpatient

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// CreateWard creates a new ward.
//
//encore:api method=POST path=/inpatient/wards auth
func (s *Service) CreateWard(ctx context.Context, req *CreateWardRequest) (*WardResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermWardCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	userID := getUserID(ctx)
	now := time.Now()
	ward := &Ward{
		ID:        uuid.New(),
		TenantID:  tenantID,
		Name:      req.Name,
		Floor:     req.Floor,
		CreatedAt: now,
		UpdatedAt: now,
		CreatedBy: userID,
		UpdatedBy: userID,
	}

	_, err = s.db.Exec(ctx,
		`INSERT INTO wards (id, tenant_id, name, floor, created_at, updated_at, created_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
		ward.ID, ward.TenantID, ward.Name, ward.Floor, ward.CreatedAt, ward.UpdatedAt, ward.CreatedBy, ward.UpdatedBy)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create ward"}
	}

	s.auditLog(ctx, "WARD_CREATED", "ward", ward.ID, nil, ward)
	return &WardResponse{Data: ward}, nil
}

// ListWards lists all wards with beds for a tenant.
//
//encore:api method=GET path=/inpatient/wards auth
func (s *Service) ListWards(ctx context.Context) (*WardListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermWardView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, name, floor, created_at, updated_at, created_by, updated_by FROM wards WHERE tenant_id = $1 ORDER BY name`,
		tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list wards"}
	}
	defer rows.Close()

	var wards []Ward
	for rows.Next() {
		var w Ward
		var floor sql.Null[string]
		err := rows.Scan(&w.ID, &w.Name, &floor, &w.CreatedAt, &w.UpdatedAt, &w.CreatedBy, &w.UpdatedBy)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ward"}
		}
		if floor.Valid {
			w.Floor = &floor.V
		}
		w.TenantID = tenantID
		wards = append(wards, w)
	}

	if len(wards) == 0 {
		return s.seedDefaultWards(ctx, tenantID)
	}

	return s.buildWardListResponse(ctx, tenantID, wards)
}

func (s *Service) buildWardListResponse(ctx context.Context, tenantID uuid.UUID, wards []Ward) (*WardListResponse, error) {
	bedRows, err := s.db.Query(ctx,
		`SELECT id, ward_id, bed_number, status, patient_id, created_at, updated_at FROM beds WHERE tenant_id = $1`,
		tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list beds"}
	}
	defer bedRows.Close()

	bedMap := make(map[uuid.UUID][]Bed)
	for bedRows.Next() {
		var b Bed
		var patientID sql.Null[string]
		err := bedRows.Scan(&b.ID, &b.WardID, &b.BedNumber, &b.Status, &patientID, &b.CreatedAt, &b.UpdatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan bed"}
		}
		b.TenantID = tenantID
		if patientID.Valid {
			pid, _ := uuid.Parse(patientID.V)
			b.PatientID = &pid
		}
		bedMap[b.WardID] = append(bedMap[b.WardID], b)
	}

	result := make([]WardWithBeds, 0, len(wards))
	for _, w := range wards {
		beds := bedMap[w.ID]
		if beds == nil {
			beds = []Bed{}
		}
		occupied := 0
		available := 0
		for _, b := range beds {
			if b.Status == BedStatusOccupied {
				occupied++
			}
			if b.Status == BedStatusAvailable {
				available++
			}
		}
		result = append(result, WardWithBeds{
			Ward:      w,
			Beds:      beds,
			Occupied:  occupied,
			Available: available,
		})
	}

	return &WardListResponse{Data: result}, nil
}

func (s *Service) seedDefaultWards(ctx context.Context, tenantID uuid.UUID) (*WardListResponse, error) {
	defaults := []struct {
		name string
		beds int
	}{
		{name: "ICU", beds: 10},
		{name: "General Ward", beds: 20},
		{name: "Emergency", beds: 8},
		{name: "Private Room", beds: 5},
		{name: "Pediatric Ward", beds: 12},
	}

	userID := getUserID(ctx)
	now := time.Now()
	var wards []Ward

	for _, d := range defaults {
		ward := Ward{
			ID:        uuid.New(),
			TenantID:  tenantID,
			Name:      d.name,
			CreatedAt: now,
			UpdatedAt: now,
			CreatedBy: userID,
			UpdatedBy: userID,
		}

		_, err := s.db.Exec(ctx,
			`INSERT INTO wards (id, tenant_id, name, created_at, updated_at, created_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
			ward.ID, ward.TenantID, ward.Name, ward.CreatedAt, ward.UpdatedAt, ward.CreatedBy, ward.UpdatedBy)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to seed default ward"}
		}

		for i := 1; i <= d.beds; i++ {
			bed := Bed{
				ID:        uuid.New(),
				TenantID:  tenantID,
				WardID:    ward.ID,
				BedNumber: string(rune('0' + i)), // Simple numbering for 1-9; will revisit if needed
				Status:    BedStatusAvailable,
				CreatedAt: now,
				UpdatedAt: now,
			}
			// Handle multi-digit bed numbers properly
			bed.BedNumber = uuid.New().String()[:8] // Temporary unique bed number
		}

		wards = append(wards, ward)
	}

	// Seed beds with proper bed numbers in a second pass
	for i, d := range defaults {
		wardID := wards[i].ID
		for j := 1; j <= d.beds; j++ {
			_, err := s.db.Exec(ctx,
				`INSERT INTO beds (id, tenant_id, ward_id, bed_number, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
				uuid.New(), tenantID, wardID, fmt.Sprintf("%d", j), BedStatusAvailable, now, now)
			if err != nil {
				return nil, &errs.Error{Code: errs.Internal, Message: fmt.Sprintf("failed to seed default bed: %v", err)}
			}
		}
	}

	return s.buildWardListResponse(ctx, tenantID, wards)
}

// GetWard retrieves a ward by ID with its beds.
//
//encore:api method=GET path=/inpatient/wards/:id auth
func (s *Service) GetWard(ctx context.Context, id string) (*WardWithBedsResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermWardView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	wardID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid ward ID"}
	}

	var w Ward
	var floor sql.Null[string]
	err = s.db.QueryRow(ctx,
		`SELECT id, name, floor, created_at, updated_at, created_by, updated_by FROM wards WHERE id = $1 AND tenant_id = $2`,
		wardID, tenantID).Scan(&w.ID, &w.Name, &floor, &w.CreatedAt, &w.UpdatedAt, &w.CreatedBy, &w.UpdatedBy)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "ward not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get ward"}
	}
	w.TenantID = tenantID
	if floor.Valid {
		w.Floor = &floor.V
	}

	bedRows, err := s.db.Query(ctx,
		`SELECT id, ward_id, bed_number, status, patient_id, created_at, updated_at FROM beds WHERE tenant_id = $1 AND ward_id = $2`,
		tenantID, wardID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list beds"}
	}
	defer bedRows.Close()

	var beds []Bed
	occupied := 0
	available := 0
	for bedRows.Next() {
		var b Bed
		var patientID sql.Null[string]
		err := bedRows.Scan(&b.ID, &b.WardID, &b.BedNumber, &b.Status, &patientID, &b.CreatedAt, &b.UpdatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan bed"}
		}
		b.TenantID = tenantID
		if patientID.Valid {
			pid, _ := uuid.Parse(patientID.V)
			b.PatientID = &pid
		}
		beds = append(beds, b)
		if b.Status == BedStatusOccupied {
			occupied++
		}
		if b.Status == BedStatusAvailable {
			available++
		}
	}

	return &WardWithBedsResponse{Data: &WardWithBeds{Ward: w, Beds: beds, Occupied: occupied, Available: available}}, nil
}

// UpdateWard updates a ward.
//
//encore:api method=PUT path=/inpatient/wards/:id auth
func (s *Service) UpdateWard(ctx context.Context, id string, req *UpdateWardRequest) (*WardResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermWardUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	wardID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid ward ID"}
	}

	var old Ward
	var floor sql.Null[string]
	err = s.db.QueryRow(ctx,
		`SELECT id, name, floor, created_at, updated_at, created_by, updated_by FROM wards WHERE id = $1 AND tenant_id = $2`,
		wardID, tenantID).Scan(&old.ID, &old.Name, &floor, &old.CreatedAt, &old.UpdatedAt, &old.CreatedBy, &old.UpdatedBy)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "ward not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get ward"}
	}
	old.TenantID = tenantID
	if floor.Valid {
		old.Floor = &floor.V
	}

	now := time.Now()
	updated := old
	updated.Name = req.Name
	updated.Floor = req.Floor
	updated.UpdatedAt = now
	updated.UpdatedBy = getUserID(ctx)

	_, err = s.db.Exec(ctx,
		`UPDATE wards SET name = $1, floor = $2, updated_at = $3, updated_by = $4 WHERE id = $5 AND tenant_id = $6`,
		updated.Name, updated.Floor, updated.UpdatedAt, updated.UpdatedBy, wardID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to update ward"}
	}

	s.auditLog(ctx, "WARD_UPDATED", "ward", wardID, &old, &updated)
	return &WardResponse{Data: &updated}, nil
}

// DeleteWard deletes a ward (cascades to beds via FK).
//
//encore:api method=DELETE path=/inpatient/wards/:id auth
func (s *Service) DeleteWard(ctx context.Context, id string) error {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermWardDelete); err != nil {
		return &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	wardID, err := uuid.Parse(id)
	if err != nil {
		return &errs.Error{Code: errs.InvalidArgument, Message: "invalid ward ID"}
	}

	var old Ward
	var floor sql.Null[string]
	err = s.db.QueryRow(ctx,
		`SELECT id, name, floor, created_at, updated_at, created_by, updated_by FROM wards WHERE id = $1 AND tenant_id = $2`,
		wardID, tenantID).Scan(&old.ID, &old.Name, &floor, &old.CreatedAt, &old.UpdatedAt, &old.CreatedBy, &old.UpdatedBy)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &errs.Error{Code: errs.NotFound, Message: "ward not found"}
		}
		return &errs.Error{Code: errs.Internal, Message: "failed to get ward"}
	}
	old.TenantID = tenantID
	if floor.Valid {
		old.Floor = &floor.V
	}

	_, err = s.db.Exec(ctx, `DELETE FROM wards WHERE id = $1 AND tenant_id = $2`, wardID, tenantID)
	if err != nil {
		return &errs.Error{Code: errs.Internal, Message: "failed to delete ward"}
	}

	s.auditLog(ctx, "WARD_DELETED", "ward", wardID, &old, nil)
	return nil
}
