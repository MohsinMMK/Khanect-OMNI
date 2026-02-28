# EVID-P08-backend-retry-policies-20260227.md

## Workflow Retry Policy Standards

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 08 - Redis And Temporal Workflow Platform  
**Subagent:** Backend Platform Engineer (Subagent 3)  
**Date:** 2026-02-27  
**Status:** Complete

---

## Table of Contents

1. [Retry Policy Fundamentals](#retry-policy-fundamentals)
2. [Standard Retry Policies](#standard-retry-policies)
3. [Activity-Specific Policies](#activity-specific-policies)
4. [When NOT to Retry](#when-not-to-retry)
5. [Multi-Language Implementations](#multi-language-implementations)
6. [Monitoring and Alerting](#monitoring-and-alerting)

---

## Retry Policy Fundamentals

### Retry Formula

```
Retry Interval = InitialInterval × (BackoffCoefficient ^ AttemptNumber)

Example with DefaultRetryPolicy:
- Attempt 1: 1s × (2.0 ^ 0) = 1s
- Attempt 2: 1s × (2.0 ^ 1) = 2s
- Attempt 3: 1s × (2.0 ^ 2) = 4s
- Attempt 4: Capped at 100s

Total backoff time = 1s + 2s + 4s = 7s (for 3 attempts)
```

### Retry Parameters

| Parameter | Description | Typical Values |
|-----------|-------------|----------------|
| `InitialInterval` | First retry delay | 1s - 5s |
| `BackoffCoefficient` | Multiplier between retries | 1.0 - 3.0 |
| `MaximumInterval` | Max delay between retries | 60s - 300s |
| `MaximumAttempts` | Total attempts (including first) | 1 - Unlimited |
| `NonRetryableErrorTypes` | Errors that should not retry | Custom exceptions |

### Retry Decision Flow

```
Activity Failure
      │
      ▼
┌─────────────┐
│ Non-retryable│──Yes──▶ FAIL WORKFLOW
│   error?    │
└─────────────┘
      │ No
      ▼
┌─────────────┐
│ Max attempts │──Yes──▶ FAIL WORKFLOW
│  reached?   │
└─────────────┘
      │ No
      ▼
┌─────────────┐
│ Calculate   │
│ next retry  │
│ interval    │
└─────────────┘
      │
      ▼
┌─────────────┐
│ Wait &      │
│ retry       │
└─────────────┘
```

---

## Standard Retry Policies

### DefaultRetryPolicy

For general-purpose activities with transient failures.

```go
// backend/workflows/common/retry.go
package common

import (
	"time"

	"go.temporal.io/sdk/temporal"
)

// DefaultRetryPolicy for general activities
func DefaultRetryPolicy() *temporal.RetryPolicy {
	return &temporal.RetryPolicy{
		InitialInterval:    1 * time.Second,
		BackoffCoefficient: 2.0,
		MaximumInterval:    100 * time.Second,
		MaximumAttempts:    3,
		NonRetryableErrorTypes: []string{
			"InvalidRequestError",
			"UnauthorizedError",
			"NotFoundError",
		},
	}
}
```

**Characteristics:**
- 3 attempts total (1 initial + 2 retries)
- Exponential backoff: 1s → 2s → 4s
- Max interval capped at 100s
- Non-retryable on business logic errors

**Use Cases:**
- Database read operations
- Cache lookups
- External API calls (idempotent)
- File system operations

---

### CriticalRetryPolicy

For critical operations requiring higher reliability.

```go
// CriticalRetryPolicy for important operations
func CriticalRetryPolicy() *temporal.RetryPolicy {
	return &temporal.RetryPolicy{
		InitialInterval:    2 * time.Second,
		BackoffCoefficient: 2.0,
		MaximumInterval:    300 * time.Second,
		MaximumAttempts:    5,
		NonRetryableErrorTypes: []string{
			"InvalidRequestError",
			"UnauthorizedError",
			"InsufficientFundsError",
			"CardDeclinedError",
		},
	}
}
```

**Characteristics:**
- 5 attempts total
- Exponential backoff: 2s → 4s → 8s → 16s → 32s
- Max interval capped at 300s (5 minutes)
- Longer retry window for recovery

**Use Cases:**
- Payment processing
- External API writes
- Critical notifications
- Data synchronization

---

### IdempotentRetryPolicy

For operations that are safely repeatable (unlimited retries).

```go
// IdempotentRetryPolicy for safely repeatable operations
func IdempotentRetryPolicy() *temporal.RetryPolicy {
	return &temporal.RetryPolicy{
		InitialInterval:    1 * time.Second,
		BackoffCoefficient: 2.0,
		MaximumInterval:    600 * time.Second, // 10 minutes
		MaximumAttempts:    0,                 // Unlimited
		NonRetryableErrorTypes: []string{
			"InvalidRequestError",
			"UnauthorizedError",
		},
	}
}
```

**Characteristics:**
- Unlimited attempts
- Exponential backoff with 10-minute cap
- Only fails on business logic errors
- Use with caution - ensure true idempotency

**Use Cases:**
- Read-only operations
- Idempotent writes (with idempotency keys)
- Log writes
- Metrics reporting

---

### NoRetryPolicy

For operations that should never retry.

```go
// NoRetryPolicy for operations that should not retry
func NoRetryPolicy() *temporal.RetryPolicy {
	return &temporal.RetryPolicy{
		MaximumAttempts: 1, // No retries
	}
}
```

**Characteristics:**
- Single attempt only
- Immediate failure
- Use when retry would cause harm

**Use Cases:**
- Non-idempotent operations without safeguards
- Time-sensitive one-time actions
- User-confirmed destructive operations

---

## Activity-Specific Policies

### Policy Matrix

| Activity Type | Recommended Policy | Max Attempts | Max Interval |
|--------------|-------------------|--------------|--------------|
| Database Read | DefaultRetryPolicy | 3 | 100s |
| Database Write | CriticalRetryPolicy | 5 | 300s |
| External API (GET) | IdempotentRetryPolicy | Unlimited | 600s |
| External API (POST) | CriticalRetryPolicy | 5 | 300s |
| Payment Processing | CriticalRetryPolicy | 5 | 300s |
| Email Notification | DefaultRetryPolicy | 3 | 100s |
| SMS Notification | CriticalRetryPolicy | 5 | 300s |
| File Upload | CriticalRetryPolicy | 5 | 300s |
| Audit Logging | IdempotentRetryPolicy | Unlimited | 60s |
| Cache Invalidation | NoRetryPolicy | 1 | N/A |

### Healthcare-Specific Policies

```go
// MedicalRetryPolicy for medical record operations
func MedicalRetryPolicy() *temporal.RetryPolicy {
	return &temporal.RetryPolicy{
		InitialInterval:    1 * time.Second,
		BackoffCoefficient: 2.0,
		MaximumInterval:    60 * time.Second,
		MaximumAttempts:    5,
		NonRetryableErrorTypes: []string{
			"PatientNotFoundError",
			"InvalidMedicalCodeError",
			"DrugInteractionError",
			"AllergyConflictError",
		},
	}
}

// PHIAccessRetryPolicy for PHI/PII access
func PHIAccessRetryPolicy() *temporal.RetryPolicy {
	return &temporal.RetryPolicy{
		InitialInterval:    500 * time.Millisecond,
		BackoffCoefficient: 1.5,
		MaximumInterval:    30 * time.Second,
		MaximumAttempts:    3,
		NonRetryableErrorTypes: []string{
			"UnauthorizedAccessError",
			"ConsentRevokedError",
			"ExpiredTokenError",
		},
	}
}

// ABDMRetryPolicy for ABDM integration
func ABDMRetryPolicy() *temporal.RetryPolicy {
	return &temporal.RetryPolicy{
		InitialInterval:    2 * time.Second,
		BackoffCoefficient: 2.0,
		MaximumInterval:    120 * time.Second,
		MaximumAttempts:    5,
		NonRetryableErrorTypes: []string{
			"InvalidHIPRequestError",
			"PatientNotRegisteredError",
			"ConsentDeniedError",
		},
	}
}
```

### Workflow-Specific Configurations

```go
// backend/workflows/appointments/booking.go
func BookingWorkflow(ctx workflow.Context, input BookingWorkflowInput) (*BookingWorkflowResult, error) {
	// Step 1: Check availability (read-only, safe to retry)
	availabilityCtx := workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
		RetryPolicy:         common.IdempotentRetryPolicy(),
	})
	
	// Step 2: Reserve slot (write, needs careful retry)
	reservationCtx := workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
		RetryPolicy:         common.CriticalRetryPolicy(),
	})
	
	// Step 3: Send notification (non-critical)
	notificationCtx := workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
		RetryPolicy:         common.DefaultRetryPolicy(),
	})
	
	// Execute with different policies
	var availabilityResult CheckAvailabilityResult
	err := workflow.ExecuteActivity(availabilityCtx, CheckAvailability, input).Get(ctx, &availabilityResult)
	
	var reservationResult ReserveSlotResult
	err = workflow.ExecuteActivity(reservationCtx, ReserveSlot, input).Get(ctx, &reservationResult)
	
	// Fire-and-forget notification
	_ = workflow.ExecuteActivity(notificationCtx, SendBookingNotification, input)
}
```

---

## When NOT to Retry

### Non-Retryable Error Categories

| Category | Examples | Reason |
|----------|----------|--------|
| **Authentication** | Invalid credentials, expired token, unauthorized | Won't succeed on retry |
| **Validation** | Invalid input, schema violation, business rule | Requires code change |
| **State** | Already processed, duplicate, conflict | State has changed |
| **Resource** | Quota exceeded, insufficient funds | External condition |
| **Safety** | Drug interaction, allergy conflict | Patient safety |

### Non-Retryable Error Definitions

```go
// backend/errors/non_retryable.go
package errors

import "errors"

// Non-retryable errors
type InvalidRequestError struct {
	Message string
}

func (e InvalidRequestError) Error() string {
	return e.Message
}

// IsNonRetryable checks if error should not be retried
func IsNonRetryable(err error) bool {
	var nonRetryableTypes = []error{
		&InvalidRequestError{},
		&UnauthorizedError{},
		&NotFoundError{},
		&AlreadyExistsError{},
		&InsufficientFundsError{},
		&CardDeclinedError{},
		&PatientNotFoundError{},
		&InvalidMedicalCodeError{},
		&DrugInteractionError{},
		&AllergyConflictError{},
		&UnauthorizedAccessError{},
		&ConsentRevokedError{},
	}

	for _, errType := range nonRetryableTypes {
		if errors.As(err, &errType) {
			return true
		}
	}
	return false
}
```

### Activity Implementation with Non-Retryable Errors

```go
// backend/workflows/appointments/activities.go
func (a *Activities) ProcessPayment(ctx context.Context, input PaymentInput) (*PaymentResult, error) {
	// Attempt payment
	result, err := a.paymentGateway.Charge(input)
	
	if err != nil {
		// Classify error
		switch {
		case errors.Is(err, gateway.ErrCardDeclined):
			// Business logic failure - don't retry
			return nil, temporal.NewNonRetryableApplicationError(
				"Card was declined",
				"CardDeclinedError",
				err,
			)
			
		case errors.Is(err, gateway.ErrInsufficientFunds):
			return nil, temporal.NewNonRetryableApplicationError(
				"Insufficient funds",
				"InsufficientFundsError",
				err,
			)
			
		case errors.Is(err, gateway.ErrNetworkTimeout):
			// Transient error - will retry
			return nil, err
			
		default:
			return nil, err
		}
	}
	
	return result, nil
}
```

---

## Multi-Language Implementations

### Go (Full Implementation)

```go
// backend/workflows/common/retry_policies.go
package common

import (
	"time"

	"go.temporal.io/sdk/temporal"
)

// RetryPolicyFactory creates appropriate policies
type RetryPolicyFactory struct{}

// ForActivity returns policy based on activity characteristics
func (f *RetryPolicyFactory) ForActivity(
	activityType string,
	isIdempotent bool,
	isCritical bool,
) *temporal.RetryPolicy {
	switch {
	case isIdempotent && !isCritical:
		return IdempotentRetryPolicy()
	case isCritical:
		return CriticalRetryPolicy()
	default:
		return DefaultRetryPolicy()
	}
}

// ForHealthcare returns policy for healthcare domain
func (f *RetryPolicyFactory) ForHealthcare(operation string) *temporal.RetryPolicy {
	switch operation {
	case "medical_record_access":
		return MedicalRetryPolicy()
	case "phi_access":
		return PHIAccessRetryPolicy()
	case "abdm_api":
		return ABDMRetryPolicy()
	default:
		return DefaultRetryPolicy()
	}
}
```

### Python

```python
# ai-services/workflows/common/retry_policies.py
from datetime import timedelta
from temporalio.common import RetryPolicy

def default_retry_policy() -> RetryPolicy:
    """Default retry policy for general activities."""
    return RetryPolicy(
        initial_interval=timedelta(seconds=1),
        backoff_coefficient=2.0,
        maximum_interval=timedelta(seconds=100),
        maximum_attempts=3,
        non_retryable_error_types=[
            "InvalidRequestError",
            "UnauthorizedError",
            "NotFoundError",
        ],
    )

def critical_retry_policy() -> RetryPolicy:
    """Critical retry policy for important operations."""
    return RetryPolicy(
        initial_interval=timedelta(seconds=2),
        backoff_coefficient=2.0,
        maximum_interval=timedelta(seconds=300),
        maximum_attempts=5,
        non_retryable_error_types=[
            "InvalidRequestError",
            "UnauthorizedError",
            "InsufficientFundsError",
            "CardDeclinedError",
        ],
    )

def idempotent_retry_policy() -> RetryPolicy:
    """Idempotent retry policy for safely repeatable operations."""
    return RetryPolicy(
        initial_interval=timedelta(seconds=1),
        backoff_coefficient=2.0,
        maximum_interval=timedelta(seconds=600),
        maximum_attempts=0,  # Unlimited
        non_retryable_error_types=[
            "InvalidRequestError",
            "UnauthorizedError",
        ],
    )

def no_retry_policy() -> RetryPolicy:
    """No retry policy for operations that should not retry."""
    return RetryPolicy(
        maximum_attempts=1,
    )

# Healthcare-specific policies
def medical_retry_policy() -> RetryPolicy:
    """Retry policy for medical record operations."""
    return RetryPolicy(
        initial_interval=timedelta(seconds=1),
        backoff_coefficient=2.0,
        maximum_interval=timedelta(seconds=60),
        maximum_attempts=5,
        non_retryable_error_types=[
            "PatientNotFoundError",
            "InvalidMedicalCodeError",
            "DrugInteractionError",
            "AllergyConflictError",
        ],
    )
```

### TypeScript

```typescript
// apps/web/lib/temporal/retry-policies.ts
import { RetryPolicy } from '@temporalio/common';

export const defaultRetryPolicy: RetryPolicy = {
  initialInterval: '1s',
  backoffCoefficient: 2.0,
  maximumInterval: '100s',
  maximumAttempts: 3,
  nonRetryableErrorTypes: [
    'InvalidRequestError',
    'UnauthorizedError',
    'NotFoundError',
  ],
};

export const criticalRetryPolicy: RetryPolicy = {
  initialInterval: '2s',
  backoffCoefficient: 2.0,
  maximumInterval: '300s',
  maximumAttempts: 5,
  nonRetryableErrorTypes: [
    'InvalidRequestError',
    'UnauthorizedError',
    'InsufficientFundsError',
    'CardDeclinedError',
  ],
};

export const idempotentRetryPolicy: RetryPolicy = {
  initialInterval: '1s',
  backoffCoefficient: 2.0,
  maximumInterval: '600s',
  maximumAttempts: 0, // Unlimited
  nonRetryableErrorTypes: [
    'InvalidRequestError',
    'UnauthorizedError',
  ],
};

export const noRetryPolicy: RetryPolicy = {
  maximumAttempts: 1,
};

// Healthcare-specific
export const medicalRetryPolicy: RetryPolicy = {
  initialInterval: '1s',
  backoffCoefficient: 2.0,
  maximumInterval: '60s',
  maximumAttempts: 5,
  nonRetryableErrorTypes: [
    'PatientNotFoundError',
    'InvalidMedicalCodeError',
    'DrugInteractionError',
    'AllergyConflictError',
  ],
};

// Policy selector
export function selectRetryPolicy(
  options: {
    isIdempotent?: boolean;
    isCritical?: boolean;
    isMedical?: boolean;
  }
): RetryPolicy {
  if (options.isMedical) {
    return medicalRetryPolicy;
  }
  if (options.isIdempotent && !options.isCritical) {
    return idempotentRetryPolicy;
  }
  if (options.isCritical) {
    return criticalRetryPolicy;
  }
  return defaultRetryPolicy;
}
```

---

## Monitoring and Alerting

### Retry Metrics

```go
// backend/observability/retry_metrics.go
package observability

import (
	"context"

	"go.temporal.io/sdk/worker"
)

// RetryMetricsInterceptor tracks retry behavior
type RetryMetricsInterceptor struct {
	worker.WorkerInterceptorBase
	metrics *RetryMetrics
}

type RetryMetrics struct {
	RetryAttempts    *prometheus.CounterVec
	RetrySuccess     *prometheus.CounterVec
	RetryFailure     *prometheus.CounterVec
	RetryLatency     *prometheus.HistogramVec
}

func (i *RetryMetricsInterceptor) InterceptActivity(
	ctx context.Context,
	next interceptor.ActivityInboundInterceptor,
) interceptor.ActivityInboundInterceptor {
	return &retryMetricsActivityInterceptor{
		base:    next,
		metrics: i.metrics,
	}
}

type retryMetricsActivityInterceptor struct {
	base    interceptor.ActivityInboundInterceptor
	metrics *RetryMetrics
	attempt int32
}

func (a *retryMetricsActivityInterceptor) ExecuteActivity(
	ctx context.Context,
	in *interceptor.ExecuteActivityInput,
) (interface{}, error) {
	info := activity.GetInfo(ctx)
	attempt := info.Attempt
	
	labels := prometheus.Labels{
		"activity_type": in.Type.Name(),
		"task_queue":    info.TaskQueue,
		"tenant_id":     getTenantFromContext(ctx),
	}
	
	// Record attempt
	if attempt > 1 {
		a.metrics.RetryAttempts.With(labels).Inc()
	}
	
	start := time.Now()
	result, err := a.base.ExecuteActivity(ctx, in)
	duration := time.Since(start)
	
	labels["attempt"] = fmt.Sprintf("%d", attempt)
	a.metrics.RetryLatency.With(labels).Observe(duration.Seconds())
	
	if err != nil {
		a.metrics.RetryFailure.With(labels).Inc()
	} else {
		a.metrics.RetrySuccess.With(labels).Inc()
	}
	
	return result, err
}
```

### Alerting Rules

```yaml
# prometheus/alerting-rules.yaml
groups:
  - name: temporal-retry-alerts
    rules:
      # Alert on high retry rate
      - alert: HighActivityRetryRate
        expr: |
          (
            rate(temporal_activity_retry_attempts_total[5m]) /
            rate(temporal_activity_execution_total[5m])
          ) > 0.3
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High activity retry rate detected"
          description: "Activity retry rate is {{ $value | humanizePercentage }} for task queue {{ $labels.task_queue }}"
      
      # Alert on persistent failures
      - alert: ActivityPersistentFailures
        expr: |
          rate(temporal_activity_retry_failure_total[5m]) > 0.1
        for: 10m
        labels:
          severity: critical
        annotations:
          summary: "Activities consistently failing"
          description: "High failure rate for activity {{ $labels.activity_type }}"
      
      # Alert on max retry exhaustion
      - alert: ActivityMaxRetriesExhausted
        expr: |
          increase(temporal_activity_retry_max_exhausted_total[1h]) > 10
        for: 0m
        labels:
          severity: warning
        annotations:
          summary: "Activities exhausting max retries"
          description: "{{ $value }} activities exhausted retries in the last hour"
```

### Dashboard Queries

```promql
# Retry rate by activity
rate(temporal_activity_retry_attempts_total[5m]) by (activity_type)

# Success rate after retries
rate(temporal_activity_retry_success_total[5m]) / 
  rate(temporal_activity_execution_total[5m])

# Average retry count per activity
avg(temporal_activity_retry_count) by (activity_type)

# Top failing activities
topk(10, rate(temporal_activity_retry_failure_total[1h]))
```

---

## Summary

### Policy Quick Reference

| Policy | Initial | Backoff | Max Interval | Attempts | Use For |
|--------|---------|---------|--------------|----------|---------|
| **Default** | 1s | 2.0 | 100s | 3 | General activities |
| **Critical** | 2s | 2.0 | 300s | 5 | Payments, writes |
| **Idempotent** | 1s | 2.0 | 600s | ∞ | Safe repeats |
| **Medical** | 1s | 2.0 | 60s | 5 | Healthcare ops |
| **PHI Access** | 500ms | 1.5 | 30s | 3 | PHI operations |
| **ABDM** | 2s | 2.0 | 120s | 5 | ABDM integration |
| **No Retry** | - | - | - | 1 | One-time actions |

### Key Principles

1. **Match policy to operation criticality**
2. **Ensure true idempotency before using unlimited retries**
3. **Always classify errors as retryable/non-retryable**
4. **Monitor retry rates to detect systemic issues**
5. **Use appropriate timeouts with retry policies**

---

**End of Document**
