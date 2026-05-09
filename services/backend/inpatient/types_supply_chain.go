package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type InventoryMaster struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	ItemCode        string    `json:"item_code"`
	ItemName        string    `json:"item_name"`
	Category        string    `json:"category"`
	SubCategory     *string   `json:"sub_category,omitempty"`
	UnitOfMeasure   string    `json:"unit_of_measure"`
	CurrentStock    float64   `json:"current_stock"`
	ReorderLevel    float64   `json:"reorder_level"`
	ReorderQuantity float64   `json:"reorder_quantity"`
	StorageLocation *string   `json:"storage_location,omitempty"`
	Barcode         *string   `json:"barcode,omitempty"`
	Status          string    `json:"status"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type ReorderRule struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	InventoryItemID   uuid.UUID  `json:"inventory_item_id"`
	MinStockLevel     float64    `json:"min_stock_level"`
	MaxStockLevel     float64    `json:"max_stock_level"`
	ReorderPoint      float64    `json:"reorder_point"`
	ReorderQuantity   float64    `json:"reorder_quantity"`
	LeadTimeDays      int        `json:"lead_time_days"`
	AutoReorder       bool       `json:"auto_reorder"`
	PreferredVendorID *uuid.UUID `json:"preferred_vendor_id,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type VendorContract struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	VendorName      string     `json:"vendor_name"`
	VendorCode      string     `json:"vendor_code"`
	ContactPerson   *string    `json:"contact_person,omitempty"`
	Email           *string    `json:"email,omitempty"`
	Phone           *string    `json:"phone,omitempty"`
	Address         *string    `json:"address,omitempty"`
	ContractStart   *time.Time `json:"contract_start,omitempty"`
	ContractEnd     *time.Time `json:"contract_end,omitempty"`
	PaymentTerms    *string    `json:"payment_terms,omitempty"`
	DeliveryTerms   *string    `json:"delivery_terms,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PurchaseRequisition struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	PRNumber     string     `json:"pr_number"`
	RequestedBy  uuid.UUID  `json:"requested_by"`
	Department   *string    `json:"department,omitempty"`
	Priority     string     `json:"priority"`
	Status       string     `json:"status"`
	TotalAmount  float64    `json:"total_amount"`
	RequiredDate *time.Time `json:"required_date,omitempty"`
	Remarks      *string    `json:"remarks,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type GoodsReceiptNote struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	GRNNumber    string     `json:"grn_number"`
	POReference  *string    `json:"po_reference,omitempty"`
	VendorID     *uuid.UUID `json:"vendor_id,omitempty"`
	ReceivedBy   uuid.UUID  `json:"received_by"`
	ReceiptDate  time.Time  `json:"receipt_date"`
	TotalItems   int        `json:"total_items"`
	TotalAmount  float64    `json:"total_amount"`
	Status       string     `json:"status"`
	Remarks      *string    `json:"remarks,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type StockValuation struct {
	ID               uuid.UUID `json:"id"`
	TenantID         uuid.UUID `json:"tenant_id"`
	InventoryItemID  uuid.UUID `json:"inventory_item_id"`
	ValuationMethod  string    `json:"valuation_method"`
	UnitCost         float64   `json:"unit_cost"`
	TotalValue       float64   `json:"total_value"`
	ValuationDate    time.Time `json:"valuation_date"`
	CreatedAt        time.Time `json:"created_at"`
}

type ConsumptionTracking struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	InventoryItemID   uuid.UUID  `json:"inventory_item_id"`
	Department        *string    `json:"department,omitempty"`
	ConsumedQuantity  float64    `json:"consumed_quantity"`
	ConsumedBy        *uuid.UUID `json:"consumed_by,omitempty"`
	ConsumptionDate   time.Time  `json:"consumption_date"`
	ReferenceType     *string    `json:"reference_type,omitempty"`
	ReferenceID       *uuid.UUID `json:"reference_id,omitempty"`
	Remarks           *string    `json:"remarks,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
}

type ExpiryAlert struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	InventoryItemID   uuid.UUID  `json:"inventory_item_id"`
	BatchNumber       *string    `json:"batch_number,omitempty"`
	ExpiryDate        time.Time  `json:"expiry_date"`
	AlertThresholdDays int       `json:"alert_threshold_days"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type AssetTracking struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AssetTag        string     `json:"asset_tag"`
	AssetName       string     `json:"asset_name"`
	AssetCategory   string     `json:"asset_category"`
	SerialNumber    *string    `json:"serial_number,omitempty"`
	Manufacturer    *string    `json:"manufacturer,omitempty"`
	Model           *string    `json:"model,omitempty"`
	PurchaseDate    *time.Time `json:"purchase_date,omitempty"`
	WarrantyExpiry  *time.Time `json:"warranty_expiry,omitempty"`
	Location        *string    `json:"location,omitempty"`
	AssignedTo      *uuid.UUID `json:"assigned_to,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type IndentManagement struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	IndentNumber        string     `json:"indent_number"`
	RequestingDepartment string    `json:"requesting_department"`
	RequestedBy         uuid.UUID  `json:"requested_by"`
	Priority            string     `json:"priority"`
	Status              string     `json:"status"`
	RequiredDate        *time.Time `json:"required_date,omitempty"`
	Remarks             *string    `json:"remarks,omitempty"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type InventoryAudit struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	AuditNumber        string     `json:"audit_number"`
	AuditType          string     `json:"audit_type"`
	ConductedBy        uuid.UUID  `json:"conducted_by"`
	AuditDate          time.Time  `json:"audit_date"`
	TotalItems         int        `json:"total_items"`
	MatchedItems       int        `json:"matched_items"`
	DiscrepancyItems   int        `json:"discrepancy_items"`
	Status             string     `json:"status"`
	Remarks            *string    `json:"remarks,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type SupplyChainAnalytics struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	MetricName   string    `json:"metric_name"`
	MetricValue  float64   `json:"metric_value"`
	MetricUnit   *string   `json:"metric_unit,omitempty"`
	Period       string    `json:"period"`
	Department   *string   `json:"department,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
}

// Response wrappers
type InventoryMasterListResponse struct{ Data []InventoryMaster `json:"data"` }
type ReorderRuleListResponse struct{ Data []ReorderRule `json:"data"` }
type VendorContractListResponse struct{ Data []VendorContract `json:"data"` }
type PurchaseRequisitionListResponse struct{ Data []PurchaseRequisition `json:"data"` }
type GoodsReceiptNoteListResponse struct{ Data []GoodsReceiptNote `json:"data"` }
type StockValuationListResponse struct{ Data []StockValuation `json:"data"` }
type ConsumptionTrackingListResponse struct{ Data []ConsumptionTracking `json:"data"` }
type ExpiryAlertListResponse struct{ Data []ExpiryAlert `json:"data"` }
type AssetTrackingListResponse struct{ Data []AssetTracking `json:"data"` }
type IndentManagementListResponse struct{ Data []IndentManagement `json:"data"` }
type InventoryAuditListResponse struct{ Data []InventoryAudit `json:"data"` }
type SupplyChainAnalyticsListResponse struct{ Data []SupplyChainAnalytics `json:"data"` }