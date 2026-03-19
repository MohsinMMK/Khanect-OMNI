# Requirements

## Scope

This document covers both the completed v1.0 production hardening requirements and the active v1.1 agent architecture implementation requirements.

---

## V1 Requirements (Completed)

### HARDEN-01: Job Queue Test Coverage

The Go job queue in `services/backend/jobs/` must gain meaningful automated tests for core execution paths so queue changes stop shipping unverified.

Acceptance signals:
- `go test ./...` includes real coverage for `services/backend/jobs/`
- Core queue paths are covered: enqueue, claim/lock, success, retry/failure, and visibility of terminal states

Status: ✅ Completed

### HARDEN-02: Root Workflow Standardization

The root `package.json` scripts must stop depending on legacy Bun commands where the repo standard is `pnpm + Nx`.

Acceptance signals:
- Root scripts for build and typecheck use the repo-standard toolchain
- Script intent remains clear for web, mobile, and shared workspaces

Status: ✅ Completed

### HARDEN-03: CI Warning Signal Improvement

The main CI path must reduce or explicitly account for warning debt that hides real regressions.

Acceptance signals:
- High-noise warnings are either fixed or intentionally documented
- CI logs for common paths are easier to interpret during failures

Status: ✅ Completed

### AUTH-01: OpenFGA Rollout Validation

OpenFGA enforcement must have a validated rollout path before production switches to full `enforce`.

Acceptance signals:
- Tuple strategy and expected relations are documented against real app flows
- Enablement criteria for `enforce` are explicit
- Production defaults remain safe until validation is complete

Status: ✅ Completed

### DOC-01: Planning And Status Sync

Planning artifacts must stay aligned with the current architecture and delivery state.

Acceptance signals:
- Roadmap phases map back to requirements
- State file reflects current blockers and next action
- Major phase completions update planning status

Status: ✅ Completed

### AUTH-03: OpenFGA Authorization Parity Closure

The current OpenFGA rollout blockers must be resolved or explicitly waived so `shadow` decisions match intended product behavior closely enough for a future `enforce` cutover.

Acceptance signals:
- Route guards and OpenFGA policy semantics agree for the live patient, schedule, scan, and upload surfaces
- Documented OpenFGA coverage matches the actual code paths
- Remaining `enforce` blockers are reduced to explicit, reviewable business decisions rather than accidental drift

Status: ✅ Completed

### AUTH-04: OpenFGA Enforce Readiness

The remaining OpenFGA rollout decisions must be converted into explicit route intent, documented scope, and a staging-ready operational procedure before any `enforce` attempt.

Acceptance signals:
- Patient self-access and secondary handler surfaces are either supported through active routes or explicitly removed from the expected rollout surface
- Scan lookup, schedule list, and upload status scope are documented as either intentional exclusions or newly protected policy surfaces
- A staging `OPENFGA_ENFORCEMENT_MODE=enforce` runbook exists with smoke checks, observability expectations, and rollback steps that match the current code

Status: ✅ Completed

---

## V2 Requirements (Active - Milestone v1.1)

### MOBILE-01: Typed Mobile API Clients

Both mobile apps must stop using untyped tRPC proxies and adopt shared router types where practical.

Status: ✅ Completed

### AUTH-02: OpenFGA Lifecycle Automation

OpenFGA model and tuple lifecycle should be incorporated into deployment or environment setup workflows.

Status: ✅ Completed

### RELEASE-01: Mobile Store Submission Readiness

Apple and Google submission credentials should be configured for release workflows.

Status: ✅ Completed

### INFRA-01: Self-Hosted Supabase Readiness

Self-hosted Supabase on BLR1 should be planned and executed once infrastructure access and budget exist.

Status: 🚫 Blocked (DigitalOcean access unavailable)

---

## V1.1 Requirements (Active - Agent Architecture)

### AGENT-01: Remove Retell Integration

The legacy Retell webhook integration must be removed from the agent service.

Acceptance signals:
- `retell.go` and `retell_test.go` files removed
- `/api/ai/booking/retell-webhook` endpoint removed
- `RetellEventDeduplicator` removed from service initialization
- `RetellWebhookVerifier` and related types removed
- Notification dispatcher renamed from `DispatchRetellBookingConfirmation` to `DispatchBookingConfirmation`
- All Retell-specific environment variables removed from code
- Existing tests updated and passing

Status: ✅ Completed

### AGENT-02: Voice Gateway WebSocket Endpoint

A WebSocket-based voice gateway must be implemented to handle real-time **in-app voice** interactions (patient speaks into mobile app, not phone call).

**Architecture:** Mobile App → WebSocket → Voice Gateway → Sarvam STT/TTS

Acceptance signals:
- `voice_gateway.go` created with WebSocket handler using `gorilla/websocket`
- Endpoint `/api/ai/voice/stream` implemented as Encore raw endpoint
- JWT authentication enforced for voice sessions
- Session initialization with tenant context
- Bidirectional audio streaming (mobile Opus → server → Sarvam WAV)
- Graceful disconnect and cleanup handling
- Concurrent connection support

Status: 🔄 Not started

### AGENT-03: Sarvam STT Client

A Speech-to-Text client for Sarvam AI must be implemented for **in-app voice** audio processing.

**Audio Flow:** Mobile App (Opus) → Server (opus→WAV conversion via `pion/opus`) → Sarvam STT

Acceptance signals:
- `stt_client.go` created with WebSocket streaming to Sarvam
- Model: `saaras:v3` with modes (transcribe, translate, verbatim, translit, codemix)
- Language auto-detection support
- Confidence threshold handling (0.7 default)
- Error handling and retry logic
- Circuit breaker integration
- Configurable via environment variables
- Mock mode for testing (`AI_PROVIDER_MODE=mock`)

Dependencies: `github.com/pion/opus` for audio conversion

Status: ✅ Completed (2026-03-12)

### AGENT-04: Sarvam TTS Client

A Text-to-Speech client for Sarvam AI must be implemented for **in-app voice** responses.

**Audio Flow:** Sarvam TTS → WAV → Server → WebSocket → Mobile App

Acceptance signals:
- `tts_client.go` created with WebSocket streaming
- Model: `bulbul:v3`
- Support for P0 languages: English, Hindi, Telugu
- Support for P1/P2 languages: Urdu, Tamil, Kannada
- Audio response streaming
- Error handling and fallback
- Circuit breaker integration
- Configurable via environment variables
- Mock mode for testing

Status: 🔄 Not started

### AGENT-05: Voice Session Management

Voice session lifecycle management must be implemented for **in-app voice** interactions.

**Note:** Sessions track in-app voice state (not phone call state).

Acceptance signals:
- `voice_session.go` created
- Session state persistence with state machine (connecting → authenticating → language_detecting → listening → processing → responding → listening/completed/disconnected)
- Required fields tracked: session_id, tenant_id, user_id, language, intent, triage_result, booking_id, emergency_flag
- Session timeout handling (configurable, default 5 min)
- Cleanup on disconnect
- Context retention across turns (max 20 turns for voice, 4096 tokens)
- Critical state protection (emergency_flag, tenant_id, patient_id never summarized)

Status: 🔄 Not started

### AGENT-06: Escalation System

An escalation system for human handoff must be implemented for **in-app voice**.

**Note:** Emergency escalation shows in-app emergency screen (not phone transfer since this is app-based voice).

Acceptance signals:
- `escalation.go` created
- Escalation triggers implemented:
  - Low-confidence classification (< 0.5)
  - Patient frustration (3+ failed attempts)
  - Repeated action failure (3+ failures)
  - Clinical uncertainty
  - Safety ambiguity (`flagged_but_uncertain`)
- Emergency P0 fast-path with keyword matching (chest pain, heart attack, can't breathe, unconscious, seizure, stroke, severe bleeding, suicide, self-harm)
- P0 triggers in-app emergency screen via WebSocket message (not phone call)
- Escalation logging with correlation IDs
- In-app escalation targets defined

Status: 🔄 Not started

### AGENT-07: Safety System Enhancement

The safety system must be enhanced with additional guardrails.

Acceptance signals:
- Input sanitization (control characters, unicode normalization)
- Safety screening for harmful/ambiguous content
- System prompt isolation (prompts in code only)
- Output validation against expected schemas
- Tool validation against allowed tools per agent
- Jailbreak detection with counters and logs
- Bounded refusal for uncertain clinical/billing/consent work

Status: 🔄 Not started

### AGENT-08: Exotel Client

An Exotel client for SMS, WhatsApp, and phone-based escalation.

**Status: 🚫 DEFERRED**

This requirement is deferred to a future milestone. Current implementation uses:
- In-app voice only (WebSocket-based, no phone integration)
- Existing `HTTPNotificationDispatcher` for WhatsApp/Email notifications

When implemented, will provide:
- SMS notification support
- WhatsApp notification support via templates
- Phone-based emergency escalation (alternative to in-app)
- SIP transfer capabilities

Acceptance signals (when implemented):
- `exotel_client.go` created
- Template registration handling
- Queue-backed retry logic
- Circuit breaker integration
- Error handling and logging

Status: 🚫 Deferred to future milestone

### AGENT-09: Circuit Breaker and Resilience

Circuit breaker patterns must be implemented for external dependencies.

Acceptance signals:
- `circuit_breaker.go` created
- Circuit breaker for STT/TTS providers
- Circuit breaker for Exotel
- Fallback to mock mode when providers unavailable
- Configurable thresholds and timeouts
- Metrics and alerting hooks

Status: ✅ Completed (2026-03-12) - STT/TTS circuit breakers implemented, Exotel deferred

### AGENT-10: Database Migrations

Database migrations for agent platform tables must be created.

Acceptance signals:
- `003_agent_audit_log.up.sql` - Audit trail for AI actions
- `004_llm_usage_tracking.up.sql` - Cost tracking
- `005_voice_sessions.up.sql` - Voice session storage
- `006_notification_templates.up.sql` - Registered delivery templates
- All migrations follow existing patterns
- Rollback migrations included

Status: 🔄 Not started

### AGENT-11: Context Manager

A bounded context manager with summarization must be implemented.

Acceptance signals:
- `context_manager.go` created
- Token budget tracking (4096 for voice, 8192 for chat)
- Summarization trigger at 80% of token budget
- Critical state preservation during summarization
- Fast model integration for summarization
- Context window management per session type

Status: 🔄 Not started

### AGENT-12: Observability Integration

Agent-specific observability patterns must be implemented.

Acceptance signals:
- ✅ `observability/agent/metrics.go` - Prometheus metrics
- ✅ `observability/agent/alerts.go` - Alert definitions
- ✅ `observability/agent/logging.go` - Structured JSON logs
- ✅ Metrics: escalation counts, P0 triggers, latency histograms
- ✅ Correlation ID propagation
- ✅ Tenant/user ID hashing in logs

Status: ✅ Completed in Phase 13 (2026-03-19)

---

## Role-to-Agent Access Matrix

**Version:** 1.0  
**Last Updated:** 2026-03-12  
**Status:** Current implementation documented, gaps identified for Phase 15+

> **Future-Proofing Features:** This matrix includes 5 mechanisms to handle change over time:
> 1. **Versioning & Changelog** - Track every matrix change
> 2. **Feature Flag Integration** - Gradual rollout per role/agent
> 3. **Test Requirements** - Automated verification of access control
> 4. **Migration Path** - Step-by-step Current → Target transition
> 5. **Decision Records** - Document why access was granted/denied

> **When to Update:** New role, new agent, access change, or regulatory update

### Changelog

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2026-03-12 | Initial documented matrix with Current vs Target state, gap analysis | System |
| 0.9 | 2026-03-12 | Aligned documented roles with code constants (`CompatRole*`) | System |

### How to Update This Matrix

1. **When adding a new role:**
   - Add row to Target matrix
   - Add to Role Mapping table
   - Update `NormalizeCompatRole()` in code
   - Add permissions to `permissionsForCompatRole()`

2. **When adding a new agent:**
   - Add column to Target matrix
   - Define `RequiredRole` for each tool
   - Add feature flag (e.g., `AGENT_NEW_ENABLED`)
   - Update Gap Analysis table

3. **When changing access:**
   - Update Target matrix
   - Document rationale in changelog
   - Update tests in `tools_test.go`
   - Update feature flag rollout plan

### Matrix Validation

Run this verification after any matrix change:
```bash
# Verify code matches documented permissions
go test ./services/backend/agent/... -run TestRoleAccess

# Verify feature flags are defined
 grep -r "AGENT_.*_ENABLED" services/backend/agent/
```

### Required Tests for Access Control

| Test | Purpose | Location |
|------|---------|----------|
| `TestToolAccessByRole` | Verify each role sees correct tools | `services/backend/agent/tools_test.go` |
| `TestPatientCannotAccessClinicalTools` | Verify Patient role blocked from clinical | `services/backend/agent/access_test.go` (to create) |
| `TestPatientCannotAccessBillingTools` | Verify Patient role blocked from billing | `services/backend/agent/access_test.go` (to create) |
| `TestNurseClinicalAccess` | Verify Nurse can access appropriate clinical | `services/backend/agent/access_test.go` (to create) |
| `TestFeatureFlagBlocksAccess` | Verify feature flags gate agent access | `services/backend/agent/feature_flag_test.go` (to create) |
| `TestOpenFGAPermissions` | Verify OpenFGA relations match matrix | `services/backend/agent/openfga_test.go` (to create) |

### Access Control Implementation Checklist

When implementing a new agent (e.g., Clinical for Patient READ):

- [ ] Add tools with appropriate `RequiredRole` in `tools.go`
- [ ] Add feature flag (e.g., `AGENT_CLINICAL_ENABLED`)
- [ ] Add OpenFGA relation check before agent dispatch
- [ ] Add test: Role X can access when flag enabled
- [ ] Add test: Role X blocked when flag disabled
- [ ] Add test: Role Y cannot access (hierarchy test)
- [ ] Update Current matrix in this document
- [ ] Update changelog with version bump

### Current Implementation vs Target Architecture

This matrix defines **what should be built** (target) vs **what exists today** (current). The gap drives the implementation backlog.

#### Target Access Matrix (Product Intent)

| Role (Code Constant) | Triage | Booking | Clinical | Billing | Compliance |
|----------------------|--------|---------|----------|---------|------------|
| **CompatRolePatient** | FULL | FULL | **READ** | **READ** | NONE |
| **CompatRoleProvider** (Doctor) | FULL | FULL | FULL | READ | READ |
| **CompatRoleNurse** | FULL | FULL | **FULL*** | READ | NONE |
| **CompatRoleStaff** (Receptionist) | FULL | FULL | NONE | FULL | NONE |
| **CompatRoleAdmin** | FULL | FULL | FULL | FULL | FULL |

\* Nurse Clinical FULL excludes prescribing authority

#### Current Implementation Status

| Role | Triage | Booking | Clinical | Billing | Compliance | Notes |
|------|--------|---------|----------|---------|------------|-------|
| **CompatRolePatient** | ✅ FULL | ✅ FULL | ❌ NONE | ❌ NONE | ❌ NONE | Clinical/Billing agents not built |
| **CompatRoleProvider** | ✅ FULL | ✅ FULL | ⚠️ PARTIAL | ❌ NONE | ❌ NONE | Clinical tools exist but limited |
| **CompatRoleNurse** | ✅ FULL | ✅ FULL | ❌ NONE | ❌ NONE | ❌ NONE | No nurse-specific tools |
| **CompatRoleStaff** | ✅ FULL | ✅ FULL | ❌ NONE | ⚠️ PARTIAL | ❌ NONE | Only `calculate_gst` tool |
| **CompatRoleAdmin** | ✅ FULL | ✅ FULL | ✅ FULL | ⚠️ PARTIAL | ❌ NONE | Full tool access, no compliance yet |

#### Gap Analysis (What Needs to be Built)

| Agent | For Role | Gap | Implementation Phase | Feature Flag |
|-------|----------|-----|---------------------|--------------|
| **Clinical** | Patient (READ) | Patient self-service clinical lookup | Phase 15+ | `AGENT_CLINICAL_ENABLED` + patient-scoped policy |
| **Clinical** | Nurse (FULL) | Nurse-appropriate clinical tools | Phase 15+ | `AGENT_CLINICAL_ENABLED` |
| **Clinical** | Provider (FULL) | Full clinical decision support | Phase 15+ | `AGENT_CLINICAL_ENABLED` |
| **Billing** | Patient (READ) | Patient invoice/balance view | Phase 15+ | `AGENT_BILLING_ENABLED` + patient-scoped policy |
| **Billing** | Nurse (READ) | Billing status for coordination | Phase 15+ | `AGENT_BILLING_ENABLED` |
| **Billing** | Provider (READ) | Patient billing status view | Phase 15+ | `AGENT_BILLING_ENABLED` |
| **Billing** | Staff (FULL) | Full billing operations | Phase 15+ | `AGENT_BILLING_ENABLED` |
| **Compliance** | Provider (READ) | Practice compliance reports | Phase 15+ | `AGENT_COMPLIANCE_ENABLED` |
| **Compliance** | Admin (FULL) | Full compliance operations | Phase 15+ | `AGENT_COMPLIANCE_ENABLED` |

### Access Control Decision Records

| Decision | Date | Rationale | Reversible? |
|----------|------|-----------|-------------|
| Patient Clinical = READ (not FULL) | 2026-03-12 | Patients can view own records but cannot use clinical decision tools (safety). Legal requirement (DPDP Act) mandates data access. | Yes - can be restricted if compliance requires |
| Patient Billing = READ (not FULL) | 2026-03-12 | Patients must see invoices (transparency), but cannot create/modify billing records. | Yes - can be expanded to allow partial payments later |
| Nurse Clinical = FULL (minus prescribing) | 2026-03-12 | Nurses are primary caregivers; need vitals, meds, care plans. Prescribing authority restricted to providers per medical regulations. | Yes - prescribing could be added with additional licensing |
| Receptionist Clinical = NONE | 2026-03-12 | Receptionists handle logistics only; no clinical training required for role. | Yes - could add basic vitals collection in future |
| Staff Billing = FULL | 2026-03-12 | Receptionists/fulfillment staff handle payments, insurance, disputes as primary job function. | Yes - could be restricted to READ-only with separate "billing admin" role |
| Compliance = Admin FULL only | 2026-03-12 | Compliance operations are administrative; providers can VIEW reports but cannot modify compliance state. | Yes - could expand to compliance officers role |

#### When to Revisit These Decisions

- **New regulations** (e.g., ABDM updates, DPDP amendments)
- **Customer feedback** (hospitals requesting different access patterns)
- **Safety incidents** (incorrect access leading to data exposure)
- **Role changes** (new hospital roles not in current matrix)

Revisit process: Update this document → Modify code → Update tests → Roll out via feature flags

#### Rollout Strategy per Role

| Role | Current Access | Rollout Stage | Feature Flag State |
|------|----------------|---------------|-------------------|
| Admin | All agents (when built) | First | `AGENT_*_ENABLED=true` |
| Staff | Billing FULL | Second | `AGENT_BILLING_ENABLED=true` |
| Provider | Clinical FULL, Billing READ | Third | `AGENT_CLINICAL_ENABLED=true` |
| Nurse | Clinical FULL, Billing READ | Fourth | `AGENT_CLINICAL_ENABLED=true` |
| Patient | Clinical READ, Billing READ | Last | +patient-scoped policies |

#### Role Mapping (Code Constants)

```go
// services/backend/agent/types.go
NormalizeCompatRole("super_admin") → CompatRoleAdmin
NormalizeCompatRole("admin")        → CompatRoleAdmin
NormalizeCompatRole("provider")     → CompatRoleProvider  // "Doctor"
NormalizeCompatRole("nurse")        → CompatRoleNurse
NormalizeCompatRole("fulfillment")  → CompatRoleStaff     // "Receptionist"
NormalizeCompatRole("facilities")   → CompatRoleStaff     // "Receptionist"
NormalizeCompatRole("staff")        → CompatRoleStaff     // "Receptionist"
NormalizeCompatRole("patient")      → CompatRolePatient   // default
```

#### Permission Sets (Current Code)

```go
CompatRoleAdmin:    ["read:ai", "write:ai", "admin:ai", "read:patients", "write:appointments"]
CompatRoleProvider: ["read:ai", "write:ai", "read:patients", "write:notes"]
CompatRoleNurse:    ["read:ai", "read:patients", "write:notes"]
CompatRoleStaff:    ["read:ai", "write:appointments"]
CompatRolePatient:  ["read:ai", "write:self"]
```

#### Tools by RequiredRole (Current)

| Tool | RequiredRole | Available To |
|------|--------------|--------------|
| `assess_symptoms`, `search_slots`, `create_booking`, `cancel_booking`, `get_patient_bookings` | `CompatRolePatient` | Patient, Nurse, Provider, Staff, Admin |
| `get_patient_count`, `calculate_gst` | `CompatRoleStaff` | Staff, Provider, Admin |
| `lookup_icd11_code`, `check_drug_interactions` | `CompatRoleProvider` | Provider, Admin |

---

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| HARDEN-01 | 1 | ✅ Completed |
| HARDEN-02 | 1 | ✅ Completed |
| HARDEN-03 | 1 | ✅ Completed |
| AUTH-01 | 2 | ✅ Completed |
| DOC-01 | 1-7 | ✅ Completed |
| MOBILE-01 | 3 | ✅ Completed |
| AUTH-02 | 4 | ✅ Completed |
| RELEASE-01 | 4 | ✅ Completed |
| AUTH-03 | 5 | ✅ Completed |
| AUTH-04 | 7 | ✅ Completed |
| INFRA-01 | 6 | 🚫 Blocked |
| AGENT-01 | 8 | ✅ Completed |
| AGENT-02 | 11 | 🔄 Not started |
| AGENT-03 | 10 | ✅ Completed |
| AGENT-04 | 10 | ✅ Completed |
| AGENT-05 | 9 | ✅ Completed |
| AGENT-06 | 12 | 🔄 Not started |
| AGENT-07 | 12 | 🔄 Not started |
| AGENT-08 | 14 | 🚫 Deferred |
| AGENT-09 | 10 | ✅ Completed |
| AGENT-10 | 8, 9 | ✅ Completed |
| AGENT-11 | 9 | ✅ Completed |
| AGENT-12 | 13 | 🔄 Not started |

---

## Exclusions

- DigitalOcean execution work without credentials
- Full Clinical agent implementation (future milestone)
- Full Billing agent implementation (future milestone)
- Full Compliance agent implementation (future milestone)
- Production voice infrastructure deployment
- ABDM integration for Clinical agent
- Model evaluation and quality gates automation
- **Phone-based voice (PSTN/SIP)**: Current implementation uses in-app voice only (WebSocket from mobile app). Phone/Exotel integration is deferred.
- **Exotel integration**: SMS/WhatsApp/phone escalation deferred to future milestone.
