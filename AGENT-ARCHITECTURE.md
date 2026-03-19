# Agent Orchestration & Access Control Architecture

**Version:** 2.1
**Date:** 2026-03-12
**Scope:** Omni Health 2026 — Multi-Tenant Hospital SaaS

---

## 1. Orchestrator Agent Architecture

The Omni Health agent system uses a **central orchestrator pattern**. All AI requests enter through a single gateway (the Orchestrator) which then delegates work to specialized sub-agents based on intent classification.

### 1.1 The Orchestrator (Main Agent)

The Orchestrator lives in `services/backend/agent/` and is the **sole entry point** for all AI interactions. It is NOT a domain expert itself — it is a router, coordinator, and safety enforcer.

- **Entry points:** `/api/ai/query`, `/api/ai/query/stream`, `/api/ai/voice/stream` (planned)
- **Core files (implemented):** `agent/api.go` (HTTP), `agent/query.go` (routing), `agent/genkit.go` (model selection), `agent/safety.go` (guardrails), `agent/triage.go` (intent classification)

### 1.2 Orchestrator Request Flow

| # | Action | Handler | Detail |
|---|--------|---------|--------|
| 1 | Request arrives at `/api/ai/*` | Orchestrator (`agent/api.go`) | Auth + tenant context resolved, safety check |
| 2 | Intent classification | Orchestrator (`agent/triage.go`) | Determines which sub-agent(s) to invoke |
| 3 | Sub-agent dispatch | Orchestrator (`agent/query.go`) | Routes to triage, booking, clinical, billing, or compliance agent |
| 4 | Domain adapter execution | Sub-agent via `agent_adapter.go` | Calls Go backend services (appointments, patients, billing, jobs) |
| 5 | Result aggregation | Orchestrator (`agent/query.go`) | Combines sub-agent results, applies safety filters |
| 6 | Response delivery | Orchestrator (`agent/api.go`) | Returns response via REST or WebSocket stream |

### 1.3 Key Orchestrator Responsibilities

- **Authentication:** Validates JWT, extracts `tenant_id`, `user_id`, and `role` from Supabase Auth claims
- **Tenant Scoping:** Every downstream call carries the tenant context. Sub-agents never operate outside the tenant boundary
- **Intent Classification:** Uses the triage module to determine which sub-agent(s) are needed
- **Multi-Agent Coordination:** Can invoke multiple sub-agents in sequence (e.g., triage → booking)
- **Safety Enforcement:** Pre-screens input through `agent/safety.go` before any sub-agent processes it
- **RBAC Gate:** Checks OpenFGA permissions before dispatching to restricted agents (clinical, compliance)
- **Response Aggregation:** Combines results from sub-agents into a unified response
- **Fallback Handling:** Uses deterministic mock when AI providers are unavailable (`AI_PROVIDER_MODE=mock`)

---

## 2. Sub-Agent Registry

Each sub-agent is a specialized module that the orchestrator can invoke. Sub-agents operate within the tenant boundary established by the orchestrator and **never communicate directly with each other**.

| Agent | Purpose | Triggers | Outputs | Status |
|-------|---------|----------|---------|--------|
| **Triage Agent** | Symptom assessment, urgency scoring, department routing | Patient voice call, chat message, receptionist handoff | Urgency score, recommended department, escalation flag | Implemented |
| **Booking Agent** | Appointment CRUD, slot availability, rescheduling, cancellation | Triage routing, patient direct request, receptionist action | Confirmed appointment, calendar update, SMS/WhatsApp notification | Implemented |
| **Clinical Agent** | Patient history lookup, medication checks, lab result summaries | Doctor/nurse query, pre-appointment prep, clinical decision support | Patient summary, drug interactions, lab trends, ABDM record fetch | **Implemented** (v2.16) |
| **Billing Agent** | Invoice generation, payment status, insurance verification | Post-appointment billing, patient balance inquiry, receptionist billing action | Invoice, payment receipt, outstanding balance, insurance claim status | Planned |
| **Compliance Agent** | ABDM compliance checks, consent audit, DPDP Act validation, data retention | Admin audit request, automated compliance scan, pre-report validation | Compliance report, consent status, violation alerts, remediation actions | Planned |

### 2.1 Sub-Agent Communication Pattern

Sub-agents do NOT call each other directly. All inter-agent communication flows through the orchestrator:

```
Patient: "I have a headache and need an appointment"

Orchestrator receives request
  └── Step 1: Invoke Triage Agent
       └── Returns: urgency=medium, department=general_medicine
  └── Step 2: Invoke Booking Agent (with triage context)
       └── Returns: available_slots, recommended_doctor
  └── Step 3: Aggregate and respond to patient

The orchestrator carries context between steps.
Sub-agents never directly invoke other sub-agents.
```

### 2.2 Agent Adapter Layer

Sub-agents interact with the Go backend through dedicated adapter files. These adapters are the only bridge between the AI layer and business logic:

| Adapter | Purpose | Status |
|---------|---------|--------|
| `jobs/agent_adapter.go` | Async job creation, notification dispatch, deep-work job replay | Implemented |
| `appointments/agent_adapter.go` | Slot queries, booking creation, rescheduling, cancellation | **To build** |
| `patients/agent_adapter.go` | Patient lookup, history retrieval, record access | **To build** |
| `billing/agent_adapter.go` | Invoice queries, payment status, insurance verification | **To build** |

Each adapter enforces its own input validation and tenant scoping. The adapter never trusts the agent layer blindly — it re-validates the `tenant_id` against the database.

---

## 3. Access Control Architecture

Omni Health uses a **layered access control system** combining Supabase Auth (identity), OpenFGA (relationship-based authorization), and application-level RBAC (role capabilities).

### 3.1 Three Layers of Access Control

1. **Supabase Auth (Layer 1 — Identity):** Issues JWTs with custom claims: `x-tenant-id`, `x-role`, `x-user-id`. This is the identity layer. Every request must carry a valid JWT.

2. **OpenFGA (Layer 2 — Relationship Authorization):** Defines who can access which agents based on their role within a tenant. The model lives in `config/openfga/authorization-model.fga`. Enforcement mode is controlled by `OPENFGA_ENFORCEMENT_MODE` (`disabled` | `shadow` | `enforce`).

3. **Role Capabilities (Layer 3 — Application RBAC):** `apps/web/src/lib/auth/role-capabilities.ts` defines granular role-to-capability mappings. This is the UI and API-level guard that determines what each role can see and do.

### 3.2 OpenFGA Model for Agents

The following relations govern agent access in the OpenFGA authorization model:

| Type | Relation | Description |
|------|----------|-------------|
| `type agent` | `can_invoke: [role#member]` | Base permission to call any agent endpoint |
| | `can_invoke_clinical: [role#member]` | Access to clinical agent (doctors, nurses, admins) |
| | `can_invoke_compliance: [role#member]` | Access to compliance agent (admins only) |
| | `can_read_billing: [role#member]` | Read-only billing agent access (patients, doctors) |
| | `can_write_billing: [role#member]` | Full billing agent access (receptionists, admins) |
| `type voice_session` | `can_initiate: [user]` | Permission to start a voice call session |
| | `belongs_to: [tenant]` | Tenant isolation for voice sessions |
| `type tenant` | `member: [user]` | User belongs to this hospital tenant |
| | `admin: [user]` | Tenant-level admin permissions |

### 3.3 Role-to-Agent Access Matrix

| Role | Triage | Booking | Clinical | Billing | Compliance |
|------|--------|---------|----------|---------|------------|
| **Patient** | `FULL` | `FULL` | `READ` | `READ` | `NONE` |
| **Doctor** | `FULL` | `FULL` | `FULL` | `READ` | `READ` |
| **Nurse** | `FULL` | `FULL` | `FULL` | `READ` | `NONE` |
| **Receptionist** | `FULL` | `FULL` | `NONE` | `FULL` | `NONE` |
| **Admin** | `FULL` | `FULL` | `FULL` | `FULL` | `FULL` |
| **Super Admin** | `FULL` | `FULL` | `FULL` | `FULL` | `FULL` |

> **FULL** = Can invoke the agent and act on its outputs
> **READ** = Can query information but not trigger actions
> **NONE** = No access

---

## 4. Role-Specific Agent Access Details

### 4.1 Patient

- **Triage Agent (FULL):** Can describe symptoms, receive urgency scoring, get department recommendations via voice or chat
- **Booking Agent (FULL):** Can view available slots, book appointments, cancel, and reschedule their own appointments
- **Clinical Agent (READ):** Can view their own medical records, lab results, and prescriptions. Cannot query other patients or request clinical decision support
- **Billing Agent (READ):** Can view their own invoices, payment status, and outstanding balances. Cannot generate invoices or modify billing records
- **Compliance Agent (NONE):** No access. Compliance operations are administrative only

### 4.2 Doctor

- **Triage Agent (FULL):** Can review triage assessments, override urgency scores, and re-route patients
- **Booking Agent (FULL):** Can manage their own schedule, block time slots, and approve/reject appointment requests
- **Clinical Agent (FULL):** Full access to patient histories within their tenant, medication checks, lab summaries, ABDM health record fetch, and clinical decision support
- **Billing Agent (READ):** Can view billing status for their patients. Cannot generate or modify invoices
- **Compliance Agent (READ):** Can view compliance reports relevant to their practice. Cannot trigger audits

### 4.3 Nurse

- **Triage Agent (FULL):** Primary triage operator. Can assess symptoms, assign urgency, and route to departments
- **Booking Agent (FULL):** Can book follow-up appointments, manage pre-appointment logistics
- **Clinical Agent (FULL):** Can access patient vitals, medication schedules, and care plans. Cannot prescribe
- **Billing Agent (READ):** Can view billing status for coordination. Cannot modify billing records
- **Compliance Agent (NONE):** No access

### 4.4 Receptionist

- **Triage Agent (FULL):** Can initiate triage on behalf of walk-in patients, forward voice call triage results
- **Booking Agent (FULL):** Primary booking operator. Full schedule management, walk-in registration, appointment coordination
- **Clinical Agent (NONE):** No access to clinical data. Receptionists handle logistics only
- **Billing Agent (FULL):** Can generate invoices, process payments, check insurance status, handle billing disputes
- **Compliance Agent (NONE):** No access

### 4.5 Admin / Super Admin

- **All Agents (FULL):** Full access across all agents within their tenant scope
- **Compliance Agent:** Only role with full compliance access — can trigger audits, view violation reports, manage consent records, validate DPDP Act adherence
- **Super Admin additional:** Can manage tenant configuration, onboard new hospitals, view cross-tenant analytics (Super Admin is platform-level, not hospital-level)

---

## 5. Multi-Tenant Isolation in Agent Layer

Every agent interaction is tenant-scoped. Here is how isolation is enforced at each layer:

### 5.1 JWT Claim Propagation

```
JWT Claims (from Supabase Auth):
  x-tenant-id:  "mina-hospital-hyd"
  x-role:       "patient"
  x-user-id:    "usr_abc123"

Orchestrator (agent/api.go):
  └── Extracts claims from JWT
  └── Creates TenantContext{ID, Role, UserID}
  └── Passes context to every sub-agent call

Sub-Agent (e.g., booking):
  └── Receives TenantContext
  └── Passes to agent_adapter.go
  └── Adapter queries: WHERE tenant_id = $1

PostgreSQL RLS:
  └── Additional enforcement at DB level
  └── Even if adapter has a bug, RLS blocks cross-tenant reads
```

### 5.2 Voice Session Isolation

When a patient calls through the mobile app, the voice session carries tenant context:

1. Mobile app opens WebSocket to `/api/ai/voice/stream` with JWT in the connection header
2. Orchestrator validates JWT, extracts `tenant_id`, creates a `VoiceSession` record in the agent database
3. All STT/LLM/TTS operations within that session are scoped to the tenant
4. Voice session state (conversation history, booking intents) is stored in the agent database with `tenant_id` as a required column
5. Session cleanup runs on disconnect or timeout, ensuring no tenant data lingers in memory

### 5.3 OpenFGA Tenant Tuples

When a user is onboarded to a hospital, the system writes OpenFGA tuples that establish the relationship:

```
// Patient onboards to Mina Hospital
Write(user:usr_abc123, member, tenant:mina-hospital-hyd)
Write(user:usr_abc123, can_invoke, agent:triage)
Write(user:usr_abc123, can_invoke, agent:booking)
Write(user:usr_abc123, can_read_billing, agent:billing)

// Doctor onboards to Mina Hospital
Write(user:doc_xyz789, member, tenant:mina-hospital-hyd)
Write(user:doc_xyz789, can_invoke, agent:triage)
Write(user:doc_xyz789, can_invoke, agent:booking)
Write(user:doc_xyz789, can_invoke_clinical, agent:clinical)
Write(user:doc_xyz789, can_read_billing, agent:billing)
```

---

## 6. Patient Mobile Voice Call Flow

End-to-end flow when a patient uses the mobile app to make a voice call for an appointment:

### 6.1 Complete Flow

1. Patient opens the Omni Health mobile app (`apps/mobile-patient/`)
2. App loads tenant branding (hospital logo, name, colors) based on stored `tenant_id` in Zustand state
3. Patient taps the "Call for Appointment" button on the home screen
4. App initiates WebSocket connection to `/api/ai/voice/stream` with JWT auth header
5. Orchestrator validates JWT, checks OpenFGA: `can_invoke(user, agent:triage)` → allowed
6. Orchestrator creates `VoiceSession` in agent database with `tenant_id`, `user_id`, `session_id`
7. Audio flows: Patient speech → Sarvam STT → text → Orchestrator
8. Orchestrator classifies intent, dispatches to Triage Agent
9. Triage Agent returns: `urgency=medium, department=general_medicine`
10. Orchestrator checks: `can_invoke(user, agent:booking)` → allowed, dispatches to Booking Agent
11. Booking Agent queries `appointments/agent_adapter.go` for available slots (tenant-scoped)
12. Booking Agent returns available slots → Orchestrator → TTS → audio back to patient
13. Patient confirms slot via voice → Booking Agent creates appointment
14. Notification queued via `jobs/agent_adapter.go` (SMS + WhatsApp confirmation)
15. `VoiceSession` updated with `booking_id`, `status=completed`

### 6.2 Security Checkpoints in the Flow

- **Checkpoint 1 (Connection):** JWT must be valid and not expired
- **Checkpoint 2 (Tenant):** `tenant_id` in JWT must match an active tenant in the database
- **Checkpoint 3 (Agent Access):** OpenFGA check before each sub-agent dispatch
- **Checkpoint 4 (Data Access):** PostgreSQL RLS enforces tenant isolation at the query level
- **Checkpoint 5 (Safety):** `agent/safety.go` screens all user input for harmful content before processing

---

## 7. Human Escalation & Emergency Protocols

The agent system must know when to stop trying and hand off to a human. This is a patient safety requirement — AI confidence thresholds are not a substitute for clinical judgment.

### 7.1 Escalation Triggers

| Trigger | Detection | Threshold |
|---------|-----------|-----------|
| **Low confidence classification** | Intent classifier returns confidence score | <0.5 confidence on any intent |
| **Patient frustration** | Repeated rephrasing (3+ attempts at same intent), explicit "talk to a person" / "I want a human" | Keyword match + turn-count heuristic |
| **Repeated failures** | Same action fails 3+ times in a session | Counter per session per action type |
| **Clinical uncertainty** | Clinical agent flags drug interaction or diagnosis it cannot confirm | Agent returns `uncertainty=high` |
| **Billing dispute** | Patient disputes a charge, agent cannot resolve | Agent returns `requires_human=true` |
| **Safety flag** | Safety filter triggers on input but input is likely legitimate medical language | Safety returns `flagged_but_uncertain` |

### 7.2 Escalation Paths

| Channel | Escalation Action | Target | SLA |
|---------|------------------|--------|-----|
| **Voice call** | Warm transfer via Exotel SIP to hospital reception desk | Receptionist on duty | <30s transfer time |
| **Chat** | Create urgent ticket in receptionist dashboard, push notification to on-duty staff | Receptionist or nurse | <2m first response |
| **Clinical query** | Flag for doctor review in provider dashboard, do NOT provide uncertain guidance | Assigned doctor | Next available (no SLA — clinical judgment cannot be rushed) |
| **Billing dispute** | Create billing ticket, notify billing admin | Billing receptionist | <1 business day |

The orchestrator logs every escalation with: `session_id`, `escalation_reason`, `agent_that_escalated`, `turn_count_before_escalation`, `correlation_id`.

### 7.3 Emergency Triage Protocol (P0 Fast-Path)

When the triage agent detects life-threatening symptoms, the system bypasses normal flow entirely. **This path is rule-based, not LLM-dependent** — it must work even if all LLM providers are down.

**P0 trigger keywords** (matched before LLM classification):
- Chest pain, heart attack, breathing difficulty, can't breathe, unconscious, seizure, stroke, severe bleeding, poisoning, suicide, self-harm

**P0 flow:**

```
Patient input contains P0 keyword
  └── SKIP LLM classification (rule-based match is sufficient)
  └── Voice: Play pre-recorded emergency message in session language
       "This sounds like a medical emergency. I am connecting you to the hospital now.
        If you are in immediate danger, please call 112."
  └── Transfer call to hospital reception via Exotel (priority queue)
  └── Simultaneously: Push alert to receptionist dashboard with patient details
  └── Simultaneously: Send SMS to patient's emergency contact (if on file)
  └── Log as P0 triage event in agent_audit_log
  └── DO NOT attempt booking, billing, or any other agent action
```

**P0 pre-recorded messages** are stored as audio files per language, not generated by TTS:
- `assets/emergency/en.mp3`, `assets/emergency/hi.mp3`, `assets/emergency/te.mp3`, etc.
- These must load in <500ms — no external dependency for emergency path

### 7.4 Escalation Metrics

| Metric | Type | Labels |
|--------|------|--------|
| `khanect_agent_escalations_total` | Counter | `reason`, `source_agent`, `target` |
| `khanect_agent_p0_triggers_total` | Counter | `keyword_matched`, `tenant_hash` |
| `khanect_agent_escalation_transfer_seconds` | Histogram | `channel` (voice/chat) |

---

## 8. Conversation Context Management

### 8.1 Context Window Strategy

Each session maintains a conversation history buffer managed by the orchestrator:

| Parameter | Voice Sessions | Chat Sessions |
|-----------|---------------|---------------|
| Max turns retained | 20 | 50 |
| Max total tokens in context | 4,096 | 8,192 |
| Summarization trigger | When buffer exceeds 80% of max tokens | Same |

When the buffer approaches the LLM context limit:
1. Older turns (beyond the most recent 6) are summarized into a condensed context block by a fast model (Haiku)
2. The summary replaces the older turns in the buffer
3. **Critical context is never summarized away**: `tenant_id`, `patient_id`, `session_language`, `active_booking_intent`, `triage_result`, `confirmed_appointment_id`

### 8.2 Session State Schema

```sql
-- Stored in agent DB, part of voice_sessions / chat_sessions tables
session_id          UUID PRIMARY KEY
tenant_id           UUID NOT NULL
user_id             UUID NOT NULL
session_type        TEXT NOT NULL      -- 'voice' | 'chat'
language            TEXT               -- ISO 639-1 code, detected or confirmed
current_agent       TEXT               -- which sub-agent is active
turn_count          INT DEFAULT 0
context_summary     TEXT               -- compressed older turns
active_intents      JSONB              -- e.g. {"booking": {"department": "cardiology", "preferred_date": "2026-03-15"}}
triage_result       JSONB              -- carried forward if triage completed
escalation_count    INT DEFAULT 0
created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
last_activity_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
status              TEXT DEFAULT 'active'  -- 'active' | 'completed' | 'escalated' | 'interrupted' | 'expired'
```

### 8.3 Context Handoff Between Agents

When the orchestrator chains agents (e.g., triage → booking), it does NOT pass raw conversation history. Instead, it creates a structured handoff object:

```go
type AgentHandoff struct {
    SourceAgent     string                 `json:"source_agent"`
    ResultSummary   string                 `json:"result_summary"`
    ExtractedEntities map[string]interface{} `json:"extracted_entities"`
    Confidence      float64                `json:"confidence"`
    SessionLanguage string                 `json:"session_language"`
}

// Example: Triage → Booking handoff
handoff := AgentHandoff{
    SourceAgent:   "triage",
    ResultSummary: "Patient reports persistent headache for 3 days, no fever",
    ExtractedEntities: map[string]interface{}{
        "urgency":    "medium",
        "department": "general_medicine",
        "symptoms":   []string{"headache"},
    },
    Confidence:      0.87,
    SessionLanguage: "te",
}
```

This keeps each agent's context clean and prevents token waste from passing irrelevant conversation history.

### 8.4 Session Expiry

| Condition | Action |
|-----------|--------|
| No activity for 10 minutes (voice) | Close session, save state as `expired`, send SMS summary if booking was in progress |
| No activity for 30 minutes (chat) | Close session, save state as `expired` |
| Explicit user goodbye | Close session, save state as `completed` |
| WebSocket disconnect (voice) | Hold state for 60s reconnection window (see Section 9), then `interrupted` |

---

## 9. Mobile Resilience & Offline Handling

India network reality: 2G pockets in hospital basements, dropped connections during rickshaw rides, power cuts affecting cell towers. The voice pipeline must handle this gracefully.

### 9.1 Voice Call Resilience

| Mechanism | Detail |
|-----------|--------|
| **WebSocket heartbeat** | Client sends ping every 5s, server expects pong within 3s |
| **Disconnect detection** | 3 missed heartbeats → connection considered dropped |
| **Reconnection window** | Server holds session state for 60s after disconnect |
| **Session resume** | Client reconnects with `session_id` in auth header → server resumes from last confirmed state |
| **Window expired** | If 60s passes without reconnect → session marked `interrupted`, patient receives SMS with booking link to continue |

### 9.2 Poor Network Handling

```
Network quality drops (high latency, packet loss)
  └── Voice codec adapts: Opus at adaptive bitrate (6-128 kbps)
  └── If STT returns low-confidence transcription (< 0.5):
       └── Agent asks patient to repeat (max 2 times)
       └── If still low: suggest switching to text chat
  └── If round-trip voice turn exceeds 8s:
       └── Agent sends interim "I'm still working on that" TTS
       └── Prevents patient from thinking the call dropped
```

### 9.3 Partial State Recovery

Booking state is persisted server-side after each confirmed step. If a session is interrupted mid-booking:

| Step Completed | What's Saved | Recovery |
|---------------|-------------|----------|
| Triage done, slots shown | Triage result + shown slots | SMS link opens chat with slots pre-loaded |
| Patient selected a slot | Selected slot + doctor | SMS link opens confirmation screen |
| Appointment confirmed | Booking complete | SMS confirmation sent normally |
| Nothing confirmed | Session metadata only | SMS: "Your call was interrupted. Tap to try again." |

### 9.4 Offline Scenarios (Mobile App)

| Scenario | Behavior |
|----------|----------|
| App opens with no connectivity | Shows cached hospital info, "Connect to internet for AI features" banner |
| Connectivity lost during chat | Messages queued locally via existing sync worker (`apps/mobile-patient/`), sent when online |
| Connectivity lost during voice | WebSocket drops → reconnection window (9.1) → SMS fallback |
| Booking data cached | Last-known doctor schedules cached for **display only** (not for booking — stale slots could double-book) |

---

## 10. Notification Channel Architecture

### 10.1 Provider: Exotel (Planned)

Exotel provides the unified communication layer for SMS, WhatsApp Business API, and programmatic voice:

| Capability | Exotel Feature | Integration Point |
|------------|---------------|-------------------|
| SMS delivery | Exotel SMS API | `jobs/agent_adapter.go` → Exotel REST API |
| WhatsApp Business | Exotel WhatsApp API | `jobs/agent_adapter.go` → Exotel REST API |
| Voice call transfer | Exotel SIP trunk | `agent/voice_gateway.go` → Exotel SIP for escalation transfers |
| IVR fallback | Exotel IVR | Pre-recorded menu for when AI voice is unavailable |
| DLT compliance | Exotel handles DLT registration | Templates registered through Exotel dashboard |

**Integration timeline:** Exotel integration is planned for after the core agent pipeline is functional. Until then, notifications use the existing `jobs/agent_adapter.go` mock/stub pattern.

### 10.2 Notification Types & Channels

| Notification | SMS | WhatsApp | Push (FCM) | In-App |
|-------------|-----|----------|-----------|--------|
| Appointment confirmation | Yes | Yes | Yes | Yes |
| Appointment reminder (24h before) | Yes | Yes | Yes | Yes |
| Appointment reminder (1h before) | No | Yes | Yes | Yes |
| Triage escalation alert (staff) | No | Yes | Yes | Yes |
| P0 emergency alert (reception) | Yes | Yes | Yes | Yes |
| Billing invoice ready | No | Yes | No | Yes |
| Voice session summary | No | Yes | No | Yes |
| Booking interrupted (reconnect link) | Yes | Yes | No | No |
| Consent request | No | Yes | Yes | Yes |

### 10.3 Delivery Guarantees

| Guarantee | How |
|-----------|-----|
| **At-least-once for confirmations** | Job queue with idempotency key (`booking_id + notification_type`). Duplicate SMS won't double-book. |
| **Best-effort for reminders** | If SMS fails → try WhatsApp → try push. Log failure but don't retry indefinitely. |
| **At-least-once for staff alerts** | Acknowledgment tracking: alert stays visible until staff member taps "Acknowledged" |
| **Deduplication** | `jobs/agent_adapter.go` uses idempotency keys to prevent duplicate sends on retry |

### 10.4 Template Management

TRAI requires all commercial SMS in India to use DLT-registered templates:

| Template | Languages | Variables | DLT Category |
|----------|-----------|-----------|-------------|
| `appointment_confirmed` | EN, HI, TE | `{patient_name}`, `{doctor_name}`, `{date_time}`, `{hospital_name}` | Transactional |
| `appointment_reminder` | EN, HI, TE | `{patient_name}`, `{doctor_name}`, `{date_time}`, `{hospital_name}` | Transactional |
| `booking_interrupted` | EN, HI, TE | `{patient_name}`, `{resume_link}`, `{hospital_name}` | Transactional |
| `emergency_contact` | EN, HI, TE | `{patient_name}`, `{hospital_name}`, `{hospital_phone}` | Transactional |
| `billing_ready` | EN, HI, TE | `{patient_name}`, `{amount}`, `{hospital_name}` | Transactional |

WhatsApp templates follow the same structure but support richer formatting (buttons, quick replies).

Patient's preferred language (from session or profile) determines which template variant is sent.

### 10.5 Notification Observability

| Metric | Type | Labels |
|--------|------|--------|
| `khanect_notifications_sent_total` | Counter | `channel` (sms/whatsapp/push/in_app), `template`, `outcome` (sent/failed) |
| `khanect_notifications_delivery_seconds` | Histogram | `channel` |
| `khanect_notifications_ack_total` | Counter | `template`, `acknowledged` (yes/no) — for staff alerts |

---

## 11. Observability & Monitoring

The agent layer integrates into the platform's existing Prometheus + Grafana + Sentry observability stack. The auth service (`services/backend/observability/auth/`) already provides the reference patterns — the agent layer must follow the same conventions.

### 11.1 Existing Observability Infrastructure

| Component | Location | What It Does |
|-----------|----------|--------------|
| Prometheus metrics | `observability/auth/metrics.go` | `khanect_auth_*` counters, histograms, gauges (auth attempts, latency, token refresh, active sessions, security events) |
| Alert rules | `observability/auth/alerts.go` | PrometheusRule YAML with P1-P3 tiered alerts, Grafana dashboard links, runbook URLs |
| Structured logging | `observability/auth/logging.go` | JSON structured logs with PII masking, correlation IDs, hashed user/tenant IDs |
| Web API telemetry | `apps/web/src/lib/observability/api-telemetry.ts` | Request/response timing with Sentry integration |
| Error framework | `apps/web/src/lib/errors/` | SafeMessage, correlation IDs, circuit breakers, retry with backoff, error boundaries |
| Sentry (web) | `apps/web/sentry.client.config.ts` | Client-side exception capture with route/method tags |

### 11.2 Agent Metrics (To Implement)

Follow the `khanect_auth_*` naming pattern. All agent metrics use `khanect_agent_*` namespace:

| Metric | Type | Labels | Purpose |
|--------|------|--------|---------|
| `khanect_agent_requests_total` | Counter | `agent`, `outcome`, `tenant_hash` | Total requests per sub-agent |
| `khanect_agent_latency_seconds` | Histogram | `agent`, `phase` (classify/execute/aggregate) | End-to-end and per-phase latency |
| `khanect_agent_llm_tokens_total` | Counter | `provider`, `model`, `direction` (input/output), `tenant_hash` | Token consumption tracking |
| `khanect_agent_llm_cost_cents` | Counter | `provider`, `model`, `tenant_hash` | Estimated cost in cents |
| `khanect_agent_llm_latency_seconds` | Histogram | `provider`, `model` | LLM provider response time |
| `khanect_agent_safety_triggers_total` | Counter | `trigger_type`, `severity` | Safety filter activations |
| `khanect_agent_intent_classification_total` | Counter | `intent`, `confidence_bucket` | Intent classification distribution |
| `khanect_agent_adapter_calls_total` | Counter | `adapter`, `method`, `outcome` | Backend adapter call tracking |
| `khanect_agent_adapter_latency_seconds` | Histogram | `adapter`, `method` | Adapter call latency |
| `khanect_agent_active_sessions` | Gauge | `session_type` (chat/voice), `tenant_hash` | Active concurrent sessions |
| `khanect_agent_voice_duration_seconds` | Histogram | `tenant_hash`, `outcome` | Voice call duration distribution |
| `khanect_agent_circuit_breaker_state` | Gauge | `dependency` | 0=closed, 1=half-open, 2=open per external dependency |

New file: `services/backend/observability/agent/metrics.go`

### 11.3 Agent Alert Rules (To Implement)

New file: `services/backend/observability/agent/alerts.go`

| Alert | Severity | Condition | Action |
|-------|----------|-----------|--------|
| `AgentHighErrorRate` | P1 | >10% error rate over 5m | Page on-call, check LLM provider status |
| `AgentLLMProviderDown` | P1 | Circuit breaker open for any LLM provider | Auto-failover to backup provider, page if mock-only |
| `AgentHighLatency` | P2 | P95 latency >5s over 5m | Check LLM provider, check DB query performance |
| `AgentTokenBudgetExceeded` | P2 | Tenant exceeds 80% of daily token budget | Notify tenant admin, throttle non-critical agents |
| `AgentSafetyTriggerSpike` | P2 | >5 safety triggers in 1m from same tenant | Log for review, potential prompt injection attack |
| `AgentVoiceSessionDropRate` | P3 | >5% voice sessions dropped in 15m | Check STT/TTS provider, network quality |
| `AgentAdapterSlowQueries` | P3 | Adapter P95 >2s over 5m | Check DB indexes, query plans |
| `AgentIntentConfidenceLow` | P4 | >20% intents classified with <0.6 confidence | Review training data, prompt tuning needed |

### 11.4 Grafana Dashboards (To Create)

| Dashboard | Panels | URL Pattern |
|-----------|--------|-------------|
| **Agent Overview** | Request rate, error rate, latency P50/P95/P99, active sessions by type | `grafana.khanect.health/d/agent-overview` |
| **Agent Cost & Tokens** | Token consumption by tenant, estimated cost by provider/model, daily budget burn rate | `grafana.khanect.health/d/agent-cost` |
| **Agent Safety** | Safety trigger rate, trigger type distribution, blocked requests, prompt injection attempts | `grafana.khanect.health/d/agent-safety` |
| **Voice Pipeline** | Call volume, call duration distribution, STT/TTS latency, drop rate, session lifecycle | `grafana.khanect.health/d/agent-voice` |
| **Agent Adapters** | Adapter call rate, adapter latency, error rate by adapter, slow query tracking | `grafana.khanect.health/d/agent-adapters` |
| **Per-Tenant Agent Usage** | Per-tenant request volume, token usage, cost, error rate (for admin/billing use) | `grafana.khanect.health/d/agent-tenant` |

### 11.5 Agent Structured Logging

New file: `services/backend/observability/agent/logging.go`

Follow the same patterns as `observability/auth/logging.go`:
- JSON structured output
- Hashed `tenant_id` and `user_id` (never plain text in logs)
- Correlation IDs propagated from orchestrator through sub-agents and adapters
- PII redaction: patient symptoms, clinical data, and billing details are logged as categories, never as content
- Conversation content is NEVER logged — only metadata (turn count, intent, agent invoked, latency)

### 11.6 Sentry Integration (Go Agent Service)

The web shell already has Sentry (`@sentry/nextjs`). The Go agent service must add Sentry via `sentry-go`:

New file: `services/backend/agent/sentry.go`

- Capture unhandled panics in the orchestrator
- Capture LLM provider errors (timeouts, rate limits, unexpected responses)
- Capture adapter errors with tenant context (hashed)
- Tag every Sentry event with: `agent`, `tenant_hash`, `session_type`, `provider`
- **Never send patient data, symptoms, or conversation content to Sentry**

### 11.7 Distributed Tracing

Correlation IDs flow end-to-end:

```
Mobile App / Web UI
  └── X-Correlation-Id header (generated by apps/web/src/lib/errors/correlation.ts)
       └── tRPC context captures it
            └── Orchestrator (agent/api.go) reads or generates if missing
                 └── Passes to sub-agent calls
                      └── Passes to agent_adapter calls
                           └── Included in DB query comments for slow-query tracing
                                └── Returned in response headers
```

OpenTelemetry spans should be added at each boundary:
- `agent.request` — full orchestrator lifecycle
- `agent.classify` — intent classification
- `agent.dispatch.{name}` — per sub-agent execution
- `agent.adapter.{service}.{method}` — per adapter call
- `agent.llm.{provider}` — per LLM call
- `agent.voice.stt` / `agent.voice.tts` — per voice pipeline step

---

## 12. Resilience & Degradation

### 12.1 Circuit Breakers

The web shell already has circuit breaker infrastructure (`apps/web/src/lib/errors/retry.ts`). The Go agent service needs equivalent patterns for its external dependencies:

| Dependency | Circuit Breaker Config | Fallback |
|------------|----------------------|----------|
| **LLM Provider (primary)** | 3 failures in 1m → open, 30s cooldown | Switch to secondary provider (see 12.2) |
| **LLM Provider (secondary)** | 3 failures in 1m → open, 30s cooldown | Fall back to deterministic mock (`AI_PROVIDER_MODE=mock`) |
| **Sarvam STT** | 5 failures in 2m → open, 60s cooldown | Return text-input-only mode, notify patient via TTS pre-recorded message |
| **Sarvam TTS** | 5 failures in 2m → open, 60s cooldown | Return text response to mobile app for on-device TTS |
| **OpenFGA** | 5 failures in 1m → open, 30s cooldown | Fall back to role-capabilities static check (Layer 3 only), log shadow violations |
| **Supabase (DB)** | 3 failures in 1m → open, 15s cooldown | Return 503 with retry-after header, no degraded mode for data access |

New file: `services/backend/agent/circuit_breaker.go`

### 12.2 LLM Provider Failover Chain

The orchestrator (`agent/genkit.go`) supports multiple providers. The failover chain is:

```
Primary (configured per tenant) → Secondary → Mock

Example:
  Anthropic Claude → Google Gemini → Deterministic Mock

Failover triggers:
  - Provider returns 5xx for 3 consecutive requests
  - Provider latency exceeds 10s for 3 consecutive requests
  - Provider rate-limits the tenant (429)

Recovery:
  - Circuit breaker enters half-open after cooldown
  - 2 successful requests → close circuit, restore primary
  - Failed probe → re-open circuit, stay on secondary
```

### 12.3 Retry Policies (Go Agent Service)

| Operation | Max Retries | Backoff | Jitter |
|-----------|-------------|---------|--------|
| LLM call | 2 | Exponential (1s, 2s) | ±25% |
| Adapter DB call | 1 | Fixed 500ms | ±25% |
| STT transcription | 2 | Exponential (500ms, 1s) | ±25% |
| TTS synthesis | 1 | Fixed 500ms | ±25% |
| OpenFGA check | 1 | Fixed 200ms | No |
| Notification dispatch | 3 | Exponential (2s, 4s, 8s) | ±25% |

Non-retryable conditions: 400/401/403/404/422 from any service, safety filter rejection, invalid tenant.

### 12.4 Graceful Degradation Modes

| Mode | Trigger | Behavior |
|------|---------|----------|
| **Full AI** | All providers healthy | Normal operation |
| **Reduced AI** | Primary LLM down | Secondary LLM active, slightly higher latency, equivalent quality |
| **Mock AI** | All LLM providers down | Deterministic responses, triage returns "please visit reception", booking returns "call the hospital" |
| **Voice Degraded** | STT or TTS down | Text-only fallback on mobile, pre-recorded "please use chat" message |
| **Read-Only** | DB write failures | Can query data but cannot create appointments/invoices, clear error messaging |
| **Maintenance** | Operator-triggered | Returns 503 with estimated recovery time, mobile shows maintenance screen |

---

## 13. Rate Limiting & Cost Controls

### 13.1 Per-Tenant Rate Limits

Rate limiting prevents any single hospital from exhausting platform-wide AI resources:

| Tier | Requests/min | Voice Sessions (concurrent) | Tokens/day | Monthly Cost Cap |
|------|-------------|---------------------------|-----------|-----------------|
| **Standard** (default) | 60 | 5 | 500K | $150 |
| **Professional** | 200 | 20 | 2M | $500 |
| **Enterprise** | 500 | 50 | 5M | $1,500 |

Rate limit headers returned on every agent response:
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1741795200
X-TokenBudget-Remaining: 380000
```

When a tenant hits 80% of token budget: alert tenant admin, reduce non-critical agent access (compliance scans defer to off-peak).
When a tenant hits 100% of token budget: block new LLM calls, return cached/mock responses, alert platform admin.

### 13.2 Per-User Rate Limits

Within a tenant, individual users have guardrails:

| Role | Max Requests/min | Max Voice Calls/hour |
|------|-----------------|---------------------|
| Patient | 10 | 3 |
| Doctor | 30 | 10 |
| Nurse | 30 | 10 |
| Receptionist | 40 | 15 |
| Admin | 60 | 20 |

### 13.3 LLM Cost Tracking

Every LLM call logs:
- Provider and model used
- Input token count
- Output token count
- Estimated cost (based on provider pricing table maintained in `agent/pricing.go`)
- Tenant ID (hashed in metrics, plain in billing DB)

Cost data is stored in the agent database for billing reconciliation:
```sql
-- agent/migrations/004_llm_usage_tracking.up.sql
CREATE TABLE agent_llm_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    user_id UUID NOT NULL,
    session_id UUID,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    input_tokens INT NOT NULL,
    output_tokens INT NOT NULL,
    estimated_cost_cents INT NOT NULL,
    agent_type TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS: tenant can only see own usage
ALTER TABLE agent_llm_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON agent_llm_usage
    USING (tenant_id = current_setting('app.tenant_id')::UUID);

-- Index for billing queries
CREATE INDEX idx_llm_usage_tenant_date ON agent_llm_usage (tenant_id, created_at);
```

---

## 14. Security — Agent-Specific Threats

### 14.1 Prompt Injection Protection

`agent/safety.go` already provides input screening. Additional layers:

| Layer | What | How |
|-------|------|-----|
| **Input sanitization** | Strip control characters, normalize unicode | Before intent classification |
| **System prompt isolation** | System prompts are never user-modifiable | Hardcoded in Go, not stored in DB |
| **Output validation** | Agent responses are validated against expected schema | Before returning to client |
| **Tool call validation** | LLM tool calls are validated against allowed tool set per agent | Before execution |
| **Jailbreak detection** | Heuristic + LLM-based detection of manipulation attempts | Logged, counted in `khanect_agent_safety_triggers_total` |

### 14.2 PII Handling in Agent Layer

Patient data flows through the agent layer but must never leak:

| Data Type | In-Flight | At-Rest (Agent DB) | In Logs | In Metrics | In Sentry |
|-----------|-----------|--------------------|---------|-----------|-----------|
| Patient symptoms | Encrypted TLS | Stored only as `session_id` reference, symptoms in patient service DB | Category only ("symptom_described") | Not included | Not included |
| Clinical data | Encrypted TLS | Never stored in agent DB — queried live from clinical service | Category only ("clinical_query") | Not included | Not included |
| Billing amounts | Encrypted TLS | Never stored in agent DB | Not included | Not included | Not included |
| Conversation text | Encrypted TLS | Stored with encryption-at-rest in voice_sessions table | Not included | Not included | Not included |
| Tenant ID | JWT claim | Plain in agent DB (RLS-protected) | SHA-256 hash | SHA-256 hash | SHA-256 hash |
| User ID | JWT claim | Plain in agent DB (RLS-protected) | SHA-256 hash | SHA-256 hash | SHA-256 hash |

### 14.3 Audit Trail for AI Actions

Every agent action that modifies data must be audit-logged:

```sql
-- agent/migrations/003_agent_audit_log.up.sql
CREATE TABLE agent_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    user_id UUID NOT NULL,
    session_id UUID,
    agent_type TEXT NOT NULL,
    action TEXT NOT NULL,          -- 'appointment_created', 'triage_completed', 'invoice_generated'
    resource_type TEXT NOT NULL,   -- 'appointment', 'patient', 'invoice'
    resource_id UUID,
    correlation_id TEXT NOT NULL,
    metadata JSONB,               -- PII-free metadata (slot_time, department, urgency_level)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE agent_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON agent_audit_log
    USING (tenant_id = current_setting('app.tenant_id')::UUID);

CREATE INDEX idx_audit_tenant_date ON agent_audit_log (tenant_id, created_at);
CREATE INDEX idx_audit_session ON agent_audit_log (session_id);
CREATE INDEX idx_audit_resource ON agent_audit_log (resource_type, resource_id);
```

This is a compliance requirement under DPDP Act 2023 — all automated processing of personal data must be traceable.

---

## 15. Multi-Language Voice Support

Hyderabad hospitals serve patients speaking multiple languages. The voice pipeline must handle:

### 15.1 Supported Languages

| Language | Sarvam STT | Sarvam TTS | LLM Support | Priority |
|----------|-----------|-----------|-------------|----------|
| English | Yes | Yes | Native | P0 |
| Hindi | Yes | Yes | Native | P0 |
| Telugu | Yes | Yes | Supported | P0 |
| Urdu | Yes | Yes | Supported | P1 |
| Tamil | Yes | Yes | Supported | P2 |
| Kannada | Yes | Yes | Supported | P2 |

### 15.2 Language Detection & Routing

```
Patient speaks → Sarvam STT (auto-detect language)
  └── Returns: { text: "...", language: "te" }
       └── Orchestrator sets session language
            └── LLM system prompt includes language instruction
                 └── LLM responds in detected language
                      └── Sarvam TTS synthesizes in same language
```

Fallback: If confidence of language detection is below 0.7, ask patient to confirm language preference.

### 15.3 Translation for Cross-Language Workflows

When a patient speaks Telugu but the doctor's clinical notes are in English:
- Agent translates the patient's symptom description to English for triage scoring
- Agent presents results back to patient in Telugu
- Clinical notes stored in English (standardized for medical records)
- Booking confirmations sent in patient's preferred language (SMS/WhatsApp)

---

## 16. AI Consent & Regulatory Compliance

### 16.1 Patient Consent for AI Interactions

Under DPDP Act 2023, patients must consent to AI processing of their health data:

| Consent Type | When Collected | Storage | Revocable |
|-------------|---------------|---------|-----------|
| **AI Triage Consent** | First voice/chat interaction | `patient_consents` table | Yes — falls back to human receptionist triage |
| **AI Clinical Data Access** | First clinical agent query about them | `patient_consents` table | Yes — clinical agent returns "consult your doctor directly" |
| **Voice Recording Consent** | Before voice session starts | `voice_sessions.consent_given` | Yes — voice pipeline refuses to start without it |
| **AI Billing Consent** | First billing query | `patient_consents` table | Yes — falls back to manual billing lookup |

Mobile app must present consent UI before first AI interaction. Consent is tenant-scoped (consenting at Hospital A does not imply consent at Hospital B).

### 16.2 ABDM Compliance for Agent Layer

When the Clinical Agent fetches health records via ABDM:
- ABDM consent artifact must be valid and not expired
- Fetch must be logged in ABDM audit trail
- Data fetched must not be cached in the agent layer — queried live each time
- Agent response must include ABDM attribution ("Data sourced from ABDM health records")

### 16.3 Data Retention for Agent Sessions

| Data Type | Retention Period | Justification |
|-----------|-----------------|---------------|
| Voice session metadata | 90 days | Operational debugging, billing reconciliation |
| Voice audio recordings | 30 days then deleted | Dispute resolution, quality assurance |
| Chat conversation history | 90 days | Operational debugging |
| Agent audit log | 7 years | DPDP Act compliance, medical record regulations |
| LLM usage tracking | 2 years | Billing reconciliation, cost optimization |
| Safety trigger logs | 1 year | Security review, model improvement |

Automated cleanup job via `jobs/agent_adapter.go` runs nightly to enforce retention.

---

## 17. Model Governance & Versioning

### 17.1 LLM Model Selection

| Agent | Recommended Model | Why | Fallback |
|-------|------------------|-----|----------|
| Triage | Claude Haiku 4.5 | Fast, cheap, good at classification | Gemini Flash |
| Booking | Claude Haiku 4.5 | Structured tool-calling, low latency | Gemini Flash |
| Clinical | Claude Sonnet 4.6 | Medical reasoning, accuracy critical | GPT-4o |
| Billing | Claude Haiku 4.5 | Structured data, straightforward queries | Gemini Flash |
| Compliance | Claude Sonnet 4.6 | Regulatory reasoning, nuance required | GPT-4o |

### 17.2 Model Version Pinning

Production deployments pin to specific model versions (not `latest`):

```go
// agent/genkit.go model registry
var ModelRegistry = map[string]ModelConfig{
    "triage":     {Provider: "anthropic", Model: "claude-haiku-4-5-20251001", MaxTokens: 1024},
    "booking":    {Provider: "anthropic", Model: "claude-haiku-4-5-20251001", MaxTokens: 2048},
    "clinical":   {Provider: "anthropic", Model: "claude-sonnet-4-6-20260312", MaxTokens: 4096},
    "billing":    {Provider: "anthropic", Model: "claude-haiku-4-5-20251001", MaxTokens: 2048},
    "compliance": {Provider: "anthropic", Model: "claude-sonnet-4-6-20260312", MaxTokens: 4096},
}
```

Model upgrades follow a staged rollout:
1. Evaluate new model version against test suite (`agent/*_test.go`)
2. Deploy to staging with shadow mode (old model serves, new model runs in parallel, results compared)
3. If quality metrics are equal or better → promote to production
4. Keep previous version as fallback for 2 weeks

### 17.3 Prompt Management

System prompts are versioned and stored in code (not database):

```
services/backend/agent/prompts/
  ├── triage_v1.go
  ├── booking_v1.go
  ├── clinical_v1.go
  ├── billing_v1.go
  └── compliance_v1.go
```

Each prompt file includes:
- Version number
- Change log
- Expected input/output schema
- Test cases (used by `*_test.go` files)

### 17.4 Evaluation & Quality

Automated quality checks run in CI:

| Check | Tool | Threshold | Frequency |
|-------|------|-----------|-----------|
| Triage accuracy | Test suite with labeled symptom sets | >90% correct department routing | Every PR |
| Booking tool-call correctness | Structured output validation | 100% valid tool calls | Every PR |
| Safety bypass attempts | Adversarial prompt test suite | 0% bypass rate | Every PR |
| Latency regression | Benchmark suite against mock provider | <10% regression from baseline | Every PR |
| Response language correctness | Language detection on outputs | >95% correct language in response | Weekly |

---

## 18. Scalability & Performance

### 18.1 Horizontal Scaling

| Component | Scaling Strategy | Session Affinity |
|-----------|-----------------|-----------------|
| Orchestrator (HTTP) | Stateless, scale horizontally behind load balancer | Not required |
| Voice Gateway (WebSocket) | Stateful, scale with session affinity | **Required** — sticky sessions via `session_id` cookie |
| Sub-agents | Stateless (context passed per-call) | Not required |
| Adapters | Stateless, use connection pooling | Not required |

### 18.2 Latency Budgets

End-to-end latency targets for the orchestrator pipeline:

| Phase | Budget | Notes |
|-------|--------|-------|
| JWT validation | <10ms | Cached JWKS |
| OpenFGA check | <50ms | Local cache with 30s TTL |
| Intent classification | <200ms | Fast model (Haiku) or rule-based |
| Sub-agent LLM call | <3s | Streaming starts within 500ms |
| Adapter DB call | <100ms | Indexed queries, connection pool |
| Response aggregation | <20ms | In-memory |
| **Total (text)** | **<3.5s** | P95 target |
| **Total (voice turn)** | **<5s** | STT + LLM + TTS, P95 target |

### 18.3 Connection Pooling

```go
// agent/service.go database pool config
MaxOpenConns:    25      // Per-pod
MaxIdleConns:    10
ConnMaxLifetime: 5m
ConnMaxIdleTime: 1m
```

### 18.4 Caching Strategy

| What | Cache | TTL | Invalidation |
|------|-------|-----|-------------|
| JWKS keys | In-memory | 1h | Rotated on Supabase key rotation |
| OpenFGA decisions | In-memory | 30s | Short TTL handles tuple changes |
| Doctor schedules (for booking) | Redis | 5m | Invalidated on schedule update event |
| Tenant config (branding, tier) | In-memory | 10m | Invalidated on admin config change |
| LLM responses | **Never cached** | — | Every query goes to LLM fresh (clinical accuracy) |

---

## 19. Testing Strategy

### 19.1 Existing Test Coverage

The agent service has strong test coverage:
- 14 test files in `services/backend/agent/` covering API, booking, confirmation, genkit, notifications, query, retell, safety, triage, and types

### 19.2 Test Categories

| Category | What | How |
|----------|------|-----|
| **Unit** | Individual agent functions (triage scoring, safety checks, tool validation) | `go test ./agent/...` with mock LLM responses |
| **Integration** | Adapter → DB round-trips with tenant isolation | Test database with RLS enabled |
| **Contract** | Agent adapter interfaces match service expectations | Shared interface types |
| **Safety** | Adversarial inputs don't bypass safety filters | Curated prompt injection corpus |
| **Regression** | Model output quality doesn't degrade on prompt changes | Golden-file test sets with expected outputs |
| **Load** | Orchestrator handles target concurrent sessions | k6 or vegeta against staging |

### 19.3 Mock Provider for Testing

`AI_PROVIDER_MODE=mock` returns deterministic responses:
- Triage: Always returns `urgency=medium, department=general_medicine`
- Booking: Always returns 3 available slots
- Clinical: Returns sample patient summary
- Safety: Never triggers (unless input contains exact test strings)

This enables full end-to-end testing without LLM costs.

---

## 20. Deployment & Rollout

### 20.1 Agent Service Deployment

The agent service deploys as part of the Encore backend on DOKS BLR1 (DigitalOcean Kubernetes, Bangalore):

```
main branch → CI (lint + test + build) → Staging (DOKS BLR1 staging) → Production (DOKS BLR1 prod)
```

### 20.2 Feature Flags for Agent Rollout

| Flag | Purpose | Default |
|------|---------|---------|
| `AGENT_VOICE_ENABLED` | Enable/disable voice pipeline | `false` |
| `AGENT_CLINICAL_ENABLED` | Enable/disable clinical agent | `false` |
| `AGENT_BILLING_ENABLED` | Enable/disable billing agent | `false` |
| `AGENT_COMPLIANCE_ENABLED` | Enable/disable compliance agent | `false` |
| `AI_PROVIDER_MODE` | `live` / `mock` / `shadow` | `mock` in staging, `live` in production |
| `OPENFGA_ENFORCEMENT_MODE` | `disabled` / `shadow` / `enforce` | Per env |

### 20.3 Canary Deployment for Agent Changes

For prompt or model changes:
1. Deploy new version to canary pod (10% traffic)
2. Monitor `khanect_agent_*` metrics for 30m
3. Compare error rate, latency, safety triggers against baseline
4. If within thresholds → promote to 100%
5. If regression detected → auto-rollback to previous version

---

## 21. Implementation Reference

Key files in the codebase that implement the agent orchestration and access control:

### 21.1 Orchestrator Files (Implemented)

- `services/backend/agent/api.go` — HTTP entry points, JWT validation, tenant context creation
- `services/backend/agent/query.go` — Intent routing, sub-agent dispatch, result aggregation
- `services/backend/agent/genkit.go` — LLM provider selection (Anthropic, Google GenAI, GPT-4o, mock fallback)
- `services/backend/agent/triage.go` — Symptom assessment, urgency scoring, department routing
- `services/backend/agent/safety.go` — Input screening, content safety, prompt injection protection
- `services/backend/agent/tools.go` — Tool definitions available to the LLM (search, book, cancel, lookup)
- `services/backend/agent/context.go` — Tenant context propagation, session state management

### 21.2 Sub-Agent Domain Files (Implemented)

- `services/backend/agent/booking.go` — Appointment CRUD through adapter layer
- `services/backend/agent/notifications.go` — Direct notification dispatch
- `services/backend/agent/notification_queue.go` — Async notification queue processing
- `services/backend/agent/retell.go` — Legacy Retell webhook (to be replaced by `voice_gateway.go`)

### 21.3 Access Control Files (Implemented)

- `config/openfga/authorization-model.fga` — OpenFGA model defining agent relations
- `config/openfga/lifecycle.json` — Model versioning and deployment metadata
- `apps/web/src/lib/auth/openfga.ts` — `authorizeAccess()` function for web-side checks
- `apps/web/src/lib/auth/role-capabilities.ts` — Role-to-capability mappings and guards
- `services/backend/auth/` — JWT verification middleware
- `services/backend/tenant/` — Tenant context middleware
- `services/backend/rbac/` — Role-based access middleware

### 21.4 Observability Files (Implemented)

- `services/backend/observability/auth/metrics.go` — Prometheus metrics for auth
- `services/backend/observability/auth/alerts.go` — PrometheusRule alert definitions with Grafana links
- `services/backend/observability/auth/logging.go` — Structured JSON logging with PII masking
- `apps/web/src/lib/observability/api-telemetry.ts` — Web API telemetry with Sentry
- `apps/web/src/lib/errors/` — Correlation IDs, circuit breakers, retry, error boundaries

### 21.5 Files to Create

| File | Purpose | Section Reference |
|------|---------|-------------------|
| `appointments/agent_adapter.go` | Slot queries, booking creation, rescheduling | Section 2.2 |
| `patients/agent_adapter.go` | Patient lookup, history retrieval | Section 2.2 |
| `billing/agent_adapter.go` | Invoice queries, payment status | Section 2.2 |
| `agent/voice_gateway.go` | WebSocket handler for mobile voice sessions | Section 6 |
| `agent/stt_client.go` | Sarvam STT integration | Section 15 |
| `agent/tts_client.go` | Sarvam TTS integration | Section 15 |
| `agent/voice_session.go` | Voice session lifecycle management | Sections 6, 8.2 |
| `agent/escalation.go` | Human escalation logic, P0 emergency fast-path | Section 7 |
| `agent/context_manager.go` | Conversation buffer, summarization, handoff objects | Section 8 |
| `agent/exotel_client.go` | Exotel API integration (SMS, WhatsApp, SIP transfer) | Section 10 |
| `agent/circuit_breaker.go` | Circuit breaker for external dependencies | Section 12.1 |
| `agent/pricing.go` | LLM provider pricing table for cost tracking | Section 13.3 |
| `agent/sentry.go` | Sentry integration for Go agent service | Section 11.6 |
| `agent/prompts/` | Versioned system prompts per agent | Section 17.3 |
| `agent/migrations/003_agent_audit_log.up.sql` | Audit trail table | Section 14.3 |
| `agent/migrations/004_llm_usage_tracking.up.sql` | LLM cost tracking table | Section 13.3 |
| `agent/migrations/005_voice_sessions.up.sql` | Voice session state table | Sections 6, 8.2 |
| `agent/migrations/006_notification_templates.up.sql` | DLT-registered notification templates | Section 10.4 |
| `assets/emergency/` | Pre-recorded P0 emergency audio per language | Section 7.3 |
| `observability/agent/metrics.go` | Agent Prometheus metrics (incl. escalation + notification metrics) | Sections 7.4, 10.5, 11.2 |
| `observability/agent/alerts.go` | Agent alert rules | Section 11.3 |
| `observability/agent/logging.go` | Agent structured logging | Section 11.5 |

---

> **Version 2.1 — 2026-03-12.** This document defines the complete agent orchestration pattern, access control architecture, tenant isolation strategy, human escalation protocols, conversation context management, mobile resilience strategy, notification channel architecture (Exotel), observability stack, resilience patterns, cost controls, security model, and regulatory compliance requirements for Omni Health 2026. All agents are sub-agents of the central orchestrator — they never operate independently or communicate directly with each other. Access is enforced at three layers: Supabase Auth (identity), OpenFGA (relationship authorization), and application RBAC (role capabilities). Observability follows the existing Prometheus + Grafana + Sentry patterns established by the auth service.
