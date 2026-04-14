// Package auditlog provides shared audit logging utilities for backend services.
// This package implements DPDP Act 2023 compliant audit logging.
package auditlog

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/rlog"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/tenant"
)

// ActionType represents the type of audit action
type ActionType string

const (
	ActionCreate ActionType = "CREATE"
	ActionUpdate ActionType = "UPDATE"
	ActionDelete ActionType = "DELETE"
	ActionRead   ActionType = "READ"
)

// Entry represents a single audit log entry
type Entry struct {
	ID           uuid.UUID       `json:"id"`
	TenantID     uuid.UUID       `json:"tenant_id"`
	UserID       uuid.UUID       `json:"user_id"`
	Action       string          `json:"action"`        // e.g., "PATIENT_CREATED", "INVOICE_UPDATED"
	ResourceType string          `json:"resource_type"` // e.g., "patient", "invoice"
	ResourceID   uuid.UUID       `json:"resource_id"`
	OldValues    json.RawMessage `json:"old_values,omitempty"`
	NewValues    json.RawMessage `json:"new_values,omitempty"`
	Changes      json.RawMessage `json:"changes,omitempty"` // For updates, only the changed fields
	IPAddress    *string         `json:"ip_address,omitempty"`
	UserAgent    *string         `json:"user_agent,omitempty"`
	CreatedAt    time.Time       `json:"created_at"`
}

// Logger provides audit logging functionality
type Logger struct {
	db *sqldb.Database
}

// NewLogger creates a new audit logger
func NewLogger(db *sqldb.Database) *Logger {
	return &Logger{db: db}
}

// Log creates an audit log entry
func (l *Logger) Log(ctx context.Context, entry Entry) error {
	if l.db == nil {
		// Fallback to structured logging if no database
		rlog.Info("AUDIT_LOG",
			"action", entry.Action,
			"resource_type", entry.ResourceType,
			"resource_id", entry.ResourceID.String(),
			"tenant_id", entry.TenantID.String(),
			"user_id", entry.UserID.String(),
		)
		return nil
	}

	// Set defaults
	if entry.ID == uuid.Nil {
		entry.ID = uuid.New()
	}
	if entry.CreatedAt.IsZero() {
		entry.CreatedAt = time.Now().UTC()
	}

	_, err := l.db.Exec(ctx, `
		INSERT INTO audit_logs (
			id, tenant_id, user_id, action, resource_type, resource_id,
			old_values, new_values, changes, ip_address, user_agent, created_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
	`,
		entry.ID, entry.TenantID, entry.UserID, entry.Action, entry.ResourceType, entry.ResourceID,
		entry.OldValues, entry.NewValues, entry.Changes, entry.IPAddress, entry.UserAgent, entry.CreatedAt,
	)

	if err != nil {
		// Log error but don't fail the operation - audit logging should be best-effort
		rlog.Error("Failed to write audit log",
			"error", err.Error(),
			"action", entry.Action,
		)
	}

	return err
}

// LogCreate logs a resource creation
func (l *Logger) LogCreate(ctx context.Context, action string, resourceType string, resourceID uuid.UUID, newValue interface{}) error {
	newJSON, _ := json.Marshal(newValue)
	return l.Log(ctx, Entry{
		TenantID:     GetTenantID(ctx),
		UserID:       GetUserID(ctx),
		Action:       action,
		ResourceType: resourceType,
		ResourceID:   resourceID,
		NewValues:    newJSON,
	})
}

// LogUpdate logs a resource update with change tracking
func (l *Logger) LogUpdate(ctx context.Context, action string, resourceType string, resourceID uuid.UUID, oldValue, newValue interface{}) error {
	oldJSON, _ := json.Marshal(oldValue)
	newJSON, _ := json.Marshal(newValue)

	// Calculate changes
	changes := calculateChanges(oldValue, newValue)
	changesJSON, _ := json.Marshal(changes)

	return l.Log(ctx, Entry{
		TenantID:     GetTenantID(ctx),
		UserID:       GetUserID(ctx),
		Action:       action,
		ResourceType: resourceType,
		ResourceID:   resourceID,
		OldValues:    oldJSON,
		NewValues:    newJSON,
		Changes:      changesJSON,
	})
}

// LogDelete logs a resource deletion
func (l *Logger) LogDelete(ctx context.Context, action string, resourceType string, resourceID uuid.UUID, oldValue interface{}) error {
	oldJSON, _ := json.Marshal(oldValue)
	return l.Log(ctx, Entry{
		TenantID:     GetTenantID(ctx),
		UserID:       GetUserID(ctx),
		Action:       action,
		ResourceType: resourceType,
		ResourceID:   resourceID,
		OldValues:    oldJSON,
	})
}

// LogRead logs access to sensitive data (for patient records, etc.)
func (l *Logger) LogRead(ctx context.Context, action string, resourceType string, resourceID uuid.UUID) error {
	return l.Log(ctx, Entry{
		TenantID:     GetTenantID(ctx),
		UserID:       GetUserID(ctx),
		Action:       action,
		ResourceType: resourceType,
		ResourceID:   resourceID,
	})
}

// LogDataWrite logs a data mutation (create/update/delete) with event type data_write.
func (l *Logger) LogDataWrite(ctx context.Context, resourceType string, resourceID uuid.UUID, newValue interface{}) error {
	newJSON, _ := json.Marshal(newValue)
	return l.Log(ctx, Entry{
		TenantID:     GetTenantID(ctx),
		UserID:       GetUserID(ctx),
		Action:       "data_write",
		ResourceType: resourceType,
		ResourceID:   resourceID,
		NewValues:    newJSON,
	})
}

// calculateChanges computes the difference between old and new values
func calculateChanges(old, new interface{}) map[string]interface{} {
	oldMap, ok1 := structToMap(old)
	newMap, ok2 := structToMap(new)

	if !ok1 || !ok2 {
		return nil
	}

	changes := make(map[string]interface{})
	for key, newVal := range newMap {
		if oldVal, exists := oldMap[key]; !exists || oldVal != newVal {
			changes[key] = map[string]interface{}{
				"from": oldVal,
				"to":   newVal,
			}
		}
	}

	return changes
}

// structToMap converts a struct to a map using JSON marshaling
func structToMap(v interface{}) (map[string]interface{}, bool) {
	if v == nil {
		return nil, false
	}

	data, err := json.Marshal(v)
	if err != nil {
		return nil, false
	}

	var result map[string]interface{}
	if err := json.Unmarshal(data, &result); err != nil {
		return nil, false
	}

	return result, true
}

// GetTenantID extracts tenant ID from context
func GetTenantID(ctx context.Context) uuid.UUID {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil
	}
	id, _ := uuid.Parse(tenantID)
	return id
}

// GetUserID extracts user ID from context
func GetUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	id, _ := uuid.Parse(string(userID))
	return id
}

// QueryCriteria for querying audit logs
type QueryCriteria struct {
	TenantID     uuid.UUID
	ResourceType string
	ResourceID   *uuid.UUID
	UserID       *uuid.UUID
	Action       string
	FromDate     *time.Time
	ToDate       *time.Time
	Limit        int
	Offset       int
}

// QueryResult contains audit log entries and pagination info
type QueryResult struct {
	Entries []Entry
	Total   int
}

// Query retrieves audit logs based on criteria
func (l *Logger) Query(ctx context.Context, criteria QueryCriteria) (*QueryResult, error) {
	if l.db == nil {
		return &QueryResult{Entries: []Entry{}}, nil
	}

	query := `
		SELECT id, tenant_id, user_id, action, resource_type, resource_id,
			old_values, new_values, changes, ip_address, user_agent, created_at
		FROM audit_logs
		WHERE tenant_id = $1
	`
	args := []interface{}{criteria.TenantID}
	argCount := 1

	if criteria.ResourceType != "" {
		argCount++
		query += fmt.Sprintf(" AND resource_type = $%d", argCount)
		args = append(args, criteria.ResourceType)
	}

	if criteria.ResourceID != nil {
		argCount++
		query += fmt.Sprintf(" AND resource_id = $%d", argCount)
		args = append(args, *criteria.ResourceID)
	}

	if criteria.UserID != nil {
		argCount++
		query += fmt.Sprintf(" AND user_id = $%d", argCount)
		args = append(args, *criteria.UserID)
	}

	if criteria.Action != "" {
		argCount++
		query += fmt.Sprintf(" AND action = $%d", argCount)
		args = append(args, criteria.Action)
	}

	if criteria.FromDate != nil {
		argCount++
		query += fmt.Sprintf(" AND created_at >= $%d", argCount)
		args = append(args, *criteria.FromDate)
	}

	if criteria.ToDate != nil {
		argCount++
		query += fmt.Sprintf(" AND created_at <= $%d", argCount)
		args = append(args, *criteria.ToDate)
	}

	// Count total
	countQuery := "SELECT COUNT(*) FROM (" + query + ") AS count_query"
	var total int
	if err := l.db.QueryRow(ctx, countQuery, args...).Scan(&total); err != nil {
		total = 0
	}

	// Add pagination
	argCount++
	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d", argCount)
	args = append(args, criteria.Limit)

	if criteria.Offset > 0 {
		argCount++
		query += fmt.Sprintf(" OFFSET $%d", argCount)
		args = append(args, criteria.Offset)
	}

	rows, err := l.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var entries []Entry
	for rows.Next() {
		var e Entry
		err := rows.Scan(
			&e.ID, &e.TenantID, &e.UserID, &e.Action, &e.ResourceType, &e.ResourceID,
			&e.OldValues, &e.NewValues, &e.Changes, &e.IPAddress, &e.UserAgent, &e.CreatedAt,
		)
		if err != nil {
			continue
		}
		entries = append(entries, e)
	}

	return &QueryResult{
		Entries: entries,
		Total:   total,
	}, nil
}
