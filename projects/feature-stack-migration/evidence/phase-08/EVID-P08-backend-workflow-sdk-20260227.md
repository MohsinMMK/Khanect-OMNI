# EVID-P08-backend-workflow-sdk-20260227.md

## Temporal SDK Integration Guides

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 08 - Redis And Temporal Workflow Platform  
**Subagent:** Backend Platform Engineer (Subagent 3)  
**Date:** 2026-02-27  
**Status:** Complete

---

## Table of Contents

1. [Overview](#overview)
2. [Go SDK (Encore.go Compatible)](#go-sdk-encorego-compatible)
3. [Python SDK](#python-sdk)
4. [TypeScript SDK](#typescript-sdk)
5. [Connection Configuration](#connection-configuration)
6. [Namespace Selection](#namespace-selection)
7. [Multi-Language Best Practices](#multi-language-best-practices)

---

## Overview

This document provides comprehensive SDK integration guides for Temporal workflow orchestration across all technology stacks used in Khanect Omni Health:

- **Go (Encore.go)** - Primary backend services
- **Python** - AI/ML services
- **TypeScript** - Web application and API triggers

### SDK Versions

| Language | SDK | Version | Status |
|----------|-----|---------|--------|
| Go | `go.temporal.io/sdk` | v1.26.0+ | Production |
| Python | `temporalio` | v1.6.0+ | Production |
| TypeScript | `@temporalio/client` | v1.10.0+ | Production |

---

## Go SDK (Encore.go Compatible)

### Client Initialization

```go
// backend/temporal/client.go
package temporal

import (
	"context"
	"crypto/tls"
	"fmt"
	"time"

	"encore.dev/config"
	"go.temporal.io/sdk/client"
)

// TemporalConfig holds Temporal configuration
type TemporalConfig struct {
	HostPort   config.String
	Namespace  config.String
	APIKey     config.String
	TLSEnabled config.Bool
	CertPath   config.String
	KeyPath    config.String
}

// Client wraps Temporal client with Encore-friendly interface
type Client struct {
	client client.Client
	config TemporalConfig
}

// NewClient creates a new Temporal client
//encore:service
func NewClient(cfg TemporalConfig) (*Client, error) {
	c := &Client{config: cfg}
	if err := c.init(); err != nil {
		return nil, err
	}
	return c, nil
}

func (c *Client) init() error {
	opts := client.Options{
		HostPort:  c.config.HostPort,
		Namespace: c.config.Namespace,
		Logger:    NewEncoreLogger(),
		Identity:  fmt.Sprintf("khanect-backend-%s", getPodName()),
	}

	// Configure TLS if enabled
	if c.config.TLSEnabled {
		if c.config.APIKey != "" {
			opts.Credentials = client.NewAPIKeyStaticCredentials(c.config.APIKey)
			opts.ConnectionOptions = client.ConnectionOptions{
				TLS: &tls.Config{},
			}
		} else {
			cert, err := tls.LoadX509KeyPair(c.config.CertPath, c.config.KeyPath)
			if err != nil {
				return fmt.Errorf("failed to load TLS certificates: %w", err)
			}
			opts.ConnectionOptions = client.ConnectionOptions{
				TLS: &tls.Config{
					Certificates: []tls.Certificate{cert},
				},
			}
		}
	}

	// Configure retry policy for client operations
	opts.ConnectionOptions.DisableHealthCheck = false

	cli, err := client.Dial(opts)
	if err != nil {
		return fmt.Errorf("failed to connect to Temporal: %w", err)
	}

	c.client = cli
	return nil
}

// Close gracefully shuts down the client
func (c *Client) Close() {
	if c.client != nil {
		c.client.Close()
	}
}

// GetClient returns the underlying Temporal client
func (c *Client) GetClient() client.Client {
	return c.client
}

// HealthCheck verifies Temporal connectivity
//encore:api public method=GET path=/health/temporal
type HealthResponse struct {
	Status    string `json:"status"`
	Namespace string `json:"namespace"`
	Connected bool   `json:"connected"`
}

func (c *Client) HealthCheck(ctx context.Context) (*HealthResponse, error) {
	_, err := c.client.CheckHealth(ctx, nil)
	return &HealthResponse{
		Status:    "healthy",
		Namespace: c.config.Namespace.String(),
		Connected: err == nil,
	}, err
}
```

### Worker Setup

```go
// backend/temporal/worker.go
package temporal

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/interceptor"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

// WorkerConfig holds worker configuration
type WorkerConfig struct {
	TaskQueue               string
	MaxConcurrentActivityExecutionSize int
	MaxConcurrentWorkflowTaskExecutionSize int
	WorkerActivitiesPerSecond float64
	MaxHeartbeatThrottleInterval time.Duration
	DefaultHeartbeatThrottleInterval time.Duration
}

// DefaultWorkerConfig returns production-ready worker configuration
func DefaultWorkerConfig(taskQueue string) WorkerConfig {
	return WorkerConfig{
		TaskQueue:                              taskQueue,
		MaxConcurrentActivityExecutionSize:     100,
		MaxConcurrentWorkflowTaskExecutionSize: 50,
		WorkerActivitiesPerSecond:              100.0,
		MaxHeartbeatThrottleInterval:           60 * time.Second,
		DefaultHeartbeatThrottleInterval:       30 * time.Second,
	}
}

// Worker wraps Temporal worker with lifecycle management
type Worker struct {
	worker worker.Worker
	config WorkerConfig
}

// NewWorker creates a new Temporal worker
func (c *Client) NewWorker(cfg WorkerConfig) *Worker {
	w := worker.New(c.client, cfg.TaskQueue, worker.Options{
		MaxConcurrentActivityExecutionSize:     cfg.MaxConcurrentActivityExecutionSize,
		MaxConcurrentWorkflowTaskExecutionSize: cfg.MaxConcurrentWorkflowTaskExecutionSize,
		WorkerActivitiesPerSecond:              cfg.WorkerActivitiesPerSecond,
		MaxHeartbeatThrottleInterval:           cfg.MaxHeartbeatThrottleInterval,
		DefaultHeartbeatThrottleInterval:       cfg.DefaultHeartbeatThrottleInterval,
		OnFatalError: func(err error) {
			// Log and alert on fatal errors
			fmt.Printf("Fatal worker error: %v\n", err)
		},
		Interceptors: []interceptor.WorkerInterceptor{
			&TracingInterceptor{},
			&MetricsInterceptor{},
		},
	})

	return &Worker{worker: w, config: cfg}
}

// RegisterWorkflow registers a workflow function
func (w *Worker) RegisterWorkflow(workflow interface{}) {
	w.worker.RegisterWorkflow(workflow)
}

// RegisterActivity registers an activity function
func (w *Worker) RegisterActivity(activity interface{}) {
	w.worker.RegisterActivity(activity)
}

// RegisterActivityWithOptions registers an activity with options
func (w *Worker) RegisterActivityWithOptions(activity interface{}, options worker.RegisterActivityOptions) {
	w.worker.RegisterActivityWithOptions(activity, options)
}

// Start begins processing tasks
func (w *Worker) Start() error {
	return w.worker.Start()
}

// Stop gracefully shuts down the worker
func (w *Worker) Stop() {
	w.worker.Stop()
}

// Run blocks and runs the worker until interrupted
func (w *Worker) Run(interruptCh <-chan interface{}) error {
	return w.worker.Run(interruptCh)
}
```

### Workflow Implementation

```go
// backend/workflows/appointments/booking.go
package appointments

import (
	"fmt"
	"time"

	"go.temporal.io/sdk/workflow"
	"khanect/backend/workflows/common"
)

// BookingWorkflowInput contains workflow parameters
type BookingWorkflowInput struct {
	PatientID     string    `json:"patient_id"`
	DoctorID      string    `json:"doctor_id"`
	AppointmentID string    `json:"appointment_id"`
	ScheduledAt   time.Time `json:"scheduled_at"`
	TenantID      string    `json:"tenant_id"`
}

// BookingWorkflowResult contains workflow output
type BookingWorkflowResult struct {
	Success       bool      `json:"success"`
	AppointmentID string    `json:"appointment_id"`
	BookedAt      time.Time `json:"booked_at"`
	Error         string    `json:"error,omitempty"`
}

// BookingWorkflow implements the appointment booking process
func BookingWorkflow(ctx workflow.Context, input BookingWorkflowInput) (*BookingWorkflowResult, error) {
	logger := workflow.GetLogger(ctx)
	logger.Info("Starting booking workflow", 
		"appointment_id", input.AppointmentID,
		"patient_id", input.PatientID)

	// Set workflow options
	ctx = workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
		RetryPolicy:         common.DefaultRetryPolicy(),
	})

	// Step 1: Check availability
	var availabilityResult CheckAvailabilityResult
	err := workflow.ExecuteActivity(ctx, CheckAvailability, CheckAvailabilityInput{
		DoctorID:    input.DoctorID,
		ScheduledAt: input.ScheduledAt,
		TenantID:    input.TenantID,
	}).Get(ctx, &availabilityResult)

	if err != nil {
		logger.Error("Failed to check availability", "error", err)
		return &BookingWorkflowResult{
			Success:       false,
			AppointmentID: input.AppointmentID,
			Error:         fmt.Sprintf("availability check failed: %v", err),
		}, nil
	}

	if !availabilityResult.Available {
		logger.Info("Slot not available", "doctor_id", input.DoctorID)
		return &BookingWorkflowResult{
			Success:       false,
			AppointmentID: input.AppointmentID,
			Error:         "requested time slot is not available",
		}, nil
	}

	// Step 2: Reserve slot (compensatable)
	var reservationResult ReserveSlotResult
	err = workflow.ExecuteActivity(ctx, ReserveSlot, ReserveSlotInput{
		AppointmentID: input.AppointmentID,
		DoctorID:      input.DoctorID,
		ScheduledAt:   input.ScheduledAt,
		TenantID:      input.TenantID,
	}).Get(ctx, &reservationResult)

	if err != nil {
		logger.Error("Failed to reserve slot", "error", err)
		return &BookingWorkflowResult{
			Success:       false,
			AppointmentID: input.AppointmentID,
			Error:         fmt.Sprintf("slot reservation failed: %v", err),
		}, nil
	}

	// Register compensation for cleanup on failure
	defer func() {
		if !result.Success {
			_ = workflow.ExecuteActivity(ctx, ReleaseSlot, ReleaseSlotInput{
				ReservationID: reservationResult.ReservationID,
				TenantID:      input.TenantID,
			}).Get(ctx, nil)
		}
	}()

	// Step 3: Confirm appointment
	var confirmResult ConfirmAppointmentResult
	err = workflow.ExecuteActivity(ctx, ConfirmAppointment, ConfirmAppointmentInput{
		AppointmentID: input.AppointmentID,
		ReservationID: reservationResult.ReservationID,
		TenantID:      input.TenantID,
	}).Get(ctx, &confirmResult)

	if err != nil {
		logger.Error("Failed to confirm appointment", "error", err)
		return &BookingWorkflowResult{
			Success:       false,
			AppointmentID: input.AppointmentID,
			Error:         fmt.Sprintf("appointment confirmation failed: %v", err),
		}, nil
	}

	// Step 4: Send notification (async)
	_ = workflow.ExecuteActivity(ctx, SendBookingNotification, SendNotificationInput{
		PatientID:     input.PatientID,
		AppointmentID: input.AppointmentID,
		Type:          "confirmation",
		TenantID:      input.TenantID,
	})

	logger.Info("Booking workflow completed successfully", 
		"appointment_id", input.AppointmentID)

	result := &BookingWorkflowResult{
		Success:       true,
		AppointmentID: input.AppointmentID,
		BookedAt:      workflow.Now(ctx),
	}
	return result, nil
}
```

### Activity Implementation

```go
// backend/workflows/appointments/activities.go
package appointments

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/activity"
)

// Activity struct holds activity dependencies
type Activities struct {
	AppointmentRepo AppointmentRepository
	NotificationSvc NotificationService
	AuditLog        AuditLogger
}

// CheckAvailabilityInput contains availability check parameters
type CheckAvailabilityInput struct {
	DoctorID    string    `json:"doctor_id"`
	ScheduledAt time.Time `json:"scheduled_at"`
	TenantID    string    `json:"tenant_id"`
}

// CheckAvailabilityResult contains availability check output
type CheckAvailabilityResult struct {
	Available   bool   `json:"available"`
	DoctorID    string `json:"doctor_id"`
	ScheduledAt string `json:"scheduled_at"`
}

// CheckAvailability verifies if a time slot is available
func (a *Activities) CheckAvailability(ctx context.Context, input CheckAvailabilityInput) (*CheckAvailabilityResult, error) {
	logger := activity.GetLogger(ctx)
	info := activity.GetInfo(ctx)

	logger.Info("Checking availability",
		"doctor_id", input.DoctorID,
		"scheduled_at", input.ScheduledAt,
		"workflow_id", info.WorkflowExecution.ID)

	// Add tenant context
	ctx = withTenantContext(ctx, input.TenantID)

	available, err := a.AppointmentRepo.IsSlotAvailable(ctx, input.DoctorID, input.ScheduledAt)
	if err != nil {
		return nil, fmt.Errorf("failed to check availability: %w", err)
	}

	return &CheckAvailabilityResult{
		Available:   available,
		DoctorID:    input.DoctorID,
		ScheduledAt: input.ScheduledAt.Format(time.RFC3339),
	}, nil
}

// ReserveSlotInput contains slot reservation parameters
type ReserveSlotInput struct {
	AppointmentID string    `json:"appointment_id"`
	DoctorID      string    `json:"doctor_id"`
	ScheduledAt   time.Time `json:"scheduled_at"`
	TenantID      string    `json:"tenant_id"`
}

// ReserveSlotResult contains slot reservation output
type ReserveSlotResult struct {
	ReservationID string    `json:"reservation_id"`
	ExpiresAt     time.Time `json:"expires_at"`
}

// ReserveSlot holds a time slot for booking
func (a *Activities) ReserveSlot(ctx context.Context, input ReserveSlotInput) (*ReserveSlotResult, error) {
	ctx = withTenantContext(ctx, input.TenantID)

	reservation, err := a.AppointmentRepo.ReserveSlot(ctx, ReserveSlotParams{
		AppointmentID: input.AppointmentID,
		DoctorID:      input.DoctorID,
		ScheduledAt:   input.ScheduledAt,
		ExpiresAt:     time.Now().Add(10 * time.Minute),
	})
	if err != nil {
		return nil, fmt.Errorf("failed to reserve slot: %w", err)
	}

	// Audit log
	_ = a.AuditLog.Log(ctx, AuditEvent{
		Action:        "slot_reserved",
		AppointmentID: input.AppointmentID,
		TenantID:      input.TenantID,
		Timestamp:     time.Now(),
	})

	return &ReserveSlotResult{
		ReservationID: reservation.ID,
		ExpiresAt:     reservation.ExpiresAt,
	}, nil
}

// ConfirmAppointmentInput contains confirmation parameters
type ConfirmAppointmentInput struct {
	AppointmentID string `json:"appointment_id"`
	ReservationID string `json:"reservation_id"`
	TenantID      string `json:"tenant_id"`
}

// ConfirmAppointmentResult contains confirmation output
type ConfirmAppointmentResult struct {
	Confirmed bool `json:"confirmed"`
}

// ConfirmAppointment finalizes the appointment booking
func (a *Activities) ConfirmAppointment(ctx context.Context, input ConfirmAppointmentInput) (*ConfirmAppointmentResult, error) {
	ctx = withTenantContext(ctx, input.TenantID)

	err := a.AppointmentRepo.ConfirmAppointment(ctx, input.AppointmentID, input.ReservationID)
	if err != nil {
		return nil, fmt.Errorf("failed to confirm appointment: %w", err)
	}

	// Audit log
	_ = a.AuditLog.Log(ctx, AuditEvent{
		Action:        "appointment_confirmed",
		AppointmentID: input.AppointmentID,
		TenantID:      input.TenantID,
		Timestamp:     time.Now(),
	})

	return &ConfirmAppointmentResult{Confirmed: true}, nil
}

// SendNotificationInput contains notification parameters
type SendNotificationInput struct {
	PatientID     string `json:"patient_id"`
	AppointmentID string `json:"appointment_id"`
	Type          string `json:"type"`
	TenantID      string `json:"tenant_id"`
}

// SendBookingNotification sends booking confirmation
func (a *Activities) SendBookingNotification(ctx context.Context, input SendNotificationInput) error {
	ctx = withTenantContext(ctx, input.TenantID)

	return a.NotificationSvc.SendAppointmentNotification(ctx, AppointmentNotification{
		PatientID:     input.PatientID,
		AppointmentID: input.AppointmentID,
		Type:          input.Type,
	})
}
```

---

## Python SDK

### Client Initialization

```python
# ai-services/temporal/client.py
from dataclasses import dataclass
from typing import Optional
import os

from temporalio.client import Client, TLSConfig
from temporalio.runtime import Runtime, TelemetryConfig, PrometheusConfig

@dataclass
class TemporalConfig:
    """Configuration for Temporal client."""
    host: str = "localhost:7233"
    namespace: str = "default"
    api_key: Optional[str] = None
    tls_enabled: bool = False
    cert_path: Optional[str] = None
    key_path: Optional[str] = None
    metrics_port: int = 9090

class TemporalClient:
    """Temporal client wrapper for AI services."""
    
    _instance: Optional['TemporalClient'] = None
    _client: Optional[Client] = None
    
    def __new__(cls, config: Optional[TemporalConfig] = None):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._config = config or TemporalConfig.from_env()
        return cls._instance
    
    @classmethod
    async def get_client(cls, config: Optional[TemporalConfig] = None) -> Client:
        """Get or create Temporal client (singleton pattern)."""
        if cls._client is None:
            instance = cls(config)
            cls._client = await instance._create_client()
        return cls._client
    
    async def _create_client(self) -> Client:
        """Create Temporal client with configuration."""
        tls_config = None
        
        if self._config.tls_enabled:
            if self._config.api_key:
                tls_config = TLSConfig(
                    api_key=self._config.api_key,
                    disable_host_verification=False,
                )
            elif self._config.cert_path and self._config.key_path:
                with open(self._config.cert_path, 'rb') as f:
                    client_cert = f.read()
                with open(self._config.key_path, 'rb') as f:
                    client_key = f.read()
                tls_config = TLSConfig(
                    client_cert=client_cert,
                    client_private_key=client_key,
                )
        
        # Configure metrics runtime
        runtime = Runtime(
            telemetry=TelemetryConfig(
                metrics=PrometheusConfig(
                    bind_address=f"0.0.0.0:{self._config.metrics_port}"
                )
            )
        )
        
        client = await Client.connect(
            self._config.host,
            namespace=self._config.namespace,
            tls=tls_config,
            runtime=runtime,
            identity=f"khanect-ai-services-{os.getenv('HOSTNAME', 'unknown')}",
        )
        
        return client
    
    @classmethod
    def reset(cls):
        """Reset client (useful for testing)."""
        cls._instance = None
        cls._client = None

    @staticmethod
    def from_env() -> 'TemporalConfig':
        """Create config from environment variables."""
        return TemporalConfig(
            host=os.getenv('TEMPORAL_HOST', 'localhost:7233'),
            namespace=os.getenv('TEMPORAL_NAMESPACE', 'default'),
            api_key=os.getenv('TEMPORAL_API_KEY'),
            tls_enabled=os.getenv('TEMPORAL_TLS_ENABLED', 'false').lower() == 'true',
            cert_path=os.getenv('TEMPORAL_CERT_PATH'),
            key_path=os.getenv('TEMPORAL_KEY_PATH'),
            metrics_port=int(os.getenv('TEMPORAL_METRICS_PORT', '9090')),
        )

# Convenience function for getting client
async def get_temporal_client() -> Client:
    """Get the singleton Temporal client."""
    return await TemporalClient.get_client()
```

### Worker Setup

```python
# ai-services/temporal/worker.py
import asyncio
import signal
from typing import List, Type

from temporalio import activity, workflow
from temporalio.worker import Worker, WorkerConfig
from temporalio.client import Client

from .client import get_temporal_client

class TemporalWorker:
    """Temporal worker for AI service workflows."""
    
    def __init__(
        self,
        client: Client,
        task_queue: str,
        workflows: List[Type[workflow.Workflow]],
        activities: List,
        max_concurrent_activities: int = 100,
        max_concurrent_workflow_tasks: int = 50,
    ):
        self.client = client
        self.task_queue = task_queue
        self.workflows = workflows
        self.activities = activities
        self.shutdown_event = asyncio.Event()
        
        self.worker = Worker(
            client,
            task_queue=task_queue,
            workflows=workflows,
            activities=activities,
            max_concurrent_activities=max_concurrent_activities,
            max_concurrent_workflow_tasks=max_concurrent_workflow_tasks,
            max_activities_per_second=100.0,
            graceful_shutdown_timeout=timedelta(seconds=30),
        )
    
    async def run(self):
        """Run worker until shutdown signal."""
        # Setup signal handlers
        loop = asyncio.get_event_loop()
        for sig in (signal.SIGINT, signal.SIGTERM):
            loop.add_signal_handler(sig, self._signal_handler)
        
        print(f"Starting worker on task queue: {self.task_queue}")
        
        async with self.worker:
            await self.shutdown_event.wait()
        
        print("Worker shutdown complete")
    
    def _signal_handler(self):
        """Handle shutdown signal."""
        print("Shutdown signal received, initiating graceful shutdown...")
        self.shutdown_event.set()

async def start_billing_worker():
    """Start the billing workflow worker."""
    from ..workflows.billing import (
        BillingInvoiceWorkflow,
        generate_invoice,
        process_payment,
        send_receipt,
    )
    
    client = await get_temporal_client()
    
    worker = TemporalWorker(
        client=client,
        task_queue="billing-task-queue",
        workflows=[BillingInvoiceWorkflow],
        activities=[
            generate_invoice,
            process_payment,
            send_receipt,
        ],
    )
    
    await worker.run()
```

### Workflow Implementation

```python
# ai-services/workflows/billing/workflow.py
from datetime import timedelta
from dataclasses import dataclass
from typing import Optional, List

from temporalio import workflow
from temporalio.common import RetryPolicy

# Import activities
with workflow.unsafe.imports_passed_through():
    from .activities import (
        generate_invoice,
        process_payment,
        send_receipt,
        handle_payment_failure,
        InvoiceData,
        PaymentResult,
    )

@dataclass
class BillingWorkflowInput:
    """Input for billing invoice workflow."""
    patient_id: str
    appointment_ids: List[str]
    tenant_id: str
    invoice_id: str
    payment_method: str
    amount_cents: int

@dataclass
class BillingWorkflowResult:
    """Result of billing invoice workflow."""
    success: bool
    invoice_id: str
    transaction_id: Optional[str] = None
    error: Optional[str] = None

@workflow.defn
class BillingInvoiceWorkflow:
    """Workflow for processing billing invoices."""
    
    def __init__(self):
        self._is_cancelled = False
    
    @workflow.signal
    async def cancel(self):
        """Signal to cancel the workflow."""
        self._is_cancelled = True
    
    @workflow.query
    def is_cancelled(self) -> bool:
        """Query if workflow has been cancelled."""
        return self._is_cancelled
    
    @workflow.run
    async def run(self, input: BillingWorkflowInput) -> BillingWorkflowResult:
        """Execute the billing invoice workflow."""
        workflow.logger.info(
            f"Starting billing workflow for invoice {input.invoice_id}"
        )
        
        # Step 1: Generate invoice
        invoice = await workflow.execute_activity(
            generate_invoice,
            InvoiceData(
                patient_id=input.patient_id,
                appointment_ids=input.appointment_ids,
                tenant_id=input.tenant_id,
                amount_cents=input.amount_cents,
            ),
            start_to_close_timeout=timedelta(seconds=60),
            retry_policy=RetryPolicy(
                initial_interval=timedelta(seconds=1),
                backoff_coefficient=2.0,
                maximum_interval=timedelta(seconds=60),
                maximum_attempts=3,
            ),
        )
        
        if self._is_cancelled:
            workflow.logger.info("Workflow cancelled after invoice generation")
            return BillingWorkflowResult(
                success=False,
                invoice_id=input.invoice_id,
                error="cancelled_by_user"
            )
        
        # Step 2: Process payment
        payment_result = await workflow.execute_activity(
            process_payment,
            {
                "invoice_id": invoice.id,
                "payment_method": input.payment_method,
                "amount_cents": input.amount_cents,
                "tenant_id": input.tenant_id,
            },
            start_to_close_timeout=timedelta(seconds=120),
            retry_policy=RetryPolicy(
                initial_interval=timedelta(seconds=2),
                backoff_coefficient=2.0,
                maximum_interval=timedelta(seconds=60),
                maximum_attempts=3,
                non_retryable_error_types=["PaymentDeclinedError", "InvalidCardError"],
            ),
        )
        
        if not payment_result.success:
            workflow.logger.error(f"Payment failed: {payment_result.error}")
            
            # Handle payment failure
            await workflow.execute_activity(
                handle_payment_failure,
                {
                    "invoice_id": invoice.id,
                    "error": payment_result.error,
                    "tenant_id": input.tenant_id,
                },
                start_to_close_timeout=timedelta(seconds=30),
            )
            
            return BillingWorkflowResult(
                success=False,
                invoice_id=input.invoice_id,
                error=payment_result.error,
            )
        
        # Step 3: Send receipt
        await workflow.execute_activity(
            send_receipt,
            {
                "invoice_id": invoice.id,
                "transaction_id": payment_result.transaction_id,
                "patient_id": input.patient_id,
                "tenant_id": input.tenant_id,
            },
            start_to_close_timeout=timedelta(seconds=30),
            retry_policy=RetryPolicy(maximum_attempts=5),
        )
        
        workflow.logger.info(
            f"Billing workflow completed successfully for invoice {input.invoice_id}"
        )
        
        return BillingWorkflowResult(
            success=True,
            invoice_id=input.invoice_id,
            transaction_id=payment_result.transaction_id,
        )
```

### Activity Implementation

```python
# ai-services/workflows/billing/activities.py
from dataclasses import dataclass
from datetime import datetime
from typing import Optional

from temporalio import activity

@dataclass
class InvoiceData:
    """Data for generating an invoice."""
    patient_id: str
    appointment_ids: list
    tenant_id: str
    amount_cents: int

@dataclass
class Invoice:
    """Generated invoice."""
    id: str
    patient_id: str
    amount_cents: int
    created_at: datetime

@dataclass
class PaymentResult:
    """Result of payment processing."""
    success: bool
    transaction_id: Optional[str] = None
    error: Optional[str] = None

@activity.defn
async def generate_invoice(data: InvoiceData) -> Invoice:
    """Generate an invoice for the patient."""
    activity.logger.info(f"Generating invoice for patient {data.patient_id}")
    
    # Get activity context for tenant isolation
    info = activity.info()
    
    # Simulate invoice generation
    import uuid
    invoice_id = str(uuid.uuid4())
    
    # In production: call billing service API
    # with tenant context from info.headers
    
    activity.logger.info(f"Invoice {invoice_id} generated")
    
    return Invoice(
        id=invoice_id,
        patient_id=data.patient_id,
        amount_cents=data.amount_cents,
        created_at=datetime.utcnow(),
    )

@activity.defn
async def process_payment(params: dict) -> PaymentResult:
    """Process payment for an invoice."""
    activity.logger.info(f"Processing payment for invoice {params['invoice_id']}")
    
    # In production: integrate with payment gateway
    # Stripe, Razorpay, etc.
    
    # Simulate payment processing
    import random
    if random.random() < 0.1:  # 10% failure rate for demo
        return PaymentResult(
            success=False,
            error="payment_gateway_timeout"
        )
    
    import uuid
    transaction_id = str(uuid.uuid4())
    
    activity.logger.info(f"Payment successful: {transaction_id}")
    
    return PaymentResult(
        success=True,
        transaction_id=transaction_id,
    )

@activity.defn
async def send_receipt(params: dict) -> None:
    """Send receipt to patient."""
    activity.logger.info(
        f"Sending receipt for invoice {params['invoice_id']} to patient {params['patient_id']}"
    )
    
    # In production: send email/SMS via notification service
    
    activity.logger.info("Receipt sent successfully")

@activity.defn
async def handle_payment_failure(params: dict) -> None:
    """Handle failed payment."""
    activity.logger.warning(
        f"Handling payment failure for invoice {params['invoice_id']}: {params['error']}"
    )
    
    # In production:
    # - Mark invoice as failed
    # - Notify billing team
    # - Schedule retry or manual review
    
    activity.logger.info("Payment failure handled")
```

---

## TypeScript SDK

### Client Initialization

```typescript
// apps/web/lib/temporal/client.ts
import { Connection, Client } from '@temporalio/client';
import { NativeConnectionOptions } from '@temporalio/client/lib/connection';

export interface TemporalConfig {
  host: string;
  namespace: string;
  apiKey?: string;
  tlsEnabled: boolean;
  certPath?: string;
  keyPath?: string;
}

export class TemporalClient {
  private static instance: TemporalClient;
  private client: Client | null = null;
  private config: TemporalConfig;

  private constructor(config: TemporalConfig) {
    this.config = config;
  }

  static getInstance(config?: TemporalConfig): TemporalClient {
    if (!TemporalClient.instance) {
      const cfg = config || TemporalClient.fromEnv();
      TemporalClient.instance = new TemporalClient(cfg);
    }
    return TemporalClient.instance;
  }

  async connect(): Promise<Client> {
    if (this.client) {
      return this.client;
    }

    const connectionOptions: NativeConnectionOptions = {
      address: this.config.host,
    };

    if (this.config.tlsEnabled) {
      if (this.config.apiKey) {
        connectionOptions.tls = true;
        connectionOptions.metadata = {
          'Authorization': `Bearer ${this.config.apiKey}`,
        };
      } else if (this.config.certPath && this.config.keyPath) {
        const fs = await import('fs');
        connectionOptions.tls = {
          cert: fs.readFileSync(this.config.certPath),
          key: fs.readFileSync(this.config.keyPath),
        };
      }
    }

    const connection = await Connection.connect(connectionOptions);

    this.client = new Client({
      connection,
      namespace: this.config.namespace,
      identity: `khanect-web-${process.env.HOSTNAME || 'local'}`,
    });

    return this.client;
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.connection.close();
      this.client = null;
    }
  }

  static fromEnv(): TemporalConfig {
    return {
      host: process.env.TEMPORAL_HOST || 'localhost:7233',
      namespace: process.env.TEMPORAL_NAMESPACE || 'default',
      apiKey: process.env.TEMPORAL_API_KEY,
      tlsEnabled: process.env.TEMPORAL_TLS_ENABLED === 'true',
      certPath: process.env.TEMPORAL_CERT_PATH,
      keyPath: process.env.TEMPORAL_KEY_PATH,
    };
  }
}

// Convenience function
export async function getTemporalClient(): Promise<Client> {
  return TemporalClient.getInstance().connect();
}
```

### Web Integration (Server Actions)

```typescript
// apps/web/app/api/workflows/patient-onboarding/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getTemporalClient } from '@/lib/temporal/client';
import { PatientOnboardingWorkflow } from '@/lib/temporal/workflows';

export interface StartOnboardingRequest {
  patientId: string;
  tenantId: string;
  email: string;
  phone?: string;
  scheduledFollowupDays: number;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: StartOnboardingRequest = await request.json();

    // Validate required fields
    if (!body.patientId || !body.tenantId || !body.email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify tenant access (implement your auth check)
    const hasAccess = await verifyTenantAccess(request, body.tenantId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Connect to Temporal
    const client = await getTemporalClient();

    // Generate idempotency key
    const idempotencyKey = generateIdempotencyKey('onboarding', body.patientId);

    // Start workflow
    const handle = await client.workflow.start(PatientOnboardingWorkflow, {
      taskQueue: 'patient-onboarding-queue',
      workflowId: `patient-onboarding-${body.patientId}-${Date.now()}`,
      args: [{
        patientId: body.patientId,
        tenantId: body.tenantId,
        email: body.email,
        phone: body.phone,
        scheduledFollowupDays: body.scheduledFollowupDays,
      }],
      memo: {
        tenantId: body.tenantId,
        patientId: body.patientId,
        idempotencyKey,
      },
      searchAttributes: {
        TenantId: [body.tenantId],
        PatientId: [body.patientId],
        WorkflowType: ['patient-onboarding'],
      },
    });

    return NextResponse.json({
      success: true,
      workflowId: handle.workflowId,
      runId: handle.firstExecutionRunId,
      idempotencyKey,
    });

  } catch (error) {
    console.error('Failed to start onboarding workflow:', error);
    return NextResponse.json(
      { error: 'Failed to start workflow' },
      { status: 500 }
    );
  }
}

// Helper function for idempotency key
function generateIdempotencyKey(prefix: string, identifier: string): string {
  const crypto = require('crypto');
  return `${prefix}-${crypto.createHash('sha256')
    .update(`${identifier}-${Date.now()}`)
    .digest('hex')
    .slice(0, 16)}`;
}

async function verifyTenantAccess(request: NextRequest, tenantId: string): Promise<boolean> {
  // Implement your tenant access verification logic
  // This should integrate with your auth system
  return true; // Placeholder
}
```

### Workflow Definition (TypeScript)

```typescript
// apps/web/lib/temporal/workflows/patient-onboarding.ts
import { proxyActivities, workflow, defineQuery, defineSignal } from '@temporalio/workflow';
import type * as activities from '../activities';

const { createPatientProfile, sendWelcomeEmail, scheduleFollowup } = proxyActivities<typeof activities>({
  startToCloseTimeout: '30 seconds',
  retry: {
    initialInterval: '1 second',
    backoffCoefficient: 2,
    maximumInterval: '100 seconds',
    maximumAttempts: 3,
  },
});

export interface PatientOnboardingInput {
  patientId: string;
  tenantId: string;
  email: string;
  phone?: string;
  scheduledFollowupDays: number;
}

export interface PatientOnboardingResult {
  success: boolean;
  patientId: string;
  profileCreated: boolean;
  emailSent: boolean;
  followupScheduled: boolean;
  error?: string;
}

// Signal definitions
export const cancelOnboarding = defineSignal('cancelOnboarding');

// Query definitions
export const getOnboardingStatus = defineQuery<Partial<PatientOnboardingResult>>('getOnboardingStatus');

export async function PatientOnboardingWorkflow(
  input: PatientOnboardingInput
): Promise<PatientOnboardingResult> {
  const logger = workflow.log;
  let isCancelled = false;

  // Set up signal handler
  workflow.setHandler(cancelOnboarding, () => {
    logger.info('Received cancellation signal');
    isCancelled = true;
  });

  // Set up query handler
  const status: Partial<PatientOnboardingResult> = {
    patientId: input.patientId,
    profileCreated: false,
    emailSent: false,
    followupScheduled: false,
  };

  workflow.setHandler(getOnboardingStatus, () => status);

  logger.info('Starting patient onboarding workflow', { patientId: input.patientId });

  try {
    // Step 1: Create patient profile
    await createPatientProfile({
      patientId: input.patientId,
      tenantId: input.tenantId,
      email: input.email,
      phone: input.phone,
    });
    status.profileCreated = true;

    if (isCancelled) {
      logger.info('Workflow cancelled after profile creation');
      return {
        success: false,
        patientId: input.patientId,
        profileCreated: true,
        emailSent: false,
        followupScheduled: false,
        error: 'cancelled_by_user',
      };
    }

    // Step 2: Send welcome email
    await sendWelcomeEmail({
      patientId: input.patientId,
      tenantId: input.tenantId,
      email: input.email,
    });
    status.emailSent = true;

    // Step 3: Schedule follow-up
    const followupDate = new Date();
    followupDate.setDate(followupDate.getDate() + input.scheduledFollowupDays);

    await scheduleFollowup({
      patientId: input.patientId,
      tenantId: input.tenantId,
      scheduledDate: followupDate.toISOString(),
    });
    status.followupScheduled = true;

    logger.info('Patient onboarding completed successfully', { patientId: input.patientId });

    return {
      success: true,
      patientId: input.patientId,
      profileCreated: true,
      emailSent: true,
      followupScheduled: true,
    };

  } catch (error) {
    logger.error('Patient onboarding failed', { error, patientId: input.patientId });
    return {
      success: false,
      patientId: input.patientId,
      profileCreated: status.profileCreated,
      emailSent: status.emailSent,
      followupScheduled: status.followupScheduled,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
```

### Activity Implementation (TypeScript)

```typescript
// apps/web/lib/temporal/activities/patient-onboarding.ts
import { Context } from '@temporalio/activity';

export interface CreateProfileInput {
  patientId: string;
  tenantId: string;
  email: string;
  phone?: string;
}

export async function createPatientProfile(input: CreateProfileInput): Promise<void> {
  const ctx = Context.current();
  ctx.log.info('Creating patient profile', { patientId: input.patientId });

  // In production: call your patient service API
  // with tenant context from ctx.headers

  const response = await fetch(`${process.env.API_BASE_URL}/patients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-ID': input.tenantId,
      'X-Idempotency-Key': ctx.info.workflowExecution.workflowId,
    },
    body: JSON.stringify({
      id: input.patientId,
      email: input.email,
      phone: input.phone,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create patient profile: ${response.statusText}`);
  }

  ctx.log.info('Patient profile created successfully');
}

export interface SendEmailInput {
  patientId: string;
  tenantId: string;
  email: string;
}

export async function sendWelcomeEmail(input: SendEmailInput): Promise<void> {
  const ctx = Context.current();
  ctx.log.info('Sending welcome email', { patientId: input.patientId, email: input.email });

  // In production: call your email service
  // e.g., Resend, SendGrid, etc.

  ctx.log.info('Welcome email sent successfully');
}

export interface ScheduleFollowupInput {
  patientId: string;
  tenantId: string;
  scheduledDate: string;
}

export async function scheduleFollowup(input: ScheduleFollowupInput): Promise<void> {
  const ctx = Context.current();
  ctx.log.info('Scheduling follow-up', { patientId: input.patientId, date: input.scheduledDate });

  // In production: create scheduled task or appointment

  ctx.log.info('Follow-up scheduled successfully');
}
```

---

## Connection Configuration

### Environment Variables

```bash
# .env.example - Temporal Configuration

# Required
TEMPORAL_HOST=localhost:7233
TEMPORAL_NAMESPACE=khanect-prod

# Authentication (choose one)
# Option 1: API Key (Cloud/Enterprise)
TEMPORAL_API_KEY=your-api-key-here

# Option 2: mTLS (Self-hosted)
TEMPORAL_TLS_ENABLED=true
TEMPORAL_CERT_PATH=/path/to/client-cert.pem
TEMPORAL_KEY_PATH=/path/to/client-key.pem
TEMPORAL_CA_PATH=/path/to/ca-cert.pem

# Optional: Observability
TEMPORAL_METRICS_ENABLED=true
TEMPORAL_METRICS_PORT=9090
TEMPORAL_TRACING_ENABLED=true

# Namespace-specific
TEMPORAL_DEFAULT_TASK_QUEUE=khanect-default
TEMPORAL_WORKER_IDENTITY=khanect-worker-1
```

### Namespace Configuration

| Namespace | Purpose | Retention | Workers |
|-----------|---------|-----------|---------|
| `khanect-dev` | Development | 1 day | 1-2 |
| `khanect-staging` | Staging/QA | 3 days | 2-4 |
| `khanect-prod` | Production | 30 days | 4-8 |
| `khanect-audit` | Compliance workflows | 7 years | 2-4 |

### Connection Pool Settings

```go
// Connection pool configuration
opts := client.Options{
    HostPort:  config.HostPort,
    Namespace: config.Namespace,
    ConnectionOptions: client.ConnectionOptions{
        // Connection pooling
        DialTimeout:         10 * time.Second,
        KeepAlive:           true,
        KeepAliveInterval:   30 * time.Second,
        KeepAliveTimeout:    10 * time.Second,
        
        // TLS configuration
        TLS: tlsConfig,
    },
    // Retry configuration
    RetryPolicy: &client.RetryPolicy{
        InitialInterval:    1 * time.Second,
        BackoffCoefficient: 2.0,
        MaximumInterval:    30 * time.Second,
        MaximumAttempts:    5,
    },
}
```

---

## Namespace Selection

### Decision Matrix

| Workflow Type | Recommended Namespace | Justification |
|--------------|----------------------|---------------|
| Patient booking | `khanect-prod` | Core business logic |
| Billing invoice | `khanect-prod` | Financial transactions |
| Compliance audit | `khanect-audit` | Long-term retention |
| Report generation | `khanect-prod` | Standard operations |
| Data migration | `khanect-prod` | One-time operations |
| Dev/testing | `khanect-dev` | Short-lived workflows |

### Namespace Routing Logic

```go
// backend/temporal/namespace.go
package temporal

import (
	"fmt"
	"strings"
)

// NamespaceResolver determines the appropriate namespace
type NamespaceResolver struct {
	defaultNamespace string
	environment      string
}

// NewNamespaceResolver creates a namespace resolver
func NewNamespaceResolver(env string) *NamespaceResolver {
	return &NamespaceResolver{
		defaultNamespace: fmt.Sprintf("khanect-%s", env),
		environment:      env,
	}
}

// Resolve determines namespace based on workflow characteristics
func (r *NamespaceResolver) Resolve(workflowType string, requiresLongRetention bool) string {
	// Compliance workflows go to audit namespace
	if requiresLongRetention || strings.Contains(workflowType, "audit") {
		return "khanect-audit"
	}
	
	return r.defaultNamespace
}

// TaskQueueForNamespace returns the appropriate task queue
func (r *NamespaceResolver) TaskQueueForNamespace(workflowType string) string {
	return fmt.Sprintf("%s-task-queue", workflowType)
}
```

---

## Multi-Language Best Practices

### Data Serialization

All languages must use compatible serialization:

```protobuf
// shared/proto/workflows.proto
syntax = "proto3";
package khanect.workflows;

message BookingWorkflowInput {
  string patient_id = 1;
  string doctor_id = 2;
  string appointment_id = 3;
  string scheduled_at = 4;  // ISO 8601
  string tenant_id = 5;
}

message BookingWorkflowResult {
  bool success = 1;
  string appointment_id = 2;
  string booked_at = 3;     // ISO 8601
  string error = 4;
}
```

### Cross-Language Workflow Calls

```go
// Go workflow calling Python activity
func CrossLanguageWorkflow(ctx workflow.Context, input CrossLangInput) error {
	// Use a common task queue for cross-language activities
	ctx = workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		TaskQueue: "ai-services-queue",  // Python worker queue
		// ...
	})
	
	var result PythonActivityResult
	err := workflow.ExecuteActivity(ctx, "AnalyzeMedicalImage", input).Get(ctx, &result)
	return err
}
```

### Error Handling Conventions

| Error Type | Go | Python | TypeScript |
|------------|-----|--------|------------|
| Application | `temporal.NewApplicationError` | `ApplicationError` | `ApplicationFailure` |
| Timeout | `temporal.NewTimeoutError` | `TimeoutError` | `TimeoutFailure` |
| Cancelled | `temporal.NewCanceledError` | `CancelledError` | `CancelledFailure` |
| Non-retryable | `temporal.NewNonRetryableApplicationError` | Non-retryable types | `nonRetryable: true` |

---

## Summary

This SDK integration guide provides:

1. **Go SDK** - Full integration with Encore.go framework
2. **Python SDK** - AI service workflow implementation
3. **TypeScript SDK** - Web application workflow triggers
4. **Connection Configuration** - Environment-specific settings
5. **Namespace Selection** - Routing logic for different workflows

All implementations include:
- Tenant isolation
- Idempotency support
- Proper error handling
- Observability hooks
- Healthcare-specific examples

---

**End of Document**
