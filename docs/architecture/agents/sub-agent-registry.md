# Sub-Agent Registry

## Purpose

Each sub-agent is a specialized module that the orchestrator can invoke inside the tenant boundary it establishes. Sub-agents never communicate directly with one another; all chaining happens through the orchestrator.

## Status summary

| Agent | Purpose | Typical triggers | Outputs | Status |
|------|---------|------------------|---------|--------|
| Triage Agent | Symptom assessment, urgency scoring, department routing | Patient voice call, chat symptom description, receptionist handoff | Urgency score, recommended department, escalation flag | `Implemented` |
| Booking Agent | Appointment CRUD, slot search, reschedule, cancellation | Triage routing, patient direct request, receptionist action | Booked slot, calendar update, notification request | `Implemented` |
| Clinical Agent | History lookup, medication checks, lab summaries, ABDM fetch | Doctor or nurse query, pre-appointment review | Patient summary, interaction warnings, lab trends | `Planned` |
| Billing Agent | Invoice, balance, payment status, insurance verification | Post-visit billing, balance inquiry, receptionist billing action | Invoice detail, receipt, balance, claim status | `Planned` |
| Compliance Agent | Consent audit, DPDP checks, retention validation, ABDM compliance | Admin audit request, automated scan, pre-report validation | Compliance report, consent state, remediation alerts | `Planned` |

## Communication rule

A patient saying "I have a headache and need an appointment" does not cause the triage and booking agents to communicate directly. The orchestrator invokes triage first, carries forward urgency and department context, then invokes booking with that context and returns one combined response.

## Agent boundaries

- Triage classifies and routes; it does not own scheduling state.
- Booking mutates appointments; it does not make clinical decisions.
- Clinical reasons over patient health data; it should not bypass consent or tenant scope.
- Billing handles financial lookups and actions allowed by role.
- Compliance evaluates policy and regulatory obligations; it is not a front-door patient agent.

## Adapter layer

Sub-agents talk to business capabilities through dedicated adapters, which are the bridge between AI behavior and core backend services.

| Adapter | Responsibility | Status |
|--------|----------------|--------|
| `jobs/agent_adapter.go` | Async jobs, notification dispatch, replay of deferred work | `Implemented` |
| `appointments/agent_adapter.go` | Slot lookup, booking, reschedule, cancellation | `Planned` |
| `patients/agent_adapter.go` | Patient lookup, history retrieval, record access | `Planned` |
| `billing/agent_adapter.go` | Invoice, balance, insurance, payment status | `Planned` |

## Adapter rules

- Adapters re-validate tenant context instead of trusting the agent blindly.
- Adapters are the only place where the AI layer touches domain services and data access.
- Validation failures at the adapter layer are treated as security and correctness failures, not model mistakes.
