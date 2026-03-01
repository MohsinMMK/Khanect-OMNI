# EVID-P08-backend-idempotency-20260227.md

## Workflow Idempotency Patterns

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 08 - Redis And Temporal Workflow Platform  
**Subagent:** Backend Platform Engineer (Subagent 3)  
**Date:** 2026-02-27  
**Status:** Complete

---

## Table of Contents

1. [Why Idempotency Matters](#why-idempotency-matters)
2. [Idempotency Key Generation](#idempotency-key-generation)
3. [Idempotency Store](#idempotency-store)
4. [Request Deduplication](#request-deduplication)
5. [Response Caching](#response-caching)
6. [Cleanup Strategies](#cleanup-strategies)
7. [Implementation Examples](#implementation-examples)
8. [Testing Idempotency](#testing-idempotency)

---

## Why Idempotency Matters

### Healthcare Workflow Scenarios

| Scenario | Risk Without Idempotency | Impact |
|----------|-------------------------|--------|
| Duplicate appointment booking | Double-booked slot | Patient confusion, resource waste |
| Duplicate billing charge | Multiple charges | Financial loss, compliance violation |
| Duplicate medication order | Over-medication | Patient safety risk |
| Duplicate lab request | Unnecessary tests | Cost, patient burden |
| Duplicate notification | Spam | User experience degradation |

### Temporal-Specific Considerations

```
Workflow Retry Scenario:
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Request    │───▶│  Temporal   │───▶│  Activity   │
│  (book appt)│    │  Workflow   │    │  (charge)   │
└─────────────┘    └─────────────┘    └─────────────┘
                          │
                          ▼ (Retry after failure)
                   ┌─────────────┐    ┌─────────────┐
                   │  Workflow   │───▶│  Activity   │
                   │  Retry #2   │    │  (charge!)  │
                   └─────────────┘    └─────────────┘
                          
WITHOUT IDEMPOTENCY: Patient charged TWICE
```

### Idempotency Guarantees

| Guarantee Level | Description | Use Case |
|----------------|-------------|----------|
| **Exactly Once** | Operation executes exactly once | Payment processing |
| **At Least Once** | Operation may execute multiple times with same result | Email notifications |
| **At Most Once** | Operation executes zero or one time | Resource allocation |

---

## Idempotency Key Generation

### Key Structure

```
Format: {prefix}:{entity}:{operation}:{hash}
Example: apt:pt-12345:book:a7f3b2c8d9e1

Components:
- prefix: Short identifier (apt=appointment, bill=billing, etc.)
- entity: Entity identifier (patient ID, appointment ID)
- operation: Operation type (book, cancel, charge)
- hash: Deterministic hash of request content
```

### Generation Strategies

```go
// backend/idempotency/key.go
package idempotency

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"sort"
	"strings"
)

// KeyGenerator creates deterministic idempotency keys
type KeyGenerator struct {
	prefix string
}

// NewKeyGenerator creates a generator with given prefix
func NewKeyGenerator(prefix string) *KeyGenerator {
	return &KeyGenerator{prefix: prefix}
}

// Generate creates an idempotency key from input parameters
func (g *KeyGenerator) Generate(entityID, operation string, params map[string]interface{}) string {
	// Sort keys for deterministic ordering
	keys := make([]string, 0, len(params))
	for k := range params {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	
	// Build canonical string
	var parts []string
	for _, k := range keys {
		parts = append(parts, fmt.Sprintf("%s=%v", k, params[k]))
	}
	canonical := strings.Join(parts, "&")
	
	// Hash the canonical string
	hash := sha256.Sum256([]byte(canonical))
	hashStr := hex.EncodeToString(hash[:])[:16]
	
	return fmt.Sprintf("%s:%s:%s:%s", g.prefix, entityID, operation, hashStr)
}

// GenerateWithTimestamp includes timestamp for time-bounded idempotency
func (g *KeyGenerator) GenerateWithTimestamp(
	entityID, operation string, 
	params map[string]interface{},
	timeWindow string, // e.g., "2024-01-15" for daily window
) string {
	params["_window"] = timeWindow
	return g.Generate(entityID, operation, params)
}
```

### Usage Examples

```go
// Appointment booking
aptGen := idempotency.NewKeyGenerator("apt")
key := aptGen.Generate(
    "pt-12345",
    "book",
    map[string]interface{}{
        "doctor_id": "dr-67890",
        "date": "2024-03-15",
        "time": "14:30",
    },
)
// Result: apt:pt-12345:book:a7f3b2c8d9e1

// Billing charge
billGen := idempotency.NewKeyGenerator("bill")
key := billGen.Generate(
    "inv-54321",
    "charge",
    map[string]interface{}{
        "amount": 50000,
        "currency": "INR",
        "method": "upi",
    },
)
// Result: bill:inv-54321:charge:8e9d2c1f4a5b
```

---

## Idempotency Store

### Redis Implementation (Recommended)

```go
// backend/idempotency/store_redis.go
package idempotency

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

// RedisStore implements idempotency storage using Redis
type RedisStore struct {
	client     *redis.Client
	keyPrefix  string
	ttl        time.Duration
}

// IdempotencyRecord stores request/response data
type IdempotencyRecord struct {
	Key        string                 `json:"key"`
	Status     string                 `json:"status"`     // "pending", "completed", "failed"
	Request    map[string]interface{} `json:"request"`
	Response   map[string]interface{} `json:"response,omitempty"`
	Error      string                 `json:"error,omitempty"`
	CreatedAt  time.Time              `json:"created_at"`
	CompletedAt *time.Time            `json:"completed_at,omitempty"`
	TenantID   string                 `json:"tenant_id"`
}

// NewRedisStore creates a new Redis-backed idempotency store
func NewRedisStore(client *redis.Client, ttl time.Duration) *RedisStore {
	return &RedisStore{
		client:    client,
		keyPrefix: "idempotency:",
		ttl:       ttl,
	}
}

// Check verifies if a request has been processed
func (s *RedisStore) Check(ctx context.Context, key string) (*IdempotencyRecord, error) {
	data, err := s.client.Get(ctx, s.keyPrefix+key).Result()
	if err == redis.Nil {
		return nil, nil // No record found
	}
	if err != nil {
		return nil, fmt.Errorf("redis get failed: %w", err)
	}

	var record IdempotencyRecord
	if err := json.Unmarshal([]byte(data), &record); err != nil {
		return nil, fmt.Errorf("unmarshal failed: %w", err)
	}

	return &record, nil
}

// Start marks a request as in-progress (distributed lock)
func (s *RedisStore) Start(ctx context.Context, key string, request map[string]interface{}, tenantID string) (bool, error) {
	record := IdempotencyRecord{
		Key:       key,
		Status:    "pending",
		Request:   request,
		CreatedAt: time.Now(),
		TenantID:  tenantID,
	}

	data, err := json.Marshal(record)
	if err != nil {
		return false, err
	}

	// Use SET NX (only if not exists) for atomic operation
	ok, err := s.client.SetNX(ctx, s.keyPrefix+key, data, s.ttl).Result()
	if err != nil {
		return false, fmt.Errorf("redis setnx failed: %w", err)
	}

	return ok, nil
}

// Complete marks a request as completed with response
func (s *RedisStore) Complete(ctx context.Context, key string, response map[string]interface{}) error {
	data, err := s.client.Get(ctx, s.keyPrefix+key).Result()
	if err != nil {
		return fmt.Errorf("failed to get record: %w", err)
	}

	var record IdempotencyRecord
	if err := json.Unmarshal([]byte(data), &record); err != nil {
		return err
	}

	record.Status = "completed"
	record.Response = response
	now := time.Now()
	record.CompletedAt = &now

	newData, err := json.Marshal(record)
	if err != nil {
		return err
	}

	return s.client.Set(ctx, s.keyPrefix+key, newData, s.ttl).Err()
}

// Fail marks a request as failed
func (s *RedisStore) Fail(ctx context.Context, key string, errMsg string) error {
	data, err := s.client.Get(ctx, s.keyPrefix+key).Result()
	if err != nil {
		return fmt.Errorf("failed to get record: %w", err)
	}

	var record IdempotencyRecord
	if err := json.Unmarshal([]byte(data), &record); err != nil {
		return err
	}

	record.Status = "failed"
	record.Error = errMsg
	now := time.Now()
	record.CompletedAt = &now

	newData, err := json.Marshal(record)
	if err != nil {
		return err
	}

	return s.client.Set(ctx, s.keyPrefix+key, newData, s.ttl).Err()
}

// ExtendTTL extends the TTL for a pending operation
func (s *RedisStore) ExtendTTL(ctx context.Context, key string, duration time.Duration) error {
	return s.client.Expire(ctx, s.keyPrefix+key, duration).Err()
}
```

### Postgres Implementation (Alternative)

```go
// backend/idempotency/store_postgres.go
package idempotency

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"github.com/lib/pq"
)

// PostgresStore implements idempotency storage using PostgreSQL
type PostgresStore struct {
	db    *sql.DB
	table string
}

// NewPostgresStore creates a new Postgres-backed idempotency store
func NewPostgresStore(db *sql.DB) *PostgresStore {
	return &PostgresStore{
		db:    db,
		table: "idempotency_keys",
	}
}

// Initialize creates the required table
func (s *PostgresStore) Initialize(ctx context.Context) error {
	query := fmt.Sprintf(`
		CREATE TABLE IF NOT EXISTS %s (
			idempotency_key VARCHAR(255) PRIMARY KEY,
			tenant_id VARCHAR(64) NOT NULL,
			status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
			request JSONB NOT NULL,
			response JSONB,
			error_message TEXT,
			created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
			completed_at TIMESTAMP WITH TIME ZONE,
			expires_at TIMESTAMP WITH TIME ZONE NOT NULL
		);
		
		CREATE INDEX IF NOT EXISTS idx_idempotency_tenant ON %s(tenant_id);
		CREATE INDEX IF NOT EXISTS idx_idempotency_expires ON %s(expires_at);
	`, s.table, s.table, s.table)

	_, err := s.db.ExecContext(ctx, query)
	return err
}

// Check verifies if a request has been processed
func (s *PostgresStore) Check(ctx context.Context, key string) (*IdempotencyRecord, error) {
	query := fmt.Sprintf(`
		SELECT tenant_id, status, request, response, error_message, 
		       created_at, completed_at
		FROM %s
		WHERE idempotency_key = $1 AND expires_at > NOW()
	`, s.table)

	var record IdempotencyRecord
	record.Key = key
	
	err := s.db.QueryRowContext(ctx, query, key).Scan(
		&record.TenantID,
		&record.Status,
		&record.Request,
		&record.Response,
		&record.Error,
		&record.CreatedAt,
		&record.CompletedAt,
	)
	
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	return &record, nil
}

// Start marks a request as in-progress
func (s *PostgresStore) Start(ctx context.Context, key string, request map[string]interface{}, tenantID string) (bool, error) {
	query := fmt.Sprintf(`
		INSERT INTO %s (idempotency_key, tenant_id, status, request, expires_at)
		VALUES ($1, $2, 'pending', $3, NOW() + INTERVAL '24 hours')
		ON CONFLICT (idempotency_key) DO NOTHING
		RETURNING idempotency_key
	`, s.table)

	var returnedKey string
	err := s.db.QueryRowContext(ctx, query, key, tenantID, request).Scan(&returnedKey)
	
	if err == sql.ErrNoRows {
		return false, nil // Key already exists
	}
	if err != nil {
		return false, err
	}

	return true, nil
}

// Complete marks a request as completed
func (s *PostgresStore) Complete(ctx context.Context, key string, response map[string]interface{}) error {
	query := fmt.Sprintf(`
		UPDATE %s
		SET status = 'completed',
		    response = $2,
		    completed_at = NOW()
		WHERE idempotency_key = $1
	`, s.table)

	_, err := s.db.ExecContext(ctx, query, key, response)
	return err
}

// Fail marks a request as failed
func (s *PostgresStore) Fail(ctx context.Context, key string, errMsg string) error {
	query := fmt.Sprintf(`
		UPDATE %s
		SET status = 'failed',
		    error_message = $2,
		    completed_at = NOW()
		WHERE idempotency_key = $1
	`, s.table)

	_, err := s.db.ExecContext(ctx, query, key, errMsg)
	return err
}

// Cleanup removes expired records
func (s *PostgresStore) Cleanup(ctx context.Context) error {
	query := fmt.Sprintf(`DELETE FROM %s WHERE expires_at < NOW()`, s.table)
	_, err := s.db.ExecContext(ctx, query)
	return err
}
```

---

## Request Deduplication

### Deduplication Middleware

```go
// backend/idempotency/middleware.go
package idempotency

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
)

// Middleware provides HTTP middleware for idempotency
type Middleware struct {
	store *RedisStore
}

// NewMiddleware creates idempotency middleware
func NewMiddleware(store *RedisStore) *Middleware {
	return &Middleware{store: store}
}

// Handler wraps an HTTP handler with idempotency
func (m *Middleware) Handler(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Extract idempotency key from header
		key := r.Header.Get("Idempotency-Key")
		if key == "" {
			// No idempotency requested, proceed normally
			next(w, r)
			return
		}

		// Extract tenant ID from context
		tenantID := r.Context().Value("tenant_id").(string)

		// Check existing record
		record, err := m.store.Check(r.Context(), key)
		if err != nil {
			http.Error(w, "Internal error", http.StatusInternalServerError)
			return
		}

		if record != nil {
			// Request already processed
			switch record.Status {
			case "completed":
				w.Header().Set("Content-Type", "application/json")
				w.Header().Set("X-Idempotency-Replay", "true")
				w.WriteHeader(http.StatusOK)
				json.NewEncoder(w).Encode(record.Response)
				return
			case "pending":
				w.Header().Set("Retry-After", "5")
				http.Error(w, "Request in progress", http.StatusConflict)
				return
			case "failed":
				w.Header().Set("Content-Type", "application/json")
				w.Header().Set("X-Idempotency-Replay", "true")
				w.WriteHeader(http.StatusUnprocessableEntity)
				json.NewEncoder(w).Encode(map[string]string{"error": record.Error})
				return
			}
		}

		// Parse request body for storage
		var requestBody map[string]interface{}
		if err := json.NewDecoder(r.Body).Decode(&requestBody); err != nil {
			requestBody = make(map[string]interface{})
		}

		// Start tracking this request
		acquired, err := m.store.Start(r.Context(), key, requestBody, tenantID)
		if err != nil {
			http.Error(w, "Internal error", http.StatusInternalServerError)
			return
		}
		if !acquired {
			http.Error(w, "Request already in progress", http.StatusConflict)
			return
		}

		// Create response recorder
		rr := &responseRecorder{ResponseWriter: w, statusCode: 200}
		
		// Execute handler
		next(rr, r)

		// Store result
		if rr.statusCode >= 200 && rr.statusCode < 300 {
			var response map[string]interface{}
			json.Unmarshal(rr.body, &response)
			m.store.Complete(r.Context(), key, response)
		} else {
			m.store.Fail(r.Context(), key, string(rr.body))
		}
	}
}

type responseRecorder struct {
	http.ResponseWriter
	statusCode int
	body       []byte
}

func (rr *responseRecorder) WriteHeader(code int) {
	rr.statusCode = code
	rr.ResponseWriter.WriteHeader(code)
}

func (rr *responseRecorder) Write(p []byte) (int, error) {
	rr.body = append(rr.body, p...)
	return rr.ResponseWriter.Write(p)
}
```

### Workflow-Level Deduplication

```go
// backend/idempotency/workflow.go
package idempotency

import (
	"context"
	"fmt"

	"go.temporal.io/sdk/workflow"
)

// WorkflowGuard provides idempotency checks within workflows
type WorkflowGuard struct {
	store *RedisStore
}

// CheckAndExecute performs idempotent workflow execution
func (g *WorkflowGuard) CheckAndExecute(
	ctx workflow.Context,
	idempotencyKey string,
	execute func() error,
) error {
	logger := workflow.GetLogger(ctx)

	// Check if already completed
	var record *IdempotencyRecord
	err := workflow.ExecuteActivity(
		ctx,
		CheckIdempotencyActivity,
		idempotencyKey,
	).Get(ctx, &record)

	if err != nil {
		return fmt.Errorf("idempotency check failed: %w", err)
	}

	if record != nil {
		switch record.Status {
		case "completed":
			logger.Info("Workflow already completed, returning cached result",
				"idempotency_key", idempotencyKey)
			return nil
		case "pending":
			// Wait for completion
			logger.Info("Workflow in progress, waiting",
				"idempotency_key", idempotencyKey)
			return workflow.Sleep(ctx, 5*time.Second)
		case "failed":
			// Retry on previous failure (idempotent retry)
			logger.Info("Previous attempt failed, retrying",
				"idempotency_key", idempotencyKey,
				"error", record.Error)
		}
	}

	// Mark as pending
	err = workflow.ExecuteActivity(
		ctx,
		StartIdempotencyActivity,
		idempotencyKey,
	).Get(ctx, nil)

	if err != nil {
		return fmt.Errorf("failed to start idempotency tracking: %w", err)
	}

	// Execute the operation
	execErr := execute()

	// Record result
	if execErr != nil {
		_ = workflow.ExecuteActivity(
			ctx,
			FailIdempotencyActivity,
			idempotencyKey,
			execErr.Error(),
		).Get(ctx, nil)
		return execErr
	}

	_ = workflow.ExecuteActivity(
		ctx,
		CompleteIdempotencyActivity,
		idempotencyKey,
	).Get(ctx, nil)

	return nil
}

// Idempotency Activities (to be registered with worker)
func CheckIdempotencyActivity(ctx context.Context, key string) (*IdempotencyRecord, error) {
	store := GetStoreFromContext(ctx)
	return store.Check(ctx, key)
}

func StartIdempotencyActivity(ctx context.Context, key string) error {
	store := GetStoreFromContext(ctx)
	_, err := store.Start(ctx, key, nil, "")
	return err
}

func CompleteIdempotencyActivity(ctx context.Context, key string) error {
	store := GetStoreFromContext(ctx)
	return store.Complete(ctx, key, nil)
}

func FailIdempotencyActivity(ctx context.Context, key, errMsg string) error {
	store := GetStoreFromContext(ctx)
	return store.Fail(ctx, key, errMsg)
}
```

---

## Response Caching

### Cache Structure

```
Redis Key: idempotency:{key}
Value: {
  "key": "apt:pt-123:book:abc123",
  "status": "completed",
  "request": {...},
  "response": {
    "appointment_id": "apt-789",
    "doctor_id": "dr-456",
    "scheduled_at": "2024-03-15T14:30:00Z"
  },
  "created_at": "2024-03-15T10:00:00Z",
  "completed_at": "2024-03-15T10:00:05Z"
}
TTL: 24 hours
```

### Cache Invalidation Rules

| Trigger | Action | Example |
|---------|--------|---------|
| Time-based | Auto-expire after TTL | 24 hours default |
| Event-based | Invalidate on related change | Cancel appointment → invalidate booking key |
| Manual | Admin force invalidation | Compliance request |
| Tenant change | Invalidate all tenant keys | Data migration |

```go
// backend/idempotency/cache.go
package idempotency

import (
	"context"
	"fmt"
	"strings"

	"github.com/redis/go-redis/v9"
)

// CacheManager handles cache invalidation
type CacheManager struct {
	client    *redis.Client
	keyPrefix string
}

// InvalidateKey removes a specific idempotency key
func (cm *CacheManager) InvalidateKey(ctx context.Context, key string) error {
	return cm.client.Del(ctx, cm.keyPrefix+key).Err()
}

// InvalidateByEntity removes all keys for an entity
func (cm *CacheManager) InvalidateByEntity(ctx context.Context, entityPrefix, entityID string) error {
	pattern := fmt.Sprintf("%s%s:%s:*", cm.keyPrefix, entityPrefix, entityID)
	return cm.invalidatePattern(ctx, pattern)
}

// InvalidateByTenant removes all keys for a tenant
func (cm *CacheManager) InvalidateByTenant(ctx context.Context, tenantID string) error {
	// This requires scanning as tenant is in the value, not key
	pattern := fmt.Sprintf("%s*", cm.keyPrefix)
	
	var cursor uint64
	for {
		keys, nextCursor, err := cm.client.Scan(ctx, cursor, pattern, 100).Result()
		if err != nil {
			return err
		}

		for _, key := range keys {
			data, err := cm.client.Get(ctx, key).Result()
			if err != nil {
				continue
			}
			if strings.Contains(data, fmt.Sprintf(`"tenant_id":"%s"`, tenantID)) {
				cm.client.Del(ctx, key)
			}
		}

		cursor = nextCursor
		if cursor == 0 {
			break
		}
	}
	return nil
}

func (cm *CacheManager) invalidatePattern(ctx context.Context, pattern string) error {
	var cursor uint64
	for {
		keys, nextCursor, err := cm.client.Scan(ctx, cursor, pattern, 100).Result()
		if err != nil {
			return err
		}

		if len(keys) > 0 {
			cm.client.Del(ctx, keys...)
		}

		cursor = nextCursor
		if cursor == 0 {
			break
		}
	}
	return nil
}
```

---

## Cleanup Strategies

### Automated Cleanup

```go
// backend/idempotency/cleanup.go
package idempotency

import (
	"context"
	"time"
)

// CleanupJob periodically removes expired idempotency records
type CleanupJob struct {
	redisStore    *RedisStore
	postgresStore *PostgresStore
	interval      time.Duration
}

// NewCleanupJob creates a cleanup job
func NewCleanupJob(redisStore *RedisStore, postgresStore *PostgresStore, interval time.Duration) *CleanupJob {
	return &CleanupJob{
		redisStore:    redisStore,
		postgresStore: postgresStore,
		interval:      interval,
	}
}

// Start begins the cleanup loop
func (j *CleanupJob) Start(ctx context.Context) {
	ticker := time.NewTicker(j.interval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			j.runCleanup(ctx)
		}
	}
}

func (j *CleanupJob) runCleanup(ctx context.Context) {
	// Redis: Keys auto-expire via TTL, no manual cleanup needed
	// But we can log stats
	
	// Postgres: Manual cleanup required
	if j.postgresStore != nil {
		err := j.postgresStore.Cleanup(ctx)
		if err != nil {
			// Log error
		}
	}
}
```

### Retention Policies

| Data Type | Storage | Retention | Cleanup |
|-----------|---------|-----------|---------|
| Pending operations | Redis | 10 minutes | Auto-expire |
| Completed operations | Redis | 24 hours | Auto-expire |
| Failed operations | Redis | 7 days | Auto-expire |
| Audit records | Postgres | 7 years | Manual archive |

---

## Implementation Examples

### Go (Complete Integration)

```go
// backend/workflows/appointments/idempotent_booking.go
package appointments

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/workflow"
	"khanect/backend/idempotency"
)

// IdempotentBookingWorkflow ensures exactly-once booking
func IdempotentBookingWorkflow(
	ctx workflow.Context,
	input BookingWorkflowInput,
	idempotencyKey string,
) (*BookingWorkflowResult, error) {
	logger := workflow.GetLogger(ctx)
	store := idempotency.GetStore()
	
	// Check if already processed
	record, err := checkIdempotency(ctx, store, idempotencyKey)
	if err != nil {
		return nil, err
	}
	
	if record != nil {
		if record.Status == "completed" {
			logger.Info("Returning cached booking result")
			return &BookingWorkflowResult{
				Success:       true,
				AppointmentID: record.Response["appointment_id"].(string),
			}, nil
		}
		if record.Status == "pending" {
			return nil, fmt.Errorf("booking already in progress")
		}
	}

	// Start tracking
	err = workflow.ExecuteActivity(ctx, StartIdempotencyTracking, 
		idempotencyKey, input.TenantID).Get(ctx, nil)
	if err != nil {
		return nil, err
	}

	// Execute booking logic
	result, err := executeBooking(ctx, input)
	
	// Record result
	if err != nil {
		_ = workflow.ExecuteActivity(ctx, FailIdempotencyTracking,
			idempotencyKey, err.Error()).Get(ctx, nil)
		return nil, err
	}

	response := map[string]interface{}{
		"appointment_id": result.AppointmentID,
		"doctor_id":      input.DoctorID,
		"scheduled_at":   input.ScheduledAt.Format(time.RFC3339),
	}
	
	_ = workflow.ExecuteActivity(ctx, CompleteIdempotencyTracking,
		idempotencyKey, response).Get(ctx, nil)

	return result, nil
}
```

### Python

```python
# ai-services/workflows/billing/idempotent_billing.py
from dataclasses import dataclass
from temporalio import workflow
from temporalio.common import RetryPolicy
from datetime import timedelta

with workflow.unsafe.imports_passed_through():
    from ..idempotency import IdempotencyStore, generate_key

@dataclass
class IdempotentBillingInput:
    patient_id: str
    amount_cents: int
    payment_method: str
    tenant_id: str
    idempotency_key: str = None

@workflow.defn
class IdempotentBillingWorkflow:
    @workflow.run
    async def run(self, input: IdempotentBillingInput) -> BillingResult:
        store = IdempotencyStore()
        
        # Generate key if not provided
        key = input.idempotency_key or generate_key(
            "billing", input.patient_id, "charge", {
                "amount": input.amount_cents,
                "method": input.payment_method,
            }
        )
        
        # Check existing
        record = await workflow.execute_activity(
            store.check,
            key,
            start_to_close_timeout=timedelta(seconds=5),
        )
        
        if record and record.status == "completed":
            workflow.logger.info("Returning cached billing result")
            return BillingResult(**record.response)
        
        # Execute with idempotency
        result = await self._execute_billing(input, key)
        return result
```

### TypeScript

```typescript
// apps/web/lib/temporal/workflows/idempotent-workflows.ts
import { proxyActivities, workflow } from '@temporalio/workflow';
import type * as activities from '../activities/idempotency';

const { checkIdempotency, recordIdempotency } = proxyActivities<typeof activities>({
  startToCloseTimeout: '5 seconds',
});

export interface IdempotentWorkflowInput {
  operation: string;
  entityId: string;
  params: Record<string, unknown>;
  idempotencyKey?: string;
}

export async function IdempotentWrapperWorkflow(
  input: IdempotentWorkflowInput,
  executeFn: () => Promise<unknown>
): Promise<unknown> {
  const logger = workflow.log;
  
  // Generate or use provided key
  const key = input.idempotencyKey || generateKey(
    input.operation,
    input.entityId,
    input.params
  );
  
  // Check if already completed
  const existing = await checkIdempotency(key);
  
  if (existing?.status === 'completed') {
    logger.info('Returning cached result');
    return existing.response;
  }
  
  // Execute
  try {
    const result = await executeFn();
    await recordIdempotency(key, 'completed', result);
    return result;
  } catch (error) {
    await recordIdempotency(key, 'failed', { error: String(error) });
    throw error;
  }
}

function generateKey(
  operation: string,
  entityId: string,
  params: Record<string, unknown>
): string {
  const crypto = require('crypto');
  const canonical = JSON.stringify(params, Object.keys(params).sort());
  const hash = crypto.createHash('sha256').update(canonical).digest('hex').slice(0, 16);
  return `${operation}:${entityId}:${hash}`;
}
```

---

## Testing Idempotency

### Unit Tests

```go
// backend/idempotency/store_test.go
package idempotency

import (
	"context"
	"testing"
	"time"

	"github.com/alicebob/miniredis/v2"
	"github.com/redis/go-redis/v9"
	"github.com/stretchr/testify/assert"
)

func TestRedisStore_StartAndComplete(t *testing.T) {
	// Create mock Redis
	s := miniredis.RunT(t)
	defer s.Close()

	client := redis.NewClient(&redis.Options{Addr: s.Addr()})
	store := NewRedisStore(client, 1*time.Hour)

	ctx := context.Background()
	key := "test:entity:op:abc123"
	request := map[string]interface{}{"field": "value"}

	// Test: Start should succeed first time
	acquired, err := store.Start(ctx, key, request, "tenant-1")
	assert.NoError(t, err)
	assert.True(t, acquired)

	// Test: Start should fail second time (duplicate)
	acquired, err = store.Start(ctx, key, request, "tenant-1")
	assert.NoError(t, err)
	assert.False(t, acquired)

	// Test: Check should return record
	record, err := store.Check(ctx, key)
	assert.NoError(t, err)
	assert.NotNil(t, record)
	assert.Equal(t, "pending", record.Status)

	// Test: Complete
	response := map[string]interface{}{"result": "success"}
	err = store.Complete(ctx, key, response)
	assert.NoError(t, err)

	// Test: Check returns completed
	record, err = store.Check(ctx, key)
	assert.NoError(t, err)
	assert.Equal(t, "completed", record.Status)
	assert.Equal(t, "success", record.Response["result"])
}

func TestRedisStore_TTLExpiration(t *testing.T) {
	s := miniredis.RunT(t)
	defer s.Close()

	client := redis.NewClient(&redis.Options{Addr: s.Addr()})
	store := NewRedisStore(client, 1*time.Second) // 1 second TTL

	ctx := context.Background()
	key := "test:ttl"

	// Create record
	store.Start(ctx, key, map[string]interface{}{}, "tenant-1")

	// Should exist
	record, _ := store.Check(ctx, key)
	assert.NotNil(t, record)

	// Fast-forward time
	s.FastForward(2 * time.Second)

	// Should be expired
	record, _ = store.Check(ctx, key)
	assert.Nil(t, record)
}
```

### Integration Tests

```go
// backend/workflows/appointments/idempotent_booking_test.go
package appointments

import (
	"testing"
	"time"

	"github.com/stretchr/testify/suite"
	"go.temporal.io/sdk/testsuite"
)

type IdempotentBookingWorkflowTestSuite struct {
	suite.Suite
	testsuite.WorkflowTestSuite
	env *testsuite.TestWorkflowEnvironment
}

func (s *IdempotentBookingWorkflowTestSuite) SetupTest() {
	s.env = s.NewTestWorkflowEnvironment()
}

func (s *IdempotentBookingWorkflowTestSuite) TearDownTest() {
	s.env.AssertExpectations(s.T())
}

func (s *IdempotentBookingWorkflowTestSuite) TestIdempotentBooking_ExecutedOnce() {
	input := BookingWorkflowInput{
		PatientID:     "pt-123",
		DoctorID:      "dr-456",
		AppointmentID: "apt-789",
		ScheduledAt:   time.Now().Add(24 * time.Hour),
		TenantID:      "tenant-1",
	}
	idempotencyKey := "apt:pt-123:book:abc123"

	// First call - should execute
	s.env.OnActivity("CheckIdempotencyActivity", idempotencyKey).Return(nil, nil)
	s.env.OnActivity("StartIdempotencyTracking", idempotencyKey, "tenant-1").Return(nil)
	s.env.OnActivity("CheckAvailability", ...).Return(&CheckAvailabilityResult{Available: true}, nil)
	s.env.OnActivity("ReserveSlot", ...).Return(&ReserveSlotResult{ReservationID: "res-1"}, nil)
	s.env.OnActivity("ConfirmAppointment", ...).Return(&ConfirmAppointmentResult{Confirmed: true}, nil)
	s.env.OnActivity("CompleteIdempotencyTracking", idempotencyKey, ...).Return(nil)

	s.env.ExecuteWorkflow(IdempotentBookingWorkflow, input, idempotencyKey)
	s.True(s.env.IsWorkflowCompleted())

	// Second call with same key - should return cached
	s.env2 := s.NewTestWorkflowEnvironment()
	s.env2.OnActivity("CheckIdempotencyActivity", idempotencyKey).Return(&IdempotencyRecord{
		Status:   "completed",
		Response: map[string]interface{}{"appointment_id": "apt-789"},
	}, nil)

	s.env2.ExecuteWorkflow(IdempotentBookingWorkflow, input, idempotencyKey)
	s.True(s.env2.IsWorkflowCompleted())
}

func TestIdempotentBookingWorkflowTestSuite(t *testing.T) {
	suite.Run(t, new(IdempotentBookingWorkflowTestSuite))
}
```

### Load Testing

```go
// backend/idempotency/load_test.go
package idempotency

import (
	"context"
	"sync"
	"testing"
	"time"

	"golang.org/x/sync/errgroup"
)

func TestIdempotency_ConcurrentRequests(t *testing.T) {
	store := NewRedisStore(testRedisClient, 1*time.Hour)
	ctx := context.Background()
	
	key := "concurrent:test"
	request := map[string]interface{}{"data": "test"}
	
	var wg sync.WaitGroup
	successCount := 0
	var mu sync.Mutex
	
	// Launch 100 concurrent requests
	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			
			acquired, err := store.Start(ctx, key, request, "tenant-1")
			if err != nil {
				t.Errorf("Error: %v", err)
				return
			}
			
			if acquired {
				mu.Lock()
				successCount++
				mu.Unlock()
			}
		}()
	}
	
	wg.Wait()
	
	// Only 1 should succeed
	if successCount != 1 {
		t.Errorf("Expected 1 success, got %d", successCount)
	}
}
```

---

## Summary

This idempotency pattern implementation provides:

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Key Generation | SHA-256 hash | Deterministic, collision-resistant keys |
| Store (Primary) | Redis | Fast, distributed, auto-expiring |
| Store (Backup) | PostgreSQL | Audit trail, long-term retention |
| Deduplication | Middleware + Workflow | Multi-layer protection |
| Cleanup | TTL + Cron | Automatic, configurable |
| Testing | Unit + Integration | Comprehensive validation |

---

**End of Document**
