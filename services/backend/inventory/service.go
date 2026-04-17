// Package inventory provides the inventory service implementation.
package inventory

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
	"backend/idempotency"
	"backend/tenant"
)

// Service provides inventory operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbInventory = sqldb.NewDatabase("inventory", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the inventory service with its database.
func initService() (*Service, error) {
	return &Service{
		db:     dbInventory,
		logger: auditlog.NewLogger(dbInventory),
	}, nil
}

// CreateInventoryItem creates a new inventory item with initial stock.
//
//encore:api method=POST path=/inventory
func (s *Service) CreateInventoryItem(ctx context.Context, req *CreateInventoryItemRequest) (*InventoryItem, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Check idempotency key (if provided in header)
	idempotencyKey := getIdempotencyKey(ctx)
	if idempotencyKey != "" {
		// Validate key format
		if err := idempotency.ValidateKey(idempotencyKey); err != nil {
			return nil, err
		}

		// Check for existing item with this key
		existing, err := s.findByIdempotencyKey(ctx, tenantID, idempotencyKey)
		if err == nil && existing != nil {
			return existing, nil // Return existing item
		}
	}

	item := &InventoryItem{
		ID:              uuid.New(),
		TenantID:        tenantID,
		Name:            req.Name,
		SKU:             req.SKU,
		Category:        req.Category,
		Description:     req.Description,
		Quantity:        req.InitialQuantity,
		Unit:            req.Unit,
		ReorderPoint:    req.ReorderPoint,
		ReorderQuantity: req.ReorderQuantity,
		Location:        req.Location,
		Status:          StatusActive,
		UnitCost:        req.UnitCost,
		SupplierID:      req.SupplierID,
		SupplierName:    req.SupplierName,
		ExpiryDate:      req.ExpiryDate,
		BatchNumber:     req.BatchNumber,
		IsActive:        true,
		CreatedAt:       time.Now(),
		UpdatedAt:       time.Now(),
		CreatedBy:       getUserID(ctx),
		UpdatedBy:       getUserID(ctx),
	}

	if err := item.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	// Check SKU uniqueness within tenant
	if exists, err := s.skuExists(ctx, tenantID, req.SKU); err != nil || exists {
		if exists {
			return nil, &errs.Error{Code: errs.AlreadyExists, Message: "SKU already exists for this tenant"}
		}
		return nil, fmt.Errorf("failed to check SKU uniqueness: %w", err)
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	// Insert inventory item
	query := `
		INSERT INTO inventory (
			id, tenant_id, name, sku, category, description, quantity, unit,
			reorder_point, reorder_quantity, location, status, unit_cost,
			supplier_id, supplier_name, expiry_date, batch_number, is_active,
			created_at, updated_at, created_by, updated_by, idempotency_key
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)
	`
	_, err = tx.Exec(ctx, query,
		item.ID, item.TenantID, item.Name, item.SKU, item.Category, item.Description,
		item.Quantity, item.Unit, item.ReorderPoint, item.ReorderQuantity,
		item.Location, item.Status, item.UnitCost, item.SupplierID, item.SupplierName,
		item.ExpiryDate, item.BatchNumber, item.IsActive,
		item.CreatedAt, item.UpdatedAt, item.CreatedBy, item.UpdatedBy, idempotencyKey,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create inventory item: %w", err)
	}

	// Create initial stock adjustment record
	if req.InitialQuantity > 0 {
		adjustment := &StockAdjustment{
			ID:          uuid.New(),
			TenantID:    tenantID,
			InventoryID: item.ID,
			PreviousQty: 0,
			NewQty:      req.InitialQuantity,
			Difference:  req.InitialQuantity,
			Reason:      AdjustmentReasonInitial,
			CreatedAt:   time.Now(),
			CreatedBy:   getUserID(ctx),
		}
		_, err = tx.Exec(ctx, `
			INSERT INTO stock_adjustments (
				id, tenant_id, inventory_id, previous_quantity, new_quantity,
				difference, reason, created_at, created_by
			) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
		`, adjustment.ID, adjustment.TenantID, adjustment.InventoryID,
			adjustment.PreviousQty, adjustment.NewQty, adjustment.Difference,
			adjustment.Reason, adjustment.CreatedAt, adjustment.CreatedBy)
		if err != nil {
			return nil, fmt.Errorf("failed to create initial adjustment: %w", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit: %w", err)
	}

	s.auditLog(ctx, "INVENTORY_ITEM_CREATED", "inventory_item", item.ID, nil, item)

	// Check if reorder alert needed
	if item.NeedsReorder() {
		s.createReorderAlert(ctx, item)
	}

	return item, nil
}

// GetInventoryItem retrieves an inventory item by ID.
//
//encore:api method=GET path=/inventory/:id
func (s *Service) GetInventoryItem(ctx context.Context, id string) (*InventoryItem, error) {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid inventory ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	item, err := s.getByID(ctx, tenantID, itemID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "inventory item not found"}
		}
		return nil, err
	}
	return item, nil
}

// UpdateInventoryItem updates an inventory item (does not change quantity).
//
//encore:api method=PUT path=/inventory/:id
func (s *Service) UpdateInventoryItem(ctx context.Context, id string, req *UpdateInventoryItemRequest) (*InventoryItem, error) {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid inventory ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.getByID(ctx, tenantID, itemID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "inventory item not found"}
		}
		return nil, err
	}

	updated := *old
	if req.Name != nil {
		updated.Name = *req.Name
	}
	if req.Category != nil {
		updated.Category = *req.Category
	}
	if req.Description != nil {
		updated.Description = req.Description
	}
	if req.Unit != nil {
		updated.Unit = *req.Unit
	}
	if req.ReorderPoint != nil {
		updated.ReorderPoint = *req.ReorderPoint
	}
	if req.ReorderQuantity != nil {
		updated.ReorderQuantity = *req.ReorderQuantity
	}
	if req.Location != nil {
		updated.Location = *req.Location
	}
	if req.UnitCost != nil {
		updated.UnitCost = req.UnitCost
	}
	if req.SupplierID != nil {
		updated.SupplierID = req.SupplierID
	}
	if req.SupplierName != nil {
		updated.SupplierName = req.SupplierName
	}
	if req.Status != nil {
		if !IsValidStatus(*req.Status) {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid status"}
		}
		updated.Status = InventoryStatus(*req.Status)
	}
	updated.UpdatedAt = time.Now()
	updated.UpdatedBy = getUserID(ctx)

	if err := updated.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	query := `
		UPDATE inventory SET
			name=$1, category=$2, description=$3, unit=$4,
			reorder_point=$5, reorder_quantity=$6, location=$7,
			unit_cost=$8, supplier_id=$9, supplier_name=$10,
			status=$11, updated_at=$12, updated_by=$13
		WHERE id=$14 AND tenant_id=$15
	`
	_, err = s.db.Exec(ctx, query,
		updated.Name, updated.Category, updated.Description, updated.Unit,
		updated.ReorderPoint, updated.ReorderQuantity, updated.Location,
		updated.UnitCost, updated.SupplierID, updated.SupplierName,
		updated.Status, updated.UpdatedAt, updated.UpdatedBy,
		itemID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update inventory item: %w", err)
	}

	s.auditLog(ctx, "INVENTORY_ITEM_UPDATED", "inventory_item", itemID, old, &updated)

	// Check if reorder alert needed after reorder point change
	if updated.NeedsReorder() {
		s.createReorderAlert(ctx, &updated)
	}

	return &updated, nil
}

// DeleteInventoryItem soft-deletes an inventory item.
//
//encore:api method=DELETE path=/inventory/:id
func (s *Service) DeleteInventoryItem(ctx context.Context, id string) error {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return &errs.Error{Code: errs.InvalidArgument, Message: "invalid inventory ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return err
	}

	old, err := s.getByID(ctx, tenantID, itemID)
	if err != nil {
		if err == sql.ErrNoRows {
			return &errs.Error{Code: errs.NotFound, Message: "inventory item not found"}
		}
		return err
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		"UPDATE inventory SET is_active=false, status=$1, updated_at=$2, updated_by=$3 WHERE id=$4 AND tenant_id=$5",
		StatusDiscontinued, now, getUserID(ctx), itemID, tenantID,
	)
	if err != nil {
		return fmt.Errorf("failed to delete inventory item: %w", err)
	}

	s.auditLog(ctx, "INVENTORY_ITEM_DELETED", "inventory_item", itemID, old, nil)
	return nil
}

// AdjustStock adjusts the quantity of an inventory item with audit trail.
//
//encore:api method=POST path=/inventory/:id/adjust
func (s *Service) AdjustStock(ctx context.Context, id string, req *AdjustStockRequest) (*InventoryItem, error) {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid inventory ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if req.NewQuantity < 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "new_quantity cannot be negative"}
	}
	if !IsValidAdjustmentReason(string(req.Reason)) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid adjustment reason"}
	}

	old, err := s.getByID(ctx, tenantID, itemID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "inventory item not found"}
		}
		return nil, err
	}

	previousQty := old.Quantity
	difference := req.NewQuantity - previousQty

	if difference == 0 {
		return old, nil // No change needed
	}

	now := time.Now()
	userID := getUserID(ctx)

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	// Update inventory quantity
	_, err = tx.Exec(ctx,
		"UPDATE inventory SET quantity=$1, updated_at=$2, updated_by=$3 WHERE id=$4 AND tenant_id=$5",
		req.NewQuantity, now, userID, itemID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update quantity: %w", err)
	}

	// Create adjustment record
	adjustment := &StockAdjustment{
		ID:          uuid.New(),
		TenantID:    tenantID,
		InventoryID: itemID,
		PreviousQty: previousQty,
		NewQty:      req.NewQuantity,
		Difference:  difference,
		Reason:      req.Reason,
		Notes:       req.Notes,
		ReferenceID: req.ReferenceID,
		CreatedAt:   now,
		CreatedBy:   userID,
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO stock_adjustments (
			id, tenant_id, inventory_id, previous_quantity, new_quantity,
			difference, reason, notes, reference_id, created_at, created_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
	`, adjustment.ID, adjustment.TenantID, adjustment.InventoryID,
		adjustment.PreviousQty, adjustment.NewQty, adjustment.Difference,
		adjustment.Reason, adjustment.Notes, adjustment.ReferenceID,
		adjustment.CreatedAt, adjustment.CreatedBy)
	if err != nil {
		return nil, fmt.Errorf("failed to create adjustment record: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit: %w", err)
	}

	updated := *old
	updated.Quantity = req.NewQuantity
	updated.UpdatedAt = now
	updated.UpdatedBy = userID

	s.auditLog(ctx, "STOCK_ADJUSTED", "inventory_item", itemID, old, &updated)

	// Check reorder after adjustment
	if updated.NeedsReorder() {
		s.createReorderAlert(ctx, &updated)
	}

	return &updated, nil
}

// ListInventoryItems returns a filtered, paginated list of inventory items.
//
//encore:api method=GET path=/inventory
func (s *Service) ListInventoryItems(ctx context.Context, criteria *InventoryListCriteria) (*InventoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &InventoryListCriteria{Page: 1, Limit: 50}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, name, sku, category, description, quantity, unit,
			reorder_point, reorder_quantity, location, status, unit_cost,
			supplier_id, supplier_name, expiry_date, batch_number, is_active,
			created_at, updated_at, created_by, updated_by
		FROM inventory
		WHERE tenant_id = $1 AND is_active = true
	`
	args := []interface{}{tenantID}
	argN := 1

	if criteria.Category != "" {
		argN++
		query += fmt.Sprintf(" AND category = $%d", argN)
		args = append(args, criteria.Category)
	}
	if criteria.Location != "" {
		argN++
		query += fmt.Sprintf(" AND location = $%d", argN)
		args = append(args, criteria.Location)
	}
	if len(criteria.Status) > 0 {
		argN++
		query += fmt.Sprintf(" AND status = ANY($%d)", argN)
		args = append(args, criteria.Status)
	}
	if criteria.Query != "" {
		argN++
		query += fmt.Sprintf(" AND (name ILIKE $%d OR sku ILIKE $%d)", argN, argN)
		args = append(args, "%"+criteria.Query+"%")
	}
	if criteria.LowStock {
		query += " AND quantity <= reorder_point"
	}

	query += fmt.Sprintf(" ORDER BY name ASC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list inventory: %w", err)
	}
	defer rows.Close()

	var items []InventoryItem
	for rows.Next() {
		var i InventoryItem
		err := rows.Scan(
			&i.ID, &i.TenantID, &i.Name, &i.SKU, &i.Category, &i.Description,
			&i.Quantity, &i.Unit, &i.ReorderPoint, &i.ReorderQuantity,
			&i.Location, &i.Status, &i.UnitCost, &i.SupplierID, &i.SupplierName,
			&i.ExpiryDate, &i.BatchNumber, &i.IsActive,
			&i.CreatedAt, &i.UpdatedAt, &i.CreatedBy, &i.UpdatedBy,
		)
		if err != nil {
			return nil, err
		}
		items = append(items, i)
	}

	// Count total
	var total int
	err = s.db.QueryRow(ctx, "SELECT COUNT(*) FROM inventory WHERE tenant_id = $1 AND is_active = true", tenantID).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &InventoryListResponse{
		Data:       items,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// GetLowStockItems returns items below their reorder point.
//
//encore:api method=GET path=/inventory-alerts/low-stock
func (s *Service) GetLowStockItems(ctx context.Context, criteria *InventoryListCriteria) (*InventoryListResponse, error) {
	if criteria == nil {
		criteria = &InventoryListCriteria{}
	}
	criteria.LowStock = true
	return s.ListInventoryItems(ctx, criteria)
}

// ListStockAdjustments returns the adjustment history for an item.
//
//encore:api method=GET path=/inventory/:id/adjustments
func (s *Service) ListStockAdjustments(ctx context.Context, id string, criteria *StockAdjustmentListCriteria) (*StockAdjustmentListResponse, error) {
	itemID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid inventory ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &StockAdjustmentListCriteria{Page: 1, Limit: 50}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, inventory_id, previous_quantity, new_quantity,
			difference, reason, notes, reference_id, created_at, created_by
		FROM stock_adjustments
		WHERE tenant_id = $1 AND inventory_id = $2
	`
	args := []interface{}{tenantID, itemID}
	argN := 2

	if criteria.Reason != "" {
		argN++
		query += fmt.Sprintf(" AND reason = $%d", argN)
		args = append(args, criteria.Reason)
	}
	if criteria.FromDate != "" {
		argN++
		query += fmt.Sprintf(" AND created_at >= $%d", argN)
		args = append(args, criteria.FromDate)
	}
	if criteria.ToDate != "" {
		argN++
		query += fmt.Sprintf(" AND created_at <= $%d", argN)
		args = append(args, criteria.ToDate)
	}

	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list adjustments: %w", err)
	}
	defer rows.Close()

	var adjustments []StockAdjustment
	for rows.Next() {
		var a StockAdjustment
		err := rows.Scan(
			&a.ID, &a.TenantID, &a.InventoryID, &a.PreviousQty, &a.NewQty,
			&a.Difference, &a.Reason, &a.Notes, &a.ReferenceID, &a.CreatedAt, &a.CreatedBy,
		)
		if err != nil {
			return nil, err
		}
		adjustments = append(adjustments, a)
	}

	// Count total
	var total int
	err = s.db.QueryRow(ctx,
		"SELECT COUNT(*) FROM stock_adjustments WHERE tenant_id = $1 AND inventory_id = $2",
		tenantID, itemID).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &StockAdjustmentListResponse{
		Data:       adjustments,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// CheckReorder checks and triggers reorder alerts for low stock items.
// Can be called manually or via scheduled job.
//
//encore:api method=POST path=/inventory-actions/check-reorder
func (s *Service) CheckReorder(ctx context.Context) (*ReorderCheckResult, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Find all items needing reorder
	query := `
		SELECT id, name, sku, quantity, reorder_point, reorder_quantity
		FROM inventory
		WHERE tenant_id = $1 AND is_active = true AND status = 'active'
			AND quantity <= reorder_point
	`
	rows, err := s.db.Query(ctx, query, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to check reorder: %w", err)
	}
	defer rows.Close()

	var alerts []ReorderAlert
	for rows.Next() {
		var alert ReorderAlert
		err := rows.Scan(&alert.InventoryID, &alert.ItemName, &alert.SKU,
			&alert.CurrentQuantity, &alert.ReorderPoint, &alert.SuggestedOrder)
		if err != nil {
			continue
		}
		alert.TenantID = tenantID
		alert.Status = "pending"
		alert.CreatedAt = time.Now()

		// Create or update alert
		s.createReorderAlert(ctx, &InventoryItem{
			ID:              alert.InventoryID,
			TenantID:        tenantID,
			Name:            alert.ItemName,
			SKU:             alert.SKU,
			Quantity:        alert.CurrentQuantity,
			ReorderPoint:    alert.ReorderPoint,
			ReorderQuantity: alert.SuggestedOrder,
		})
		alerts = append(alerts, alert)
	}

	return &ReorderCheckResult{
		AlertsTriggered: len(alerts),
		Items:           alerts,
	}, nil
}

// ReorderCheckResult represents the result of a reorder check.
type ReorderCheckResult struct {
	AlertsTriggered int            `json:"alerts_triggered"`
	Items           []ReorderAlert `json:"items"`
}

// GetExpiringItems returns inventory items expiring within a given number of days.
//
//encore:api method=GET path=/inventory-alerts/expiring
func (s *Service) GetExpiringItems(ctx context.Context, criteria *ExpiringItemsCriteria) (*InventoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &ExpiringItemsCriteria{Days: 30, Page: 1, Limit: 50}
	}
	if criteria.Days <= 0 {
		criteria.Days = 30
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, name, sku, category, description, quantity, unit,
			reorder_point, reorder_quantity, location, status, unit_cost,
			supplier_id, supplier_name, expiry_date::text, batch_number, is_active,
			created_at, updated_at, created_by, updated_by
		FROM inventory
		WHERE tenant_id = $1 AND is_active = true
			AND expiry_date IS NOT NULL
			AND expiry_date <= CURRENT_DATE + INTERVAL '1 day' * $2
		ORDER BY expiry_date ASC, name ASC
		LIMIT $3 OFFSET $4
	`

	rows, err := s.db.Query(ctx, query, tenantID, criteria.Days, criteria.Limit, offset)
	if err != nil {
		return nil, fmt.Errorf("failed to list expiring items: %w", err)
	}
	defer rows.Close()

	var items []InventoryItem
	for rows.Next() {
		var i InventoryItem
		err := rows.Scan(
			&i.ID, &i.TenantID, &i.Name, &i.SKU, &i.Category, &i.Description,
			&i.Quantity, &i.Unit, &i.ReorderPoint, &i.ReorderQuantity,
			&i.Location, &i.Status, &i.UnitCost, &i.SupplierID, &i.SupplierName,
			&i.ExpiryDate, &i.BatchNumber, &i.IsActive,
			&i.CreatedAt, &i.UpdatedAt, &i.CreatedBy, &i.UpdatedBy,
		)
		if err != nil {
			return nil, err
		}
		items = append(items, i)
	}

	var total int
	err = s.db.QueryRow(ctx,
		"SELECT COUNT(*) FROM inventory WHERE tenant_id = $1 AND is_active = true AND expiry_date IS NOT NULL AND expiry_date <= CURRENT_DATE + INTERVAL '1 day' * $2",
		tenantID, criteria.Days).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &InventoryListResponse{
		Data:       items,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// AcknowledgeReorderAlert marks a reorder alert as acknowledged or ordered.
//
//encore:api method=PUT path=/inventory-alerts/:id/acknowledge
func (s *Service) AcknowledgeReorderAlert(ctx context.Context, id string, req *AcknowledgeReorderRequest) (*ReorderAlert, error) {
	alertID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid alert ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if req.Status != "acknowledged" && req.Status != "ordered" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "status must be acknowledged or ordered"}
	}

	var alert ReorderAlert
	err = s.db.QueryRow(ctx, `
		SELECT id, tenant_id, inventory_id, item_name, sku, current_quantity,
			reorder_point, suggested_order_quantity, status, created_at,
			acknowledged_at, acknowledged_by
		FROM reorder_alerts
		WHERE id = $1 AND tenant_id = $2
	`, alertID, tenantID).Scan(
		&alert.ID, &alert.TenantID, &alert.InventoryID, &alert.ItemName, &alert.SKU,
		&alert.CurrentQuantity, &alert.ReorderPoint, &alert.SuggestedOrder, &alert.Status, &alert.CreatedAt,
		&alert.AcknowledgedAt, &alert.AcknowledgedBy,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "alert not found"}
		}
		return nil, err
	}

	old := alert
	now := time.Now()
	userID := getUserID(ctx)

	_, err = s.db.Exec(ctx,
		"UPDATE reorder_alerts SET status = $1, acknowledged_at = $2, acknowledged_by = $3 WHERE id = $4 AND tenant_id = $5",
		req.Status, now, userID, alertID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to acknowledge alert: %w", err)
	}

	alert.Status = req.Status
	alert.AcknowledgedAt = &now
	alert.AcknowledgedBy = &userID

	s.auditLog(ctx, "REORDER_ALERT_ACKNOWLEDGED", "reorder_alert", alertID, &old, &alert)
	return &alert, nil
}

// Helper functions

func (s *Service) getByID(ctx context.Context, tenantID, itemID uuid.UUID) (*InventoryItem, error) {
	query := `
		SELECT id, tenant_id, name, sku, category, description, quantity, unit,
			reorder_point, reorder_quantity, location, status, unit_cost,
			supplier_id, supplier_name, expiry_date, batch_number, is_active,
			created_at, updated_at, created_by, updated_by
		FROM inventory
		WHERE id = $1 AND tenant_id = $2
	`

	var i InventoryItem
	err := s.db.QueryRow(ctx, query, itemID, tenantID).Scan(
		&i.ID, &i.TenantID, &i.Name, &i.SKU, &i.Category, &i.Description,
		&i.Quantity, &i.Unit, &i.ReorderPoint, &i.ReorderQuantity,
		&i.Location, &i.Status, &i.UnitCost, &i.SupplierID, &i.SupplierName,
		&i.ExpiryDate, &i.BatchNumber, &i.IsActive,
		&i.CreatedAt, &i.UpdatedAt, &i.CreatedBy, &i.UpdatedBy,
	)
	if err != nil {
		return nil, err
	}
	return &i, nil
}

func (s *Service) skuExists(ctx context.Context, tenantID uuid.UUID, sku string) (bool, error) {
	var count int
	err := s.db.QueryRow(ctx,
		"SELECT COUNT(*) FROM inventory WHERE tenant_id = $1 AND sku = $2 AND is_active = true",
		tenantID, sku).Scan(&count)
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

func (s *Service) findByIdempotencyKey(ctx context.Context, tenantID uuid.UUID, key string) (*InventoryItem, error) {
	query := `
		SELECT id, tenant_id, name, sku, category, description, quantity, unit,
			reorder_point, reorder_quantity, location, status, unit_cost,
			supplier_id, supplier_name, expiry_date, batch_number, is_active,
			created_at, updated_at, created_by, updated_by
		FROM inventory
		WHERE tenant_id = $1 AND idempotency_key = $2
	`

	var i InventoryItem
	err := s.db.QueryRow(ctx, query, tenantID, key).Scan(
		&i.ID, &i.TenantID, &i.Name, &i.SKU, &i.Category, &i.Description,
		&i.Quantity, &i.Unit, &i.ReorderPoint, &i.ReorderQuantity,
		&i.Location, &i.Status, &i.UnitCost, &i.SupplierID, &i.SupplierName,
		&i.ExpiryDate, &i.BatchNumber, &i.IsActive,
		&i.CreatedAt, &i.UpdatedAt, &i.CreatedBy, &i.UpdatedBy,
	)
	if err != nil {
		return nil, err
	}
	return &i, nil
}

func (s *Service) createReorderAlert(ctx context.Context, item *InventoryItem) error {
	// Check if there's already a pending alert for this item
	var existingID uuid.UUID
	err := s.db.QueryRow(ctx,
		"SELECT id FROM reorder_alerts WHERE tenant_id = $1 AND inventory_id = $2 AND status = 'pending'",
		item.TenantID, item.ID).Scan(&existingID)
	if err == nil {
		// Alert already exists, skip
		return nil
	}
	if err != sql.ErrNoRows {
		return err
	}

	// Create new alert
	alert := &ReorderAlert{
		ID:              uuid.New(),
		TenantID:        item.TenantID,
		InventoryID:     item.ID,
		ItemName:        item.Name,
		SKU:             item.SKU,
		CurrentQuantity: item.Quantity,
		ReorderPoint:    item.ReorderPoint,
		SuggestedOrder:  item.ReorderQuantity,
		Status:          "pending",
		CreatedAt:       time.Now(),
	}

	_, err = s.db.Exec(ctx, `
		INSERT INTO reorder_alerts (
			id, tenant_id, inventory_id, item_name, sku, current_quantity,
			reorder_point, suggested_order_quantity, status, created_at
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
	`, alert.ID, alert.TenantID, alert.InventoryID, alert.ItemName, alert.SKU,
		alert.CurrentQuantity, alert.ReorderPoint, alert.SuggestedOrder,
		alert.Status, alert.CreatedAt)

	return err
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal interface{}) {
	if s.logger == nil {
		return
	}

	// Determine the type of audit log based on old/new values
	if oldVal == nil && newVal != nil {
		// Create operation
		s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
	} else if oldVal != nil && newVal == nil {
		// Delete operation
		s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
	} else {
		// Update operation
		s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
	}
}

func (s *Service) auditLogRead(ctx context.Context, action string, resourceType string, entityID uuid.UUID) {
	if s.logger == nil {
		return
	}
	s.logger.LogRead(ctx, action, resourceType, entityID)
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

func getIdempotencyKey(ctx context.Context) string {
	// First try to get from context (set by middleware)
	if key, ok := idempotency.KeyFrom(ctx); ok {
		return key
	}
	return ""
}
