// Package inventory provides the inventory domain service.
package inventory

import (
	"fmt"
	"time"

	"github.com/google/uuid"
)

// InventoryStatus represents the status of an inventory item.
type InventoryStatus string

const (
	StatusActive    InventoryStatus = "active"
	StatusInactive  InventoryStatus = "inactive"
	StatusDiscontinued InventoryStatus = "discontinued"
)

// StockAdjustmentReason represents valid reasons for stock adjustments.
type StockAdjustmentReason string

const (
	AdjustmentReasonInitial     StockAdjustmentReason = "initial_stock"
	AdjustmentReasonPurchase    StockAdjustmentReason = "purchase"
	AdjustmentReasonConsumption StockAdjustmentReason = "consumption"
	AdjustmentReasonReturn      StockAdjustmentReason = "return"
	AdjustmentReasonDamage      StockAdjustmentReason = "damage"
	AdjustmentReasonExpiry      StockAdjustmentReason = "expiry"
	AdjustmentReasonCorrection  StockAdjustmentReason = "correction"
	AdjustmentReasonTransfer    StockAdjustmentReason = "transfer"
)

// IsValidAdjustmentReason checks if a reason is valid.
func IsValidAdjustmentReason(s string) bool {
	switch StockAdjustmentReason(s) {
	case AdjustmentReasonInitial, AdjustmentReasonPurchase, AdjustmentReasonConsumption,
		AdjustmentReasonReturn, AdjustmentReasonDamage, AdjustmentReasonExpiry,
		AdjustmentReasonCorrection, AdjustmentReasonTransfer:
		return true
	}
	return false
}

// IsValidStatus checks if a status string is valid.
func IsValidStatus(s string) bool {
	switch InventoryStatus(s) {
	case StatusActive, StatusInactive, StatusDiscontinued:
		return true
	}
	return false
}

// InventoryItem represents an inventory item in the system.
type InventoryItem struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	Name             string          `json:"name"`
	SKU              string          `json:"sku"`
	Category         string          `json:"category"`
	Description      *string         `json:"description,omitempty"`
	Quantity         int             `json:"quantity"`
	Unit             string          `json:"unit"`
	ReorderPoint     int             `json:"reorder_point"`
	ReorderQuantity  int             `json:"reorder_quantity"`
	Location         string          `json:"location"`
	Status           InventoryStatus `json:"status"`
	UnitCost         *int64          `json:"unit_cost,omitempty"` // paisa for valuation
	SupplierID       *string         `json:"supplier_id,omitempty"`
	SupplierName     *string         `json:"supplier_name,omitempty"`
	ExpiryDate       *string         `json:"expiry_date,omitempty"`
	BatchNumber      *string         `json:"batch_number,omitempty"`
	IsActive         bool            `json:"is_active"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
	CreatedBy        uuid.UUID       `json:"created_by"`
	UpdatedBy        uuid.UUID       `json:"updated_by"`
	IdempotencyKey   *string         `json:"-"`
}

// Validate validates inventory item data.
func (i *InventoryItem) Validate() error {
	if i.Name == "" {
		return fmt.Errorf("name is required")
	}
	if i.SKU == "" {
		return fmt.Errorf("sku is required")
	}
	if i.Category == "" {
		return fmt.Errorf("category is required")
	}
	if i.Unit == "" {
		return fmt.Errorf("unit is required")
	}
	if i.Quantity < 0 {
		return fmt.Errorf("quantity cannot be negative")
	}
	if i.ReorderPoint < 0 {
		return fmt.Errorf("reorder_point cannot be negative")
	}
	if i.ReorderQuantity < 0 {
		return fmt.Errorf("reorder_quantity cannot be negative")
	}
	if !IsValidStatus(string(i.Status)) {
		return fmt.Errorf("invalid status: %s", i.Status)
	}
	if i.UnitCost != nil && *i.UnitCost < 0 {
		return fmt.Errorf("unit_cost cannot be negative")
	}
	return nil
}

// NeedsReorder checks if the item quantity is at or below reorder point.
func (i *InventoryItem) NeedsReorder() bool {
	return i.Quantity <= i.ReorderPoint && i.Status == StatusActive
}

// GetStockValue calculates the total value of current stock.
func (i *InventoryItem) GetStockValue() int64 {
	if i.UnitCost == nil {
		return 0
	}
	return int64(i.Quantity) * *i.UnitCost
}

// GetTenantID returns the tenant ID for tenant scoping.
func (i *InventoryItem) GetTenantID() string {
	return i.TenantID.String()
}

// SetTenantID sets the tenant ID.
func (i *InventoryItem) SetTenantID(tenantID string) {
	i.TenantID = uuid.MustParse(tenantID)
}

// StockAdjustment represents a stock quantity adjustment record.
type StockAdjustment struct {
	ID          uuid.UUID             `json:"id"`
	TenantID    uuid.UUID             `json:"tenant_id"`
	InventoryID uuid.UUID             `json:"inventory_id"`
	PreviousQty int                   `json:"previous_quantity"`
	NewQty      int                   `json:"new_quantity"`
	Difference  int                   `json:"difference"`
	Reason      StockAdjustmentReason `json:"reason"`
	Notes       *string               `json:"notes,omitempty"`
	ReferenceID *string               `json:"reference_id,omitempty"` // e.g., purchase order ID
	CreatedAt   time.Time             `json:"created_at"`
	CreatedBy   uuid.UUID             `json:"created_by"`
}

// Validate validates stock adjustment data.
func (sa *StockAdjustment) Validate() error {
	if sa.InventoryID == uuid.Nil {
		return fmt.Errorf("inventory_id is required")
	}
	if !IsValidAdjustmentReason(string(sa.Reason)) {
		return fmt.Errorf("invalid adjustment reason: %s", sa.Reason)
	}
	return nil
}

// ReorderAlert represents a low stock alert.
type ReorderAlert struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	InventoryID     uuid.UUID `json:"inventory_id"`
	ItemName        string    `json:"item_name"`
	SKU             string    `json:"sku"`
	CurrentQuantity int       `json:"current_quantity"`
	ReorderPoint    int       `json:"reorder_point"`
	SuggestedOrder  int       `json:"suggested_order_quantity"`
	Status          string    `json:"status"` // pending, acknowledged, ordered
	CreatedAt       time.Time `json:"created_at"`
	AcknowledgedAt  *time.Time `json:"acknowledged_at,omitempty"`
	AcknowledgedBy  *uuid.UUID `json:"acknowledged_by,omitempty"`
}

// ---- Request/Response Types ----

type CreateInventoryItemRequest struct {
	Name            string  `json:"name"`
	SKU             string  `json:"sku"`
	Category        string  `json:"category"`
	Description     *string `json:"description,omitempty"`
	InitialQuantity int     `json:"initial_quantity"`
	Unit            string  `json:"unit"`
	ReorderPoint    int     `json:"reorder_point"`
	ReorderQuantity int     `json:"reorder_quantity"`
	Location        string  `json:"location"`
	UnitCost        *int64  `json:"unit_cost,omitempty"`
	SupplierID      *string `json:"supplier_id,omitempty"`
	SupplierName    *string `json:"supplier_name,omitempty"`
	ExpiryDate      *string `json:"expiry_date,omitempty"`
	BatchNumber     *string `json:"batch_number,omitempty"`
}

type UpdateInventoryItemRequest struct {
	Name            *string `json:"name,omitempty"`
	Category        *string `json:"category,omitempty"`
	Description     *string `json:"description,omitempty"`
	Unit            *string `json:"unit,omitempty"`
	ReorderPoint    *int    `json:"reorder_point,omitempty"`
	ReorderQuantity *int    `json:"reorder_quantity,omitempty"`
	Location        *string `json:"location,omitempty"`
	UnitCost        *int64  `json:"unit_cost,omitempty"`
	SupplierID      *string `json:"supplier_id,omitempty"`
	SupplierName    *string `json:"supplier_name,omitempty"`
	Status          *string `json:"status,omitempty"`
}

type AdjustStockRequest struct {
	NewQuantity int                   `json:"new_quantity"`
	Reason      StockAdjustmentReason `json:"reason"`
	Notes       *string               `json:"notes,omitempty"`
	ReferenceID *string               `json:"reference_id,omitempty"`
}

type InventoryListCriteria struct {
	Category   string   `json:"category,omitempty"`
	Location   string   `json:"location,omitempty"`
	Status     []string `json:"status,omitempty"`
	Query      string   `json:"query,omitempty"` // Search by name/SKU
	LowStock   bool     `json:"low_stock,omitempty"`
	Page       int      `json:"page"`
	Limit      int      `json:"limit"`
}

type InventoryListResponse struct {
	Data       []InventoryItem `json:"data"`
	Total      int             `json:"total"`
	Page       int             `json:"page"`
	Limit      int             `json:"limit"`
	TotalPages int             `json:"total_pages"`
}

type StockAdjustmentListCriteria struct {
	InventoryID string `json:"inventory_id,omitempty"`
	FromDate    string `json:"from_date,omitempty"`
	ToDate      string `json:"to_date,omitempty"`
	Reason      string `json:"reason,omitempty"`
	Page        int    `json:"page"`
	Limit       int    `json:"limit"`
}

type StockAdjustmentListResponse struct {
	Data       []StockAdjustment `json:"data"`
	Total      int               `json:"total"`
	Page       int               `json:"page"`
	Limit      int               `json:"limit"`
	TotalPages int               `json:"total_pages"`
}

type ReorderAlertListCriteria struct {
	Status string `json:"status,omitempty"` // pending, acknowledged, ordered
	Page   int    `json:"page"`
	Limit  int    `json:"limit"`
}

type ReorderAlertListResponse struct {
	Data       []ReorderAlert `json:"data"`
	Total      int            `json:"total"`
	Page       int            `json:"page"`
	Limit      int            `json:"limit"`
	TotalPages int            `json:"total_pages"`
}

type AcknowledgeReorderRequest struct {
	Status string `json:"status"` // acknowledged, ordered
}

type ExpiringItemsCriteria struct {
	Days   int `json:"days"`
	Page   int `json:"page"`
	Limit  int `json:"limit"`
}

// ---- Category Types ----

type InventoryCategory struct {
	ID          string    `json:"id"`
	TenantID    uuid.UUID `json:"tenant_id"`
	Name        string    `json:"name"`
	Description *string   `json:"description,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

// ---- Events ----

// ReorderNeededEvent is emitted when stock falls below reorder point.
type ReorderNeededEvent struct {
	InventoryID     uuid.UUID `json:"inventory_id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	ItemName        string    `json:"item_name"`
	SKU             string    `json:"sku"`
	CurrentQuantity int       `json:"current_quantity"`
	ReorderPoint    int       `json:"reorder_point"`
	SuggestedOrder  int       `json:"suggested_order_quantity"`
	TriggeredAt     time.Time `json:"triggered_at"`
}
