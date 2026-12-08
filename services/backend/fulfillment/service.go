// Package fulfillment provides the fulfillment queue service implementation.
package fulfillment

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	"backend/internal/requestctx"
)

// Service provides fulfillment queue operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbFulfillment = sqldb.NewDatabase("fulfillment", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

func initService() (*Service, error) {
	return &Service{
		db:     dbFulfillment,
		logger: auditlog.NewLogger(dbFulfillment),
	}, nil
}

// CreateQueueItem adds a new item to the fulfillment queue.
//
//encore:api auth method=POST path=/fulfillment-queue
func (s *Service) CreateQueueItem(ctx context.Context, req *CreateQueueItemRequest) (*QueueItem, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	item := &QueueItem{
		ID:        uuid.New(),
		TenantID:  tenantID,
		Type:      FulfillmentType(req.Type),
		Status:    StatusPending,
		Priority:  FulfillmentPriority(req.Priority),
		Quantity:  req.Quantity,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
		CreatedBy: getUserID(ctx),
		UpdatedBy: getUserID(ctx),
	}

	if req.SourceID != nil {
		item.SourceID = req.SourceID
	}
	if req.PatientID != nil {
		pid, err := uuid.Parse(*req.PatientID)
		if err == nil {
			item.PatientID = &pid
		}
	}
	if req.PatientName != nil {
		item.PatientName = req.PatientName
	}
	if req.WardID != nil {
		wid, err := uuid.Parse(*req.WardID)
		if err == nil {
			item.WardID = &wid
		}
	}
	if req.WardName != nil {
		item.WardName = req.WardName
	}
	if req.BedName != nil {
		item.BedName = req.BedName
	}
	if req.InventoryID != nil {
		iid, err := uuid.Parse(*req.InventoryID)
		if err == nil {
			item.InventoryID = &iid
		}
	}
	if req.ItemName != nil {
		item.ItemName = req.ItemName
	}
	if req.SKU != nil {
		item.SKU = req.SKU
	}
	if req.Notes != nil {
		item.Notes = req.Notes
	}

	if err := item.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	_, err = s.db.Exec(ctx, `
		INSERT INTO fulfillment_queue (
			id, tenant_id, type, status, priority, source_id, patient_id, patient_name,
			ward_id, ward_name, bed_name, inventory_id, item_name, sku, quantity, notes,
			assigned_to, created_at, updated_at, created_by, updated_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
	`, item.ID, item.TenantID, item.Type, item.Status, item.Priority, item.SourceID,
		item.PatientID, item.PatientName, item.WardID, item.WardName, item.BedName,
		item.InventoryID, item.ItemName, item.SKU, item.Quantity, item.Notes,
		item.AssignedTo, item.CreatedAt, item.UpdatedAt, item.CreatedBy, item.UpdatedBy)
	if err != nil {
		return nil, fmt.Errorf("failed to create queue item: %w", err)
	}

	s.auditLog(ctx, "FULFILLMENT_QUEUE_ITEM_CREATED", "fulfillment_queue_item", item.ID, nil, item)
	return item, nil
}

// ListQueueItems returns a filtered, paginated list of queue items.
//
//encore:api auth method=GET path=/fulfillment-queue
func (s *Service) ListQueueItems(ctx context.Context, criteria *QueueItemListCriteria) (*QueueItemListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &QueueItemListCriteria{Page: 1, Limit: 50}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, type, status, priority, source_id, patient_id, patient_name,
			ward_id, ward_name, bed_name, inventory_id, item_name, sku, quantity, notes,
			assigned_to, created_at, updated_at, created_by, updated_by
		FROM fulfillment_queue
		WHERE tenant_id = $1
	`
	args := []any{tenantID}
	argN := 1

	if criteria.Type != "" {
		argN++
		query += fmt.Sprintf(" AND type = $%d", argN)
		args = append(args, criteria.Type)
	}
	if criteria.Status != "" {
		argN++
		query += fmt.Sprintf(" AND status = $%d", argN)
		args = append(args, criteria.Status)
	}
	if criteria.Priority != "" {
		argN++
		query += fmt.Sprintf(" AND priority = $%d", argN)
		args = append(args, criteria.Priority)
	}

	query += fmt.Sprintf(" ORDER BY CASE priority WHEN 'stat' THEN 1 WHEN 'urgent' THEN 2 ELSE 3 END, created_at ASC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list queue items: %w", err)
	}
	defer rows.Close()

	var items []QueueItem
	for rows.Next() {
		var i QueueItem
		err := rows.Scan(
			&i.ID, &i.TenantID, &i.Type, &i.Status, &i.Priority, &i.SourceID, &i.PatientID, &i.PatientName,
			&i.WardID, &i.WardName, &i.BedName, &i.InventoryID, &i.ItemName, &i.SKU, &i.Quantity, &i.Notes,
			&i.AssignedTo, &i.CreatedAt, &i.UpdatedAt, &i.CreatedBy, &i.UpdatedBy,
		)
		if err != nil {
			return nil, err
		}
		items = append(items, i)
	}

	var total int
	err = s.db.QueryRow(ctx, "SELECT COUNT(*) FROM fulfillment_queue WHERE tenant_id = $1", tenantID).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &QueueItemListResponse{
		Data:       items,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// GetQueueItem retrieves a queue item by ID.
//
//encore:api auth method=GET path=/fulfillment-queue/:id
func (s *Service) GetQueueItem(ctx context.Context, id string) (*QueueItem, error) {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid queue item ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	var i QueueItem
	err = s.db.QueryRow(ctx, `
		SELECT id, tenant_id, type, status, priority, source_id, patient_id, patient_name,
			ward_id, ward_name, bed_name, inventory_id, item_name, sku, quantity, notes,
			assigned_to, created_at, updated_at, created_by, updated_by
		FROM fulfillment_queue
		WHERE id = $1 AND tenant_id = $2
	`, itemID, tenantID).Scan(
		&i.ID, &i.TenantID, &i.Type, &i.Status, &i.Priority, &i.SourceID, &i.PatientID, &i.PatientName,
		&i.WardID, &i.WardName, &i.BedName, &i.InventoryID, &i.ItemName, &i.SKU, &i.Quantity, &i.Notes,
		&i.AssignedTo, &i.CreatedAt, &i.UpdatedAt, &i.CreatedBy, &i.UpdatedBy,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "queue item not found"}
		}
		return nil, err
	}
	return &i, nil
}

// UpdateQueueItemStatus updates the status of a queue item.
//
//encore:api auth method=PUT path=/fulfillment-queue/:id/status
func (s *Service) UpdateQueueItemStatus(ctx context.Context, id string, req *UpdateQueueItemStatusRequest) (*QueueItem, error) {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid queue item ID"}
	}

	if !IsValidFulfillmentStatus(req.Status) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid status"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.GetQueueItem(ctx, id)
	if err != nil {
		return nil, err
	}

	// Guard invalid transitions from terminal states
	if old.Status == StatusCompleted && req.Status != string(StatusCompleted) {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "cannot transition from completed status"}
	}
	if old.Status == StatusCancelled && req.Status != string(StatusCancelled) {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "cannot transition from cancelled status"}
	}

	now := time.Now()
	userID := getUserID(ctx)

	_, err = s.db.Exec(ctx,
		"UPDATE fulfillment_queue SET status = $1, updated_at = $2, updated_by = $3 WHERE id = $4 AND tenant_id = $5",
		req.Status, now, userID, itemID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update queue item status: %w", err)
	}

	updated := *old
	updated.Status = FulfillmentStatus(req.Status)
	updated.UpdatedAt = now
	updated.UpdatedBy = userID

	s.auditLog(ctx, "FULFILLMENT_QUEUE_STATUS_UPDATED", "fulfillment_queue_item", itemID, old, &updated)
	return &updated, nil
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	return requestctx.RequireTenantUUID(ctx)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal any) {
	if s.logger == nil {
		return
	}
	if oldVal == nil && newVal != nil {
		s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
	} else if oldVal != nil && newVal == nil {
		s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
	} else {
		s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
	}
}

// ---- Lab API Endpoints ----

// CreateLabOrder creates a new lab order in the fulfillment queue.
//
//encore:api auth method=POST path=/fulfillment-queue/lab
func (s *Service) CreateLabOrder(ctx context.Context, req *CreateLabOrderRequest) (*QueueItem, error) {
	if err := req.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patientID, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	now := time.Now()
	userID := getUserID(ctx)

	// Determine fulfillment type from panel name heuristic, default to lab
	ft := TypeLab
	if req.PanelName != "" {
		// diagnostic panels: X-ray, MRI, CT, ultrasound
		lower := req.PanelName
		if len(lower) >= 3 {
			// simple check - could be expanded
			_ = lower
		}
	}

	item := &QueueItem{
		ID:        uuid.New(),
		TenantID:  tenantID,
		Type:      ft,
		Status:    StatusPending,
		Priority:  FulfillmentPriority(req.Priority),
		PatientID: &patientID,
		Quantity:  1,
		CreatedAt: now,
		UpdatedAt: now,
		CreatedBy: userID,
		UpdatedBy: userID,
	}

	item.PatientName = &req.PatientName
	if req.PanelName != "" {
		item.PanelName = &req.PanelName
	}
	if req.Notes != nil {
		item.Notes = req.Notes
	}
	if req.WardID != nil {
		wid, err := uuid.Parse(*req.WardID)
		if err == nil {
			item.WardID = &wid
		}
	}
	if req.WardName != nil {
		item.WardName = req.WardName
	}
	if req.BedName != nil {
		item.BedName = req.BedName
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	// Insert fulfillment queue item
	_, err = tx.Exec(ctx, `
		INSERT INTO fulfillment_queue (
			id, tenant_id, type, status, priority, patient_id, patient_name,
			ward_id, ward_name, bed_name, quantity, notes, panel_name,
			created_at, updated_at, created_by, updated_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
	`, item.ID, item.TenantID, item.Type, item.Status, item.Priority,
		item.PatientID, item.PatientName, item.WardID, item.WardName, item.BedName,
		item.Quantity, item.Notes, item.PanelName, item.CreatedAt, item.UpdatedAt, item.CreatedBy, item.UpdatedBy)
	if err != nil {
		return nil, fmt.Errorf("failed to create lab order: %w", err)
	}

	// If panel ID provided, create result rows for each test in the panel
	if req.PanelID != nil {
		panelID, err := uuid.Parse(*req.PanelID)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid panel_id"}
		}

		// Panels are either the caller's own or the shared system panels.
		// Never resolve another tenant's panel or panel tests by ID.
		var panelVisible bool
		if err := tx.QueryRow(ctx, `
			SELECT EXISTS (
				SELECT 1 FROM lab_panels
				WHERE id = $1 AND (tenant_id = $2 OR tenant_id = $3)
			)
		`, panelID, tenantID, systemLabPanelTenantID).Scan(&panelVisible); err != nil {
			return nil, fmt.Errorf("failed to check lab panel: %w", err)
		}
		if !panelVisible {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid panel_id"}
		}

		rows, err := tx.Query(ctx, `
			SELECT id, test_name, test_code, unit, reference_range
			FROM lab_panel_tests
			WHERE panel_id = $1 AND (tenant_id = $2 OR tenant_id = $3)
			ORDER BY sort_order ASC
		`, panelID, tenantID, systemLabPanelTenantID)
		if err != nil {
			return nil, fmt.Errorf("failed to fetch panel tests: %w", err)
		}

		type panelTest struct {
			id       uuid.UUID
			name     string
			code     *string
			unit     *string
			refRange *string
		}
		var tests []panelTest
		for rows.Next() {
			var pt panelTest
			err := rows.Scan(&pt.id, &pt.name, &pt.code, &pt.unit, &pt.refRange)
			if err != nil {
				rows.Close()
				return nil, fmt.Errorf("failed to scan panel test: %w", err)
			}
			tests = append(tests, pt)
		}
		rows.Close()

		var testCount int
		for _, pt := range tests {
			resultID := uuid.New()
			_, err = tx.Exec(ctx, `
				INSERT INTO lab_results (
					id, tenant_id, fulfillment_item_id, patient_id, test_name, test_code,
					unit, reference_range, created_at, updated_at
				) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
			`, resultID, tenantID, item.ID, patientID, pt.name, pt.code, pt.unit, pt.refRange, now, now)
			if err != nil {
				return nil, fmt.Errorf("failed to create lab result row: %w", err)
			}
			testCount++
		}

		// Update test count on queue item
		_, err = tx.Exec(ctx,
			"UPDATE fulfillment_queue SET test_count = $1 WHERE id = $2 AND tenant_id = $3",
			testCount, item.ID, tenantID)
		if err != nil {
			return nil, fmt.Errorf("failed to update test count: %w", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit transaction: %w", err)
	}

	s.auditLog(ctx, "LAB_ORDER_CREATED", "fulfillment_queue_item", item.ID, nil, item)
	return item, nil
}

// EnterLabResult updates a single lab result with entered values.
//
//encore:api auth method=PUT path=/lab-results/:id
func (s *Service) EnterLabResult(ctx context.Context, id string, req *EnterLabResultRequest) (*LabResult, error) {
	if err := req.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	resultID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid result ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	now := time.Now()

	// Verify result exists and belongs to tenant
	var exists bool
	err = s.db.QueryRow(ctx,
		"SELECT true FROM lab_results WHERE id = $1 AND tenant_id = $2",
		resultID, tenantID).Scan(&exists)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "lab result not found"}
		}
		return nil, err
	}

	_, err = s.db.Exec(ctx, `
		UPDATE lab_results SET
			value = $1,
			unit = $2,
			reference_range = $3,
			flag = $4,
			notes = $5,
			entered_by = $6,
			entered_at = $7,
			updated_at = $7
		WHERE id = $8 AND tenant_id = $9
	`, req.Value, req.Unit, req.ReferenceRange, req.Flag, req.Notes, userID, now, resultID, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to update lab result: %w", err)
	}

	var result LabResult
	err = s.db.QueryRow(ctx, `
		SELECT id, tenant_id, fulfillment_item_id, patient_id, test_name, test_code,
			value, unit, reference_range, flag, entered_by, entered_at,
			approved_by, approved_at, notes, created_at, updated_at
		FROM lab_results
		WHERE id = $1 AND tenant_id = $2
	`, resultID, tenantID).Scan(
		&result.ID, &result.TenantID, &result.FulfillmentItemID, &result.PatientID,
		&result.TestName, &result.TestCode, &result.Value, &result.Unit,
		&result.ReferenceRange, &result.Flag, &result.EnteredBy, &result.EnteredAt,
		&result.ApprovedBy, &result.ApprovedAt, &result.Notes, &result.CreatedAt, &result.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}

	s.auditLog(ctx, "LAB_RESULT_ENTERED", "lab_result", resultID, nil, &result)
	return &result, nil
}

// ApproveLabResults approves all results for a lab order and marks it completed.
//
//encore:api auth method=POST path=/fulfillment-queue/lab/:id/approve
func (s *Service) ApproveLabResults(ctx context.Context, id string, req *ApproveLabResultsRequest) (*QueueItem, error) {
	if err := req.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid fulfillment item ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	now := time.Now()

	// Verify item exists and is a lab order
	var itemType string
	err = s.db.QueryRow(ctx,
		"SELECT type FROM fulfillment_queue WHERE id = $1 AND tenant_id = $2",
		itemID, tenantID).Scan(&itemType)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "lab order not found"}
		}
		return nil, err
	}
	if itemType != string(TypeLab) && itemType != string(TypeDiagnostic) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "item is not a lab order"}
	}

	// Approve all results
	_, err = s.db.Exec(ctx, `
		UPDATE lab_results SET
			approved_by = $1,
			approved_at = $2,
			updated_at = $2
		WHERE fulfillment_item_id = $3 AND tenant_id = $4
	`, userID, now, itemID, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to approve lab results: %w", err)
	}

	// Update queue item status
	_, err = s.db.Exec(ctx,
		"UPDATE fulfillment_queue SET status = $1, updated_at = $2, updated_by = $3 WHERE id = $4 AND tenant_id = $5",
		StatusCompleted, now, userID, itemID, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to update lab order status: %w", err)
	}

	item, err := s.GetQueueItem(ctx, id)
	if err != nil {
		return nil, err
	}

	s.auditLog(ctx, "LAB_RESULTS_APPROVED", "fulfillment_queue_item", itemID, nil, item)
	return item, nil
}

// ListLabResultsForPatient returns approved lab results grouped by order for a patient.
//
//encore:api auth method=GET path=/patients/:id/lab-results
func (s *Service) ListLabResultsForPatient(ctx context.Context, id string) (*PatientLabResultsResponse, error) {
	patientID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Fetch all approved results for patient
	rows, err := s.db.Query(ctx, `
		SELECT lr.id, lr.tenant_id, lr.fulfillment_item_id, lr.patient_id, lr.test_name, lr.test_code,
			lr.value, lr.unit, lr.reference_range, lr.flag, lr.entered_by, lr.entered_at,
			lr.approved_by, lr.approved_at, lr.notes, lr.created_at, lr.updated_at,
			fq.status, fq.panel_name, fq.created_at
		FROM lab_results lr
		JOIN fulfillment_queue fq ON fq.id = lr.fulfillment_item_id
		WHERE lr.patient_id = $1 AND lr.tenant_id = $2 AND lr.approved_at IS NOT NULL
		ORDER BY fq.created_at DESC, lr.id ASC
	`, patientID, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to list lab results: %w", err)
	}
	defer rows.Close()

	orderMap := make(map[uuid.UUID]*LabResultsByOrder)
	for rows.Next() {
		var r LabResult
		var orderStatus, panelName string
		var orderCreatedAt time.Time
		err := rows.Scan(
			&r.ID, &r.TenantID, &r.FulfillmentItemID, &r.PatientID,
			&r.TestName, &r.TestCode, &r.Value, &r.Unit,
			&r.ReferenceRange, &r.Flag, &r.EnteredBy, &r.EnteredAt,
			&r.ApprovedBy, &r.ApprovedAt, &r.Notes, &r.CreatedAt, &r.UpdatedAt,
			&orderStatus, &panelName, &orderCreatedAt,
		)
		if err != nil {
			return nil, err
		}

		order, ok := orderMap[r.FulfillmentItemID]
		if !ok {
			order = &LabResultsByOrder{
				FulfillmentItemID: r.FulfillmentItemID,
				PanelName:         panelName,
				Status:            orderStatus,
				CreatedAt:         orderCreatedAt,
				Results:           []LabResult{},
			}
			orderMap[r.FulfillmentItemID] = order
		}
		order.Results = append(order.Results, r)
	}

	var orders []LabResultsByOrder
	for _, order := range orderMap {
		orders = append(orders, *order)
	}

	// Sort orders by created_at desc
	for i := 0; i < len(orders)-1; i++ {
		for j := i + 1; j < len(orders); j++ {
			if orders[i].CreatedAt.Before(orders[j].CreatedAt) {
				orders[i], orders[j] = orders[j], orders[i]
			}
		}
	}

	s.auditLog(ctx, "LAB_RESULTS_VIEWED", "lab_results", patientID, nil, nil)
	return &PatientLabResultsResponse{Orders: orders}, nil
}

// systemLabPanelTenantID owns the shared lab panels seeded for every tenant
// (migrations/003_lab_panels_seed.up.sql); it mirrors the RLS policies.
const systemLabPanelTenantID = "00000000-0000-0000-0000-000000000001"

// ListLabPanels returns all lab panels with their tests.
//
//encore:api auth method=GET path=/lab-panels
func (s *Service) ListLabPanels(ctx context.Context) (*LabPanelListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Fetch panels
	panelRows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, name, description, created_at
		FROM lab_panels
		WHERE tenant_id = $1 OR tenant_id = $2
		ORDER BY name ASC
	`, tenantID, systemLabPanelTenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to list lab panels: %w", err)
	}
	defer panelRows.Close()

	var panels []LabPanel
	panelMap := make(map[uuid.UUID]*LabPanel)
	for panelRows.Next() {
		var p LabPanel
		err := panelRows.Scan(&p.ID, &p.TenantID, &p.Name, &p.Description, &p.CreatedAt)
		if err != nil {
			return nil, err
		}
		p.Tests = []LabPanelTest{}
		panels = append(panels, p)
		panelMap[p.ID] = &panels[len(panels)-1]
	}

	// Fetch tests for all panels
	testRows, err := s.db.Query(ctx, `
		SELECT id, panel_id, tenant_id, test_name, test_code, unit, reference_range, sort_order
		FROM lab_panel_tests
		WHERE tenant_id = $1 OR tenant_id = $2
		ORDER BY panel_id ASC, sort_order ASC
	`, tenantID, systemLabPanelTenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to list lab panel tests: %w", err)
	}
	defer testRows.Close()

	for testRows.Next() {
		var t LabPanelTest
		err := testRows.Scan(&t.ID, &t.PanelID, &t.TenantID, &t.TestName, &t.TestCode, &t.Unit, &t.ReferenceRange, &t.SortOrder)
		if err != nil {
			return nil, err
		}
		if panel, ok := panelMap[t.PanelID]; ok {
			panel.Tests = append(panel.Tests, t)
		}
	}

	return &LabPanelListResponse{Panels: panels}, nil
}

// ListLabResultsForOrder returns all lab results for a specific fulfillment item.
//
//encore:api auth method=GET path=/lab-results/by-order/:id
func (s *Service) ListLabResultsForOrder(ctx context.Context, id string) (*LabResultListResponse, error) {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid fulfillment item ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, fulfillment_item_id, patient_id, test_name, test_code,
			value, unit, reference_range, flag, entered_by, entered_at,
			approved_by, approved_at, notes, created_at, updated_at
		FROM lab_results
		WHERE fulfillment_item_id = $1 AND tenant_id = $2
		ORDER BY id ASC
	`, itemID, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to list lab results: %w", err)
	}
	defer rows.Close()

	var results []LabResult
	for rows.Next() {
		var r LabResult
		err := rows.Scan(
			&r.ID, &r.TenantID, &r.FulfillmentItemID, &r.PatientID,
			&r.TestName, &r.TestCode, &r.Value, &r.Unit,
			&r.ReferenceRange, &r.Flag, &r.EnteredBy, &r.EnteredAt,
			&r.ApprovedBy, &r.ApprovedAt, &r.Notes, &r.CreatedAt, &r.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		results = append(results, r)
	}

	s.auditLog(ctx, "LAB_RESULTS_VIEWED", "lab_results", itemID, nil, nil)
	return &LabResultListResponse{Results: results}, nil
}
