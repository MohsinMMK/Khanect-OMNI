// Package fulfillment provides the pharmacy fulfillment queue domain.
package fulfillment

import (
	"fmt"
	"time"

	"github.com/google/uuid"
)

// FulfillmentType represents the source of a queue item.
type FulfillmentType string

const (
	TypePrescription FulfillmentType = "prescription"
	TypeRequisition  FulfillmentType = "requisition"
	TypeLab          FulfillmentType = "lab"
	TypeDiagnostic   FulfillmentType = "diagnostic"
)

// FulfillmentStatus represents the status of a queue item.
type FulfillmentStatus string

const (
	StatusPending    FulfillmentStatus = "pending"
	StatusInProgress FulfillmentStatus = "in_progress"
	StatusCompleted  FulfillmentStatus = "completed"
	StatusCancelled  FulfillmentStatus = "cancelled"
)

// FulfillmentPriority represents urgency.
type FulfillmentPriority string

const (
	PriorityRoutine FulfillmentPriority = "routine"
	PriorityUrgent  FulfillmentPriority = "urgent"
	PriorityStat    FulfillmentPriority = "stat"
)

// IsValidFulfillmentType checks type validity.
func IsValidFulfillmentType(s string) bool {
	switch FulfillmentType(s) {
	case TypePrescription, TypeRequisition, TypeLab, TypeDiagnostic:
		return true
	}
	return false
}

// IsValidFulfillmentStatus checks status validity.
func IsValidFulfillmentStatus(s string) bool {
	switch FulfillmentStatus(s) {
	case StatusPending, StatusInProgress, StatusCompleted, StatusCancelled:
		return true
	}
	return false
}

// IsValidFulfillmentPriority checks priority validity.
func IsValidFulfillmentPriority(s string) bool {
	switch FulfillmentPriority(s) {
	case PriorityRoutine, PriorityUrgent, PriorityStat:
		return true
	}
	return false
}

// QueueItem represents a single fulfillment queue entry.
type QueueItem struct {
	ID          uuid.UUID           `json:"id"`
	TenantID    uuid.UUID           `json:"tenant_id"`
	Type        FulfillmentType     `json:"type"`
	Status      FulfillmentStatus   `json:"status"`
	Priority    FulfillmentPriority `json:"priority"`
	SourceID    *string             `json:"source_id,omitempty"`
	PatientID   *uuid.UUID          `json:"patient_id,omitempty"`
	PatientName *string             `json:"patient_name,omitempty"`
	WardID      *uuid.UUID          `json:"ward_id,omitempty"`
	WardName    *string             `json:"ward_name,omitempty"`
	BedName     *string             `json:"bed_name,omitempty"`
	InventoryID *uuid.UUID          `json:"inventory_id,omitempty"`
	ItemName    *string             `json:"item_name,omitempty"`
	SKU         *string             `json:"sku,omitempty"`
	Quantity    int                 `json:"quantity"`
	PanelName   *string             `json:"panel_name,omitempty"`
	Notes       *string             `json:"notes,omitempty"`
	AssignedTo  *uuid.UUID          `json:"assigned_to,omitempty"`
	CreatedAt   time.Time           `json:"created_at"`
	UpdatedAt   time.Time           `json:"updated_at"`
	CreatedBy   uuid.UUID           `json:"created_by"`
	UpdatedBy   uuid.UUID           `json:"updated_by"`
}

// Validate checks required fields.
func (q *QueueItem) Validate() error {
	if !IsValidFulfillmentType(string(q.Type)) {
		return fmt.Errorf("invalid fulfillment type: %s", q.Type)
	}
	if !IsValidFulfillmentStatus(string(q.Status)) {
		return fmt.Errorf("invalid fulfillment status: %s", q.Status)
	}
	if !IsValidFulfillmentPriority(string(q.Priority)) {
		return fmt.Errorf("invalid fulfillment priority: %s", q.Priority)
	}
	if q.Quantity < 1 {
		return fmt.Errorf("quantity must be at least 1")
	}
	return nil
}

// ---- Request/Response Types ----

type CreateQueueItemRequest struct {
	Type        string  `json:"type"`
	Priority    string  `json:"priority"`
	SourceID    *string `json:"source_id,omitempty"`
	PatientID   *string `json:"patient_id,omitempty"`
	PatientName *string `json:"patient_name,omitempty"`
	WardID      *string `json:"ward_id,omitempty"`
	WardName    *string `json:"ward_name,omitempty"`
	BedName     *string `json:"bed_name,omitempty"`
	InventoryID *string `json:"inventory_id,omitempty"`
	ItemName    *string `json:"item_name,omitempty"`
	SKU         *string `json:"sku,omitempty"`
	Quantity    int     `json:"quantity"`
	Notes       *string `json:"notes,omitempty"`
}

type UpdateQueueItemStatusRequest struct {
	Status string `json:"status"`
}

type QueueItemListCriteria struct {
	Type     string `json:"type,omitempty"`
	Status   string `json:"status,omitempty"`
	Priority string `json:"priority,omitempty"`
	Page     int    `json:"page"`
	Limit    int    `json:"limit"`
}

type QueueItemListResponse struct {
	Data       []QueueItem `json:"data"`
	Total      int         `json:"total"`
	Page       int         `json:"page"`
	Limit      int         `json:"limit"`
	TotalPages int         `json:"total_pages"`
}

// ---- Lab Domain Types ----

// LabResult represents a single test result for a lab order.
type LabResult struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	FulfillmentItemID uuid.UUID  `json:"fulfillment_item_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	TestName          string     `json:"test_name"`
	TestCode          *string    `json:"test_code,omitempty"`
	Value             *string    `json:"value,omitempty"`
	Unit              *string    `json:"unit,omitempty"`
	ReferenceRange    *string    `json:"reference_range,omitempty"`
	Flag              *string    `json:"flag,omitempty"`
	EnteredBy         *uuid.UUID `json:"entered_by,omitempty"`
	EnteredAt         *time.Time `json:"entered_at,omitempty"`
	ApprovedBy        *uuid.UUID `json:"approved_by,omitempty"`
	ApprovedAt        *time.Time `json:"approved_at,omitempty"`
	Notes             *string    `json:"notes,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// LabPanel represents a pre-configured panel of lab tests.
type LabPanel struct {
	ID          uuid.UUID       `json:"id"`
	TenantID    uuid.UUID       `json:"tenant_id"`
	Name        string          `json:"name"`
	Description *string         `json:"description,omitempty"`
	Tests       []LabPanelTest  `json:"tests,omitempty"`
	CreatedAt   time.Time       `json:"created_at"`
}

// LabPanelTest represents a single test within a lab panel.
type LabPanelTest struct {
	ID             uuid.UUID `json:"id"`
	PanelID        uuid.UUID `json:"panel_id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	TestName       string    `json:"test_name"`
	TestCode       *string   `json:"test_code,omitempty"`
	Unit           *string   `json:"unit,omitempty"`
	ReferenceRange *string   `json:"reference_range,omitempty"`
	SortOrder      int       `json:"sort_order"`
}

// ---- Lab Request/Response Types ----

type CreateLabOrderRequest struct {
	PatientID   string  `json:"patient_id"`
	PatientName string  `json:"patient_name"`
	PanelID     *string `json:"panel_id,omitempty"`
	PanelName   string  `json:"panel_name"`
	Priority    string  `json:"priority"`
	Notes       *string `json:"notes,omitempty"`
	WardID      *string `json:"ward_id,omitempty"`
	WardName    *string `json:"ward_name,omitempty"`
	BedName     *string `json:"bed_name,omitempty"`
}

// Validate checks required fields for CreateLabOrderRequest.
func (r *CreateLabOrderRequest) Validate() error {
	if r.PatientID == "" {
		return fmt.Errorf("patient_id is required")
	}
	if r.PatientName == "" {
		return fmt.Errorf("patient_name is required")
	}
	if r.PanelName == "" {
		return fmt.Errorf("panel_name is required")
	}
	if !IsValidFulfillmentPriority(r.Priority) {
		return fmt.Errorf("invalid priority: %s", r.Priority)
	}
	return nil
}

type EnterLabResultRequest struct {
	ResultID       string  `json:"result_id"`
	Value          string  `json:"value"`
	Unit           string  `json:"unit"`
	ReferenceRange string  `json:"reference_range"`
	Flag           string  `json:"flag"`
	Notes          *string `json:"notes,omitempty"`
}

// Validate checks required fields for EnterLabResultRequest.
func (r *EnterLabResultRequest) Validate() error {
	if r.ResultID == "" {
		return fmt.Errorf("result_id is required")
	}
	if r.Value == "" {
		return fmt.Errorf("value is required")
	}
	if r.Unit == "" {
		return fmt.Errorf("unit is required")
	}
	if r.ReferenceRange == "" {
		return fmt.Errorf("reference_range is required")
	}
	if r.Flag == "" {
		return fmt.Errorf("flag is required")
	}
	switch r.Flag {
	case "normal", "low", "high", "critical":
		// valid
	default:
		return fmt.Errorf("invalid flag: %s", r.Flag)
	}
	return nil
}

type ApproveLabResultsRequest struct {
	FulfillmentItemID string `json:"fulfillment_item_id"`
}

// Validate checks required fields for ApproveLabResultsRequest.
func (r *ApproveLabResultsRequest) Validate() error {
	if r.FulfillmentItemID == "" {
		return fmt.Errorf("fulfillment_item_id is required")
	}
	return nil
}

type ListLabResultsRequest struct {
	PatientID string `json:"patient_id"`
}

// Validate checks required fields for ListLabResultsRequest.
func (r *ListLabResultsRequest) Validate() error {
	if r.PatientID == "" {
		return fmt.Errorf("patient_id is required")
	}
	return nil
}

type LabResultsByOrder struct {
	FulfillmentItemID uuid.UUID   `json:"fulfillment_item_id"`
	PanelName         string      `json:"panel_name"`
	Status            string      `json:"status"`
	CreatedAt         time.Time   `json:"created_at"`
	Results           []LabResult `json:"results"`
}

type PatientLabResultsResponse struct {
	Orders []LabResultsByOrder `json:"orders"`
}

type LabPanelListResponse struct {
	Panels []LabPanel `json:"panels"`
}

type LabResultListResponse struct {
	Results []LabResult `json:"results"`
}
