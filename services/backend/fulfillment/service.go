// Package fulfillment provides the fulfillment queue service implementation.
package fulfillment

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	"backend/tenant"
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
//encore:api method=POST path=/fulfillment-queue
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
//encore:api method=GET path=/fulfillment-queue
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
	args := []interface{}{tenantID}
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
//encore:api method=GET path=/fulfillment-queue/:id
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
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "queue item not found"}
		}
		return nil, err
	}
	return &i, nil
}

// UpdateQueueItemStatus updates the status of a queue item.
//
//encore:api method=PUT path=/fulfillment-queue/:id/status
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
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal interface{}) {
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
