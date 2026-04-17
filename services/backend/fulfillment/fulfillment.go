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
	case TypePrescription, TypeRequisition:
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
