# EVID-P08-backend-workflow-examples-20260227.md

## Sample Workflow Implementations

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 08 - Redis And Temporal Workflow Platform  
**Subagent:** Backend Platform Engineer (Subagent 3)  
**Date:** 2026-02-27  
**Status:** Complete

---

## Table of Contents

1. [AppointmentBookingWorkflow (Go)](#appointmentbookingworkflow-go)
2. [BillingInvoiceWorkflow (Python)](#billinginvoiceworkflow-python)
3. [PatientOnboardingWorkflow (TypeScript)](#patientonboardingworkflow-typescript)
4. [Saga Pattern Example](#saga-pattern-example)
5. [Scheduled Workflow Example](#scheduled-workflow-example)

---

## AppointmentBookingWorkflow (Go)

### Workflow Definition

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

	// Set activity options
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

	// Register compensation
	defer func() {
		if err != nil {
			logger.Info("Executing compensation - releasing slot")
			compensationCtx := workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
				StartToCloseTimeout: 10 * time.Second,
				RetryPolicy:         common.NoRetryPolicy(),
			})
			_ = workflow.ExecuteActivity(compensationCtx, ReleaseSlot, ReleaseSlotInput{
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

	// Step 4: Send notification (async, fire-and-forget)
	_ = workflow.ExecuteActivity(ctx, SendBookingNotification, SendNotificationInput{
		PatientID:     input.PatientID,
		AppointmentID: input.AppointmentID,
		Type:          "confirmation",
		TenantID:      input.TenantID,
	})

	logger.Info("Booking workflow completed successfully",
		"appointment_id", input.AppointmentID)

	return &BookingWorkflowResult{
		Success:       true,
		AppointmentID: input.AppointmentID,
		BookedAt:      workflow.Now(ctx),
	}, nil
}
```

### Cancellation Handler

```go
// backend/workflows/appointments/cancellation.go
package appointments

import (
	"time"

	"go.temporal.io/sdk/workflow"
)

// CancellationWorkflowInput contains cancellation parameters
type CancellationWorkflowInput struct {
	AppointmentID string `json:"appointment_id"`
	PatientID     string `json:"patient_id"`
	Reason        string `json:"reason"`
	TenantID      string `json:"tenant_id"`
}

// CancellationWorkflow handles appointment cancellation
func CancellationWorkflow(ctx workflow.Context, input CancellationWorkflowInput) error {
	logger := workflow.GetLogger(ctx)
	logger.Info("Processing cancellation", "appointment_id", input.AppointmentID)

	ctx = workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
		RetryPolicy:         common.DefaultRetryPolicy(),
	})

	// Step 1: Validate cancellation eligibility
	var validationResult CancellationValidationResult
	err := workflow.ExecuteActivity(ctx, ValidateCancellation, ValidateCancellationInput{
		AppointmentID: input.AppointmentID,
		PatientID:     input.PatientID,
		TenantID:      input.TenantID,
	}).Get(ctx, &validationResult)

	if err != nil {
		return err
	}

	if !validationResult.CanCancel {
		return fmt.Errorf("cannot cancel appointment: %s", validationResult.Reason)
	}

	// Step 2: Process cancellation
	err = workflow.ExecuteActivity(ctx, ProcessCancellation, ProcessCancellationInput{
		AppointmentID: input.AppointmentID,
		Reason:        input.Reason,
		TenantID:      input.TenantID,
	}).Get(ctx, nil)

	if err != nil {
		return err
	}

	// Step 3: Send cancellation notification
	_ = workflow.ExecuteActivity(ctx, SendCancellationNotification, SendNotificationInput{
		PatientID:     input.PatientID,
		AppointmentID: input.AppointmentID,
		Type:          "cancellation",
		TenantID:      input.TenantID,
	})

	// Step 4: Schedule slot for rebooking if within 24 hours
	if validationResult.IsWithin24Hours {
		_ = workflow.ExecuteActivity(ctx, ReleaseSlotForRebooking, ReleaseForRebookingInput{
			AppointmentID: input.AppointmentID,
			TenantID:      input.TenantID,
		})
	}

	logger.Info("Cancellation processed successfully")
	return nil
}
```

---

## BillingInvoiceWorkflow (Python)

### Workflow Definition

```python
# ai-services/workflows/billing/workflow.py
from dataclasses import dataclass
from datetime import timedelta
from typing import Optional, List

from temporalio import workflow
from temporalio.common import RetryPolicy

with workflow.unsafe.imports_passed_through():
    from .activities import (
        generate_invoice,
        process_payment,
        send_receipt,
        handle_payment_failure,
        send_payment_reminder,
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
    retry_count: int = 0

@dataclass
class BillingWorkflowResult:
    """Result of billing invoice workflow."""
    success: bool
    invoice_id: str
    transaction_id: Optional[str] = None
    error: Optional[str] = None

@workflow.defn
class BillingInvoiceWorkflow:
    """Workflow for processing billing invoices with retry logic."""
    
    def __init__(self):
        self._is_cancelled = False
        self._current_step = "initialized"
    
    @workflow.signal
    async def cancel(self):
        """Signal to cancel the workflow."""
        workflow.logger.info("Received cancellation signal")
        self._is_cancelled = True
    
    @workflow.query
    def get_status(self) -> dict:
        """Query current workflow status."""
        return {
            "step": self._current_step,
            "is_cancelled": self._is_cancelled,
        }
    
    @workflow.run
    async def run(self, input: BillingWorkflowInput) -> BillingWorkflowResult:
        """Execute the billing invoice workflow."""
        workflow.logger.info(
            f"Starting billing workflow for invoice {input.invoice_id}"
        )
        
        # Step 1: Generate invoice
        self._current_step = "generating_invoice"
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
        
        # Step 2: Process payment with critical retry policy
        self._current_step = "processing_payment"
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
                maximum_attempts=5,
                non_retryable_error_types=[
                    "PaymentDeclinedError",
                    "InvalidCardError",
                    "InsufficientFundsError",
                ],
            ),
        )
        
        if not payment_result.success:
            workflow.logger.error(f"Payment failed: {payment_result.error}")
            
            # Handle payment failure with retry scheduling
            await self._handle_payment_failure(input, invoice.id, payment_result.error)
            
            return BillingWorkflowResult(
                success=False,
                invoice_id=input.invoice_id,
                error=payment_result.error,
            )
        
        # Step 3: Send receipt
        self._current_step = "sending_receipt"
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
    
    async def _handle_payment_failure(
        self, 
        input: BillingWorkflowInput, 
        invoice_id: str, 
        error: str
    ):
        """Handle payment failure with retry scheduling."""
        workflow.logger.info("Handling payment failure")
        
        # Record failure
        await workflow.execute_activity(
            handle_payment_failure,
            {
                "invoice_id": invoice_id,
                "error": error,
                "tenant_id": input.tenant_id,
            },
            start_to_close_timeout=timedelta(seconds=30),
        )
        
        # Schedule retry if under max retries
        if input.retry_count < 3:
            workflow.logger.info(f"Scheduling retry #{input.retry_count + 1}")
            
            # Wait before retry
            await workflow.sleep(timedelta(hours=1))
            
            # Start child workflow for retry
            await workflow.execute_child_workflow(
                BillingInvoiceWorkflow.run,
                BillingWorkflowInput(
                    patient_id=input.patient_id,
                    appointment_ids=input.appointment_ids,
                    tenant_id=input.tenant_id,
                    invoice_id=input.invoice_id,
                    payment_method=input.payment_method,
                    amount_cents=input.amount_cents,
                    retry_count=input.retry_count + 1,
                ),
                id=f"billing-retry-{input.invoice_id}-{input.retry_count + 1}",
            )
        else:
            # Max retries reached, send reminder
            await workflow.execute_activity(
                send_payment_reminder,
                {
                    "invoice_id": invoice_id,
                    "patient_id": input.patient_id,
                    "tenant_id": input.tenant_id,
                },
                start_to_close_timeout=timedelta(seconds=30),
            )
```

### Activity Implementations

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
    
    import uuid
    invoice_id = str(uuid.uuid4())
    
    # In production: call billing service API
    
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
        f"Sending receipt for invoice {params['invoice_id']}"
    )
    
    # In production: send email via notification service

@activity.defn
async def handle_payment_failure(params: dict) -> None:
    """Handle failed payment."""
    activity.logger.warning(
        f"Handling payment failure for invoice {params['invoice_id']}"
    )

@activity.defn
async def send_payment_reminder(params: dict) -> None:
    """Send payment reminder."""
    activity.logger.info(
        f"Sending payment reminder for invoice {params['invoice_id']}"
    )
```

---

## PatientOnboardingWorkflow (TypeScript)

### Workflow Trigger (Next.js API)

```typescript
// apps/web/app/api/workflows/onboarding/route.ts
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

    // Verify tenant access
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

function generateIdempotencyKey(prefix: string, identifier: string): string {
  const crypto = require('crypto');
  return `${prefix}-${crypto.createHash('sha256')
    .update(`${identifier}-${Date.now()}`)
    .digest('hex')
    .slice(0, 16)}`;
}

async function verifyTenantAccess(request: NextRequest, tenantId: string): Promise<boolean> {
  // Implement tenant access verification
  return true;
}
```

### Workflow Definition

```typescript
// apps/web/lib/temporal/workflows/patient-onboarding.ts
import { proxyActivities, workflow } from '@temporalio/workflow';
import type * as activities from '../activities';

const { 
  createPatientProfile, 
  sendWelcomeEmail, 
  scheduleFollowup,
  createHealthRecord,
  sendVerificationSMS,
} = proxyActivities<typeof activities>({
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
  healthRecordCreated: boolean;
  error?: string;
}

// Signal and query definitions
export const cancelOnboarding = workflow.defineSignal('cancelOnboarding');
export const getOnboardingStatus = workflow.defineQuery<Partial<PatientOnboardingResult>>('getOnboardingStatus');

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
    healthRecordCreated: false,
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
        healthRecordCreated: false,
        error: 'cancelled_by_user',
      };
    }

    // Step 2: Create initial health record
    await createHealthRecord({
      patientId: input.patientId,
      tenantId: input.tenantId,
    });
    status.healthRecordCreated = true;

    // Step 3: Send welcome email (parallel with SMS if phone provided)
    const emailPromise = sendWelcomeEmail({
      patientId: input.patientId,
      tenantId: input.tenantId,
      email: input.email,
    });

    const smsPromise = input.phone 
      ? sendVerificationSMS({
          patientId: input.patientId,
          tenantId: input.tenantId,
          phone: input.phone,
        })
      : Promise.resolve();

    await Promise.all([emailPromise, smsPromise]);
    status.emailSent = true;

    // Step 4: Schedule follow-up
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
      healthRecordCreated: true,
    };

  } catch (error) {
    logger.error('Patient onboarding failed', { error, patientId: input.patientId });
    return {
      success: false,
      patientId: input.patientId,
      profileCreated: status.profileCreated,
      emailSent: status.emailSent,
      followupScheduled: status.followupScheduled,
      healthRecordCreated: status.healthRecordCreated,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
```

---

## Saga Pattern Example

### Go Saga Implementation

```go
// backend/workflows/common/saga.go
package common

import (
	"context"
	"fmt"

	"go.temporal.io/sdk/workflow"
)

// Compensation is a function that compensates (undoes) an action
type Compensation func(ctx workflow.Context) error

// Saga manages a series of actions and their compensations
type Saga struct {
	compensations []Compensation
	completed     []bool
}

// NewSaga creates a new saga
func NewSaga() *Saga {
	return &Saga{
		compensations: make([]Compensation, 0),
		completed:     make([]bool, 0),
	}
}

// Add adds a compensation to the saga
func (s *Saga) Add(compensation Compensation) {
	s.compensations = append(s.compensations, compensation)
	s.completed = append(s.completed, false)
}

// Compensate runs all compensations in reverse order
func (s *Saga) Compensate(ctx workflow.Context) error {
	// Run compensations in reverse order
	for i := len(s.compensations) - 1; i >= 0; i-- {
		if s.completed[i] {
			if err := s.compensations[i](ctx); err != nil {
				return fmt.Errorf("compensation %d failed: %w", i, err)
			}
		}
	}
	return nil
}

// MarkCompleted marks a step as completed
func (s *Saga) MarkCompleted(index int) {
	if index < len(s.completed) {
		s.completed[index] = true
	}
}
```

### Saga Workflow Usage

```go
// backend/workflows/billing/saga_example.go
package billing

import (
	"go.temporal.io/sdk/workflow"
	"khanect/backend/workflows/common"
)

// TransferWorkflow demonstrates saga pattern for fund transfer
func TransferWorkflow(ctx workflow.Context, input TransferInput) error {
	logger := workflow.GetLogger(ctx)
	saga := common.NewSaga()

	// Step 1: Debit source account
	var debitResult DebitResult
	err := workflow.ExecuteActivity(ctx, DebitAccount, input.SourceAccount, input.Amount).Get(ctx, &debitResult)
	if err != nil {
		return err
	}

	// Add compensation for debit
	saga.Add(func(ctx workflow.Context) error {
		return workflow.ExecuteActivity(ctx, CreditAccount, input.SourceAccount, input.Amount).Get(ctx, nil)
	})
	saga.MarkCompleted(0)

	// Step 2: Credit destination account
	var creditResult CreditResult
	err = workflow.ExecuteActivity(ctx, CreditAccount, input.DestAccount, input.Amount).Get(ctx, &creditResult)
	if err != nil {
		// Compensate debit on failure
		if compErr := saga.Compensate(ctx); compErr != nil {
			logger.Error("Compensation failed", "error", compErr)
		}
		return err
	}

	// Add compensation for credit
	saga.Add(func(ctx workflow.Context) error {
		return workflow.ExecuteActivity(ctx, DebitAccount, input.DestAccount, input.Amount).Get(ctx, nil)
	})
	saga.MarkCompleted(1)

	// Step 3: Record transaction
	err = workflow.ExecuteActivity(ctx, RecordTransaction, input).Get(ctx, nil)
	if err != nil {
		// Compensate all steps on failure
		if compErr := saga.Compensate(ctx); compErr != nil {
			logger.Error("Compensation failed", "error", compErr)
		}
		return err
	}

	logger.Info("Transfer completed successfully")
	return nil
}
```

---

## Scheduled Workflow Example

### Go Scheduled Workflow

```go
// backend/workflows/reminders/scheduled.go
package reminders

import (
	"time"

	"go.temporal.io/sdk/workflow"
)

// AppointmentReminderWorkflow sends periodic reminders
func AppointmentReminderWorkflow(ctx workflow.Context, input ReminderInput) error {
	logger := workflow.GetLogger(ctx)

	// Set query handler for current reminder status
	reminderCount := 0
	err := workflow.SetQueryHandler(ctx, "getReminderCount", func() int {
		return reminderCount
	})
	if err != nil {
		return err
	}

	// Schedule reminders: 24h, 2h, and 15min before appointment
	reminderTimes := []time.Duration{
		input.AppointmentTime.Sub(input.ScheduledTime) - 24*time.Hour,
		input.AppointmentTime.Sub(input.ScheduledTime) - 2*time.Hour,
		input.AppointmentTime.Sub(input.ScheduledTime) - 15*time.Minute,
	}

	for i, delay := range reminderTimes {
		if delay <= 0 {
			continue // Skip past reminders
		}

		logger.Info("Scheduling reminder", "delay", delay, "number", i+1)

		// Use timer for scheduling
		timer := workflow.NewTimer(ctx, delay)
		err := timer.Get(ctx, nil)
		if err != nil {
			logger.Error("Timer failed", "error", err)
			continue
		}

		// Send reminder
		err = workflow.ExecuteActivity(ctx, SendReminder, SendReminderInput{
			PatientID:     input.PatientID,
			AppointmentID: input.AppointmentID,
			ReminderType:  []string{"24h", "2h", "15min"}[i],
			TenantID:      input.TenantID,
		}).Get(ctx, nil)

		if err != nil {
			logger.Error("Failed to send reminder", "error", err)
		} else {
			reminderCount++
		}
	}

	logger.Info("All reminders sent", "count", reminderCount)
	return nil
}
```

### Schedule Configuration

```go
// backend/workflows/reminders/schedule.go
package reminders

import (
	"context"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/workflow"
)

// CreateReminderSchedule creates a scheduled workflow
func CreateReminderSchedule(c client.Client, appointment Appointment) error {
	// Calculate workflow ID
	workflowID := fmt.Sprintf("reminder-%s", appointment.ID)

	// Start workflow that will handle all reminders
	_, err := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:                    workflowID,
		WorkflowTaskTimeout: 10 * time.Second,
		TaskQueue:            "reminders-queue",
		Memo: map[string]interface{}{
			"appointment_id": appointment.ID,
			"patient_id":     appointment.PatientID,
			"tenant_id":      appointment.TenantID,
		},
		SearchAttributes: map[string]interface{}{
			"AppointmentId": appointment.ID,
			"PatientId":     appointment.PatientID,
		},
	}, AppointmentReminderWorkflow, ReminderInput{
		PatientID:      appointment.PatientID,
		AppointmentID:  appointment.ID,
		AppointmentTime: appointment.ScheduledAt,
		ScheduledTime:  time.Now(),
		TenantID:       appointment.TenantID,
	})

	return err
}
```

---

## Summary

| Workflow | Language | Pattern | Use Case |
|----------|----------|---------|----------|
| Appointment Booking | Go | Compensation | Schedule appointments |
| Appointment Cancellation | Go | Standard | Cancel bookings |
| Billing Invoice | Python | Retry with child workflow | Payment processing |
| Patient Onboarding | TypeScript | Parallel activities | New patient setup |
| Saga Pattern | Go | Compensation chain | Multi-step transactions |
| Scheduled Reminders | Go | Timers | Appointment notifications |

---

**End of Document**
