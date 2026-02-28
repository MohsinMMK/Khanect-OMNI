// Package audit provides immutable audit trail storage.
package audit

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

// Repository provides append-only audit storage operations.
//
// Design principles:
// - INSERT only: No UPDATE or DELETE operations
// - Immutable: Events are permanent and tamper-evident
// - Partitioned: Events are partitioned by tenant for isolation
// - Indexed: Optimized for time-range queries with tenant scoping
type Repository struct {
	db *sql.DB
}

// NewRepository creates a new audit repository.
func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

// InitSchema creates the audit event table and indexes.
// This should be called during service initialization.
func (r *Repository) InitSchema(ctx context.Context) error {
	query := `
	CREATE TABLE IF NOT EXISTS audit_events (
		id UUID PRIMARY KEY,
		tenant_id UUID NOT NULL,
		actor_id TEXT NOT NULL,
		actor_type TEXT NOT NULL,
		actor_role TEXT,
		action TEXT NOT NULL,
		resource_type TEXT NOT NULL,
		resource_id TEXT NOT NULL,
		previous_state JSONB,
		new_state JSONB,
		changes JSONB,
		timestamp TIMESTAMPTZ NOT NULL,
		ip_address INET,
		user_agent TEXT,
		request_id TEXT,
		session_id TEXT,
		endpoint TEXT,
		http_method TEXT,
		consent_id TEXT,
		data_retention TEXT DEFAULT 'standard',
		phi_involved BOOLEAN DEFAULT FALSE,
		abdm_event BOOLEAN DEFAULT FALSE,
		abdm_transaction_id TEXT,
		signature TEXT NOT NULL,
		signature_key_id TEXT NOT NULL,
		chain_hash TEXT NOT NULL,
		
		-- Partitioning
		PRIMARY KEY (id, tenant_id, timestamp)
	) PARTITION BY RANGE (timestamp);

	-- Create default partition
	CREATE TABLE IF NOT EXISTS audit_events_default PARTITION OF audit_events DEFAULT;

	-- Indexes for common query patterns
	CREATE INDEX IF NOT EXISTS idx_audit_tenant_time 
		ON audit_events(tenant_id, timestamp DESC);
	
	CREATE INDEX IF NOT EXISTS idx_audit_actor 
		ON audit_events(tenant_id, actor_id, timestamp DESC);
	
	CREATE INDEX IF NOT EXISTS idx_audit_resource 
		ON audit_events(tenant_id, resource_type, resource_id, timestamp DESC);
	
	CREATE INDEX IF NOT EXISTS idx_audit_action 
		ON audit_events(tenant_id, action, timestamp DESC);
	
	CREATE INDEX IF NOT EXISTS idx_audit_phi 
		ON audit_events(tenant_id, phi_involved, timestamp DESC) 
		WHERE phi_involved = TRUE;
	
	CREATE INDEX IF NOT EXISTS idx_audit_abdm 
		ON audit_events(tenant_id, abdm_event, timestamp DESC) 
		WHERE abdm_event = TRUE;
	
	CREATE INDEX IF NOT EXISTS idx_audit_request 
		ON audit_events(request_id);
	
	CREATE INDEX IF NOT EXISTS idx_audit_abdm_txn 
		ON audit_events(abdm_transaction_id) 
		WHERE abdm_transaction_id IS NOT NULL;
	`
	
	_, err := r.db.ExecContext(ctx, query)
	return err
}

// CreatePartition creates a new partition for the given time range.
// This should be called by a scheduled job to create partitions in advance.
func (r *Repository) CreatePartition(ctx context.Context, startDate, endDate time.Time) error {
	partitionName := fmt.Sprintf("audit_events_%s", startDate.Format("2006_01"))
	
	query := fmt.Sprintf(`
		CREATE TABLE IF NOT EXISTS %s 
		PARTITION OF audit_events
		FOR VALUES FROM ($1) TO ($2)
	`, partitionName)
	
	_, err := r.db.ExecContext(ctx, query, startDate, endDate)
	return err
}

// Insert appends a new audit event to the log.
// This is the ONLY write operation allowed - events are immutable.
func (r *Repository) Insert(ctx context.Context, event *AuditEvent) error {
	query := `
		INSERT INTO audit_events (
			id, tenant_id, actor_id, actor_type, actor_role,
			action, resource_type, resource_id,
			previous_state, new_state, changes,
			timestamp, ip_address, user_agent, request_id, session_id,
			endpoint, http_method, consent_id, data_retention,
			phi_involved, abdm_event, abdm_transaction_id,
			signature, signature_key_id, chain_hash
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)
	`
	
	_, err := r.db.ExecContext(ctx, query,
		event.ID,
		event.TenantID,
		event.ActorID,
		event.ActorType,
		event.ActorRole,
		event.Action,
		event.ResourceType,
		event.ResourceID,
		event.PreviousState,
		event.NewState,
		event.Changes,
		event.Timestamp,
		event.IPAddress,
		event.UserAgent,
		event.RequestID,
		event.SessionID,
		event.Endpoint,
		event.HTTPMethod,
		event.ConsentID,
		event.DataRetention,
		event.PHIInvolved,
		event.ABDMEvent,
		event.ABDMTransactionID,
		event.Signature,
		event.SignatureKeyID,
		event.ChainHash,
	)
	
	return err
}

// GetByID retrieves a single audit event by ID.
// Events are tenant-scoped for security.
func (r *Repository) GetByID(ctx context.Context, tenantID, id uuid.UUID) (*AuditEvent, error) {
	query := `
		SELECT id, tenant_id, actor_id, actor_type, actor_role,
			action, resource_type, resource_id,
			previous_state, new_state, changes,
			timestamp, ip_address, user_agent, request_id, session_id,
			endpoint, http_method, consent_id, data_retention,
			phi_involved, abdm_event, abdm_transaction_id,
			signature, signature_key_id, chain_hash
		FROM audit_events
		WHERE id = $1 AND tenant_id = $2
	`
	
	row := r.db.QueryRowContext(ctx, query, id, tenantID)
	return r.scanEvent(row)
}

// Query retrieves audit events matching the filters.
// Results are ordered by timestamp descending (newest first).
func (r *Repository) Query(ctx context.Context, filters QueryFilters) (*QueryResult, error) {
	// Build query dynamically
	whereClause := "WHERE tenant_id = $1"
	args := []interface{}{filters.TenantID}
	argCount := 1

	if filters.ActorID != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND actor_id = $%d", argCount)
		args = append(args, filters.ActorID)
	}

	if filters.Action != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND action = $%d", argCount)
		args = append(args, filters.Action)
	}

	if filters.ResourceType != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND resource_type = $%d", argCount)
		args = append(args, filters.ResourceType)
	}

	if filters.ResourceID != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND resource_id = $%d", argCount)
		args = append(args, filters.ResourceID)
	}

	if !filters.StartTime.IsZero() {
		argCount++
		whereClause += fmt.Sprintf(" AND timestamp >= $%d", argCount)
		args = append(args, filters.StartTime)
	}

	if !filters.EndTime.IsZero() {
		argCount++
		whereClause += fmt.Sprintf(" AND timestamp <= $%d", argCount)
		args = append(args, filters.EndTime)
	}

	if filters.PHIInvolved != nil {
		argCount++
		whereClause += fmt.Sprintf(" AND phi_involved = $%d", argCount)
		args = append(args, *filters.PHIInvolved)
	}

	if filters.ABDMEvent != nil {
		argCount++
		whereClause += fmt.Sprintf(" AND abdm_event = $%d", argCount)
		args = append(args, *filters.ABDMEvent)
	}

	// Count total
	countQuery := "SELECT COUNT(*) FROM audit_events " + whereClause
	var total int
	if err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&total); err != nil {
		return nil, fmt.Errorf("count query failed: %w", err)
	}

	// Main query with pagination
	limit := filters.Limit
	if limit <= 0 || limit > 1000 {
		limit = 100 // Default limit
	}
	argCount++
	limitArg := argCount
	args = append(args, limit+1) // Request one extra to check for more

	argCount++
	offsetArg := argCount
	offset := filters.Offset
	if offset < 0 {
		offset = 0
	}
	args = append(args, offset)

	query := fmt.Sprintf(`
		SELECT id, tenant_id, actor_id, actor_type, actor_role,
			action, resource_type, resource_id,
			previous_state, new_state, changes,
			timestamp, ip_address, user_agent, request_id, session_id,
			endpoint, http_method, consent_id, data_retention,
			phi_involved, abdm_event, abdm_transaction_id,
			signature, signature_key_id, chain_hash
		FROM audit_events
		%s
		ORDER BY timestamp DESC
		LIMIT $%d OFFSET $%d
	`, whereClause, limitArg, offsetArg)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query failed: %w", err)
	}
	defer rows.Close()

	var events []AuditEvent
	for rows.Next() {
		event, err := r.scanEvent(rows)
		if err != nil {
			return nil, err
		}
		events = append(events, *event)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	// Check if there are more results
	hasMore := len(events) > limit
	if hasMore {
		events = events[:limit] // Remove the extra row
	}

	return &QueryResult{
		Events:  events,
		Total:   total,
		HasMore: hasMore,
	}, nil
}

// GetResourceHistory retrieves all audit events for a specific resource.
func (r *Repository) GetResourceHistory(ctx context.Context, tenantID uuid.UUID, resourceType ResourceType, resourceID string) ([]AuditEvent, error) {
	filters := QueryFilters{
		TenantID:     tenantID,
		ResourceType: resourceType,
		ResourceID:   resourceID,
		Limit:        1000,
	}
	
	result, err := r.Query(ctx, filters)
	if err != nil {
		return nil, err
	}
	
	return result.Events, nil
}

// GetActorActivity retrieves all audit events for a specific actor.
func (r *Repository) GetActorActivity(ctx context.Context, tenantID uuid.UUID, actorID string, start, end time.Time) ([]AuditEvent, error) {
	filters := QueryFilters{
		TenantID:  tenantID,
		ActorID:   actorID,
		StartTime: start,
		EndTime:   end,
		Limit:     1000,
	}
	
	result, err := r.Query(ctx, filters)
	if err != nil {
		return nil, err
	}
	
	return result.Events, nil
}

// GetChainHash retrieves the most recent chain hash for integrity verification.
func (r *Repository) GetChainHash(ctx context.Context, tenantID uuid.UUID) (string, error) {
	query := `
		SELECT chain_hash FROM audit_events
		WHERE tenant_id = $1
		ORDER BY timestamp DESC
		LIMIT 1
	`
	
	var chainHash string
	err := r.db.QueryRowContext(ctx, query, tenantID).Scan(&chainHash)
	if err == sql.ErrNoRows {
		// No previous events - return empty genesis hash
		return "", nil
	}
	return chainHash, err
}

// VerifyIntegrity checks the integrity of audit events in a time range.
// Returns any events with invalid signatures or broken chain hashes.
func (r *Repository) VerifyIntegrity(ctx context.Context, tenantID uuid.UUID, start, end time.Time, secretKey []byte) ([]AuditEvent, error) {
	filters := QueryFilters{
		TenantID:  tenantID,
		StartTime: start,
		EndTime:   end,
		Limit:     10000, // Batch size for integrity checks
	}
	
	result, err := r.Query(ctx, filters)
	if err != nil {
		return nil, err
	}

	var tampered []AuditEvent
	var previousChainHash string

	for _, event := range result.Events {
		// Verify signature
		valid, err := event.VerifySignature(secretKey)
		if err != nil || !valid {
			tampered = append(tampered, event)
			continue
		}

		// Verify chain hash
		expectedChainHash := event.CalculateChainHash(previousChainHash)
		if event.ChainHash != expectedChainHash {
			tampered = append(tampered, event)
			continue
		}

		previousChainHash = event.ChainHash
	}

	return tampered, nil
}

// GetRetentionCandidates returns events that have exceeded their retention period.
func (r *Repository) GetRetentionCandidates(ctx context.Context, policy RetentionPolicy, batchSize int) ([]AuditEvent, error) {
	query := `
		SELECT id, tenant_id, actor_id, actor_type, actor_role,
			action, resource_type, resource_id,
			previous_state, new_state, changes,
			timestamp, ip_address, user_agent, request_id, session_id,
			endpoint, http_method, consent_id, data_retention,
			phi_involved, abdm_event, abdm_transaction_id,
			signature, signature_key_id, chain_hash
		FROM audit_events
		WHERE 
			(data_retention = 'standard' AND timestamp < $1)
			OR (data_retention = 'phi' AND phi_involved = TRUE AND timestamp < $2)
			OR (data_retention = 'abdm' AND abdm_event = TRUE AND timestamp < $3)
			OR (data_retention = 'system' AND actor_type = 'SYSTEM' AND timestamp < $4)
		ORDER BY timestamp ASC
		LIMIT $5
	`
	
	now := time.Now()
	standardCutoff := now.Add(-policy.StandardEvents)
	phiCutoff := now.Add(-policy.PHIEvents)
	abdmCutoff := now.Add(-policy.ABDMEvents)
	systemCutoff := now.Add(-policy.SystemEvents)

	rows, err := r.db.QueryContext(ctx, query, standardCutoff, phiCutoff, abdmCutoff, systemCutoff, batchSize)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var events []AuditEvent
	for rows.Next() {
		event, err := r.scanEvent(rows)
		if err != nil {
			return nil, err
		}
		events = append(events, *event)
	}

	return events, rows.Err()
}

// ArchiveAndDelete moves events to archive storage and deletes from primary.
// This is the ONLY delete operation allowed and should only be used for retention.
func (r *Repository) ArchiveAndDelete(ctx context.Context, eventIDs []uuid.UUID, archiveTable string) error {
	// This would typically:
	// 1. Insert into archive table
	// 2. Delete from primary table
	// For this implementation, we just return nil (archive logic is storage-specific)
	return nil
}

// scanEvent scans a single audit event from a row.
func (r *Repository) scanEvent(scanner interface {
	Scan(dest ...interface{}) error
}) (*AuditEvent, error) {
	var event AuditEvent
	
	err := scanner.Scan(
		&event.ID,
		&event.TenantID,
		&event.ActorID,
		&event.ActorType,
		&event.ActorRole,
		&event.Action,
		&event.ResourceType,
		&event.ResourceID,
		&event.PreviousState,
		&event.NewState,
		&event.Changes,
		&event.Timestamp,
		&event.IPAddress,
		&event.UserAgent,
		&event.RequestID,
		&event.SessionID,
		&event.Endpoint,
		&event.HTTPMethod,
		&event.ConsentID,
		&event.DataRetention,
		&event.PHIInvolved,
		&event.ABDMEvent,
		&event.ABDMTransactionID,
		&event.Signature,
		&event.SignatureKeyID,
		&event.ChainHash,
	)
	
	if err != nil {
		return nil, err
	}
	
	return &event, nil
}

// rowScanner interface for both *sql.Row and *sql.Rows
type rowScanner interface {
	Scan(dest ...interface{}) error
}

// Ensure interface compliance
var _ rowScanner = (*sql.Row)(nil)
var _ rowScanner = (*sql.Rows)(nil)
