# Saga Pattern with Encore Pub/Sub

## Overview

The Saga pattern is the recommended approach for managing distributed transactions across multiple Encore services in the Khanect OMNI backend. This document explains why asynchronous messaging is required and how Encore's Pub/Sub primitives support it.

---

## Why Not HTTP REST?

A common misconception is that the Saga pattern can be implemented over HTTP REST interfaces. This is **architecturally incorrect** for distributed transactions:

| HTTP Limitation | Why It Breaks Saga |
|-----------------|-------------------|
| Synchronous request/response | If a downstream service is temporarily unavailable, the call fails immediately with no recovery mechanism |
| No guaranteed delivery | Failed HTTP calls are lost unless custom retry logic is built around every call |
| Tight coupling | Services must be online at the exact moment the orchestrator sends the request |
| Unreliable compensation | If a compensation HTTP call fails, there is no built-in retry or dead-letter queue |

The Saga pattern fundamentally requires **asynchronous messaging** (Kafka, RabbitMQ, or Encore Pub/Sub) so that every step—and every compensating transaction—is eventually executed even if participants are temporarily unavailable.

---

## Encore Pub/Sub as the Messaging Backbone

Encore provides a built-in Pub/Sub primitive that satisfies all Saga requirements:

- **Guaranteed delivery:** Messages are persisted until successfully acknowledged
- **Retry with backoff:** Failed message handlers are retried automatically
- **Dead-letter behavior:** Unprocessable messages can be monitored and handled
- **Type-safe topics:** Topics are declared in Go code with compile-time validation

### Declaring a Topic

```go
import "encore.dev/pubsub"

var BookingTopic = pubsub.NewTopic[*BookingEvent]("booking-events", pubsub.TopicConfig{
    DeliveryGuarantee: pubsub.AtLeastOnce,
})
```

### Publishing an Event

```go
BookingTopic.Publish(ctx, &BookingEvent{
    TenantID:    tenantID,
    PatientID:   patientID,
    AppointmentID: apptID,
    Action:      "appointment_created",
})
```

### Subscribing with Compensation Logic

```go
// @Service: billing
encore.Service("billing")

var _ = pubsub.NewSubscription(
    BookingTopic, "billing-booking-events",
    pubsub.SubscriptionConfig[*BookingEvent]{
        Handler: func(ctx context.Context, event *BookingEvent) error {
            // Process billing charge
            // If this fails, the message is retried
            return processBillingCharge(ctx, event)
        },
    },
)
```

---

## Compensation Transactions

If a later step in the Saga fails, earlier steps must be undone via **compensation transactions**. Compensation messages are themselves events published to Pub/Sub.

### Example: Appointment Booking Flow

1. **Create appointment** (`appointments` service) → publish `appointment_created`
2. **Reserve resource** (`facilities` service) → subscribe and confirm
3. **Generate invoice** (`billing` service) → subscribe and charge

If step 3 fails:
- Publish `billing_failed` event
- `appointments` subscriber receives it and runs compensation: cancel appointment
- `facilities` subscriber receives it and runs compensation: release resource

### Compensation Properties

- **Idempotent:** Running the same compensation twice must produce the same result
- **Asynchronous:** Compensation is a Pub/Sub message, not an HTTP call
- **Loggable:** Every compensation action must be audit-logged
- **Eventually consistent:** State may be temporarily inconsistent until compensation completes

---

## Implementation Checklist

When implementing a Saga across Khanect OMNI services:

- [ ] Use Encore Pub/Sub topics for all inter-service coordination
- [ ] Never use HTTP REST for distributed transaction steps
- [ ] Design every step with a corresponding compensation transaction
- [ ] Ensure compensation handlers are idempotent
- [ ] Audit-log every state change and compensation action
- [ ] Add dead-letter / alert monitoring for repeatedly failing handlers
- [ ] Test failure scenarios explicitly (publish failure events in tests)

---

## Services That Benefit from Saga

Cross-service workflows in Khanect OMNI that naturally fit the Saga pattern:

- **Appointment booking + resource reservation + billing invoice**
- **Patient discharge + billing settlement + bed release**
- **Staff schedule update + shift swap notifications + payroll adjustment**

---

## References

- Encore Pub/Sub docs: https://encore.dev/docs/go/primitives/pubsub
- Microservices Patterns (Chris Richardson) — Saga pattern chapter
- `services/backend/*/service.go` — existing service boundaries
