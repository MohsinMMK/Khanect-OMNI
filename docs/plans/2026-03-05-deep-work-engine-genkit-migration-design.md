# Deep Work Engine + Agno→Genkit Migration Design

**Date:** 2026-03-05
**Status:** Approved
**Scope:** Replace Python AI service (Agno) with Go Genkit agents + autonomous Deep Work engine

---

## 1. Architecture

```
┌─────────────────────────────────────────────────┐
│              Go Backend (Encore)                 │
│                                                   │
│  ┌──────────────┐  ┌───────────────────────────┐ │
│  │ Existing      │  │ NEW: agent/               │ │
│  │ Services      │  │                           │ │
│  │ ┌────────────┐│  │ agents/    → 5 Genkit     │ │
│  │ │appointments││  │              agents       │ │
│  │ │billing     ││  │ tools/     → Go wrappers  │ │
│  │ │inventory   │◄──┤              (direct call)│ │
│  │ │patients    ││  │ orchestrator/ → Deep Work │ │
│  │ │reports     ││  │              Plan→Act→Obs │ │
│  │ └────────────┘│  │ mcp/       → MCP client   │ │
│  │               │  │ ws/        → WebSocket    │ │
│  │ jobs/         ◄──┤              live feed    │ │
│  │ (state store) │  └───────────────────────────┘ │
│  └──────────────┘                                 │
│          │                     │                   │
│          ▼                     ▼                   │
│     PostgreSQL          Claude / Gemini            │
│   (agent_jobs +         (via Genkit plugins)       │
│    step history)                                   │
└─────────────────────────────────────────────────┘
          │
          ▼ WebSocket
┌─────────────────┐
│   Next.js Web   │
│   (Live Feed UI)│
└─────────────────┘
```

### Key Decisions

- **Hybrid approach:** Agent package inside `services/backend/agent/`, imports existing services directly (no HTTP hop)
- **LLM providers:** Claude (triage, clinical, compliance, orchestrator), Gemini (booking, billing)
- **OpenAI dropped** — no clear advantage over Claude + Gemini with native Genkit support
- **Big bang migration** — build all agents, then delete `services/ai/` in one shot (0 hospitals connected = safe)
- **WebSocket** for live feed — bidirectional (pause/cancel/approve from client)

---

## 2. Database Schema

### agent_jobs

| Column | Type | Purpose |
|---|---|---|
| id | UUID PK | Job identifier |
| tenant_id | UUID NOT NULL | RLS isolation |
| user_id | UUID NOT NULL | Requesting user |
| agent_type | TEXT NOT NULL | triage/booking/billing/clinical/compliance/orchestrator |
| goal | TEXT NOT NULL | User's original request |
| status | TEXT | pending/running/paused/completed/failed/cancelled |
| current_plan | TEXT | LLM's current plan text |
| step_count | INT | Current step number |
| max_steps | INT (default 20) | Circuit breaker |
| max_cost_cents | INT (default 500) | Budget limit ($5 default) |
| spent_cents | INT | Running cost tracker |
| artifacts | JSONB | Final outputs [{type, url, summary}] |
| error | TEXT | Error message if failed |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Last update timestamp |

### agent_job_steps (append-only)

| Column | Type | Purpose |
|---|---|---|
| id | UUID PK | Step identifier |
| job_id | UUID FK | References agent_jobs |
| step_number | INT | Sequential step number |
| phase | TEXT | plan/act/observe |
| action | TEXT | Tool name or 'think' |
| input | JSONB | Tool input params |
| output | JSONB | Tool result |
| tokens_used | INT | LLM tokens consumed |
| cost_cents | INT | Step cost |
| duration_ms | INT | Execution time |
| created_at | TIMESTAMPTZ | Immutable timestamp |

Separate tables (not JSONB array) for indexing, WebSocket streaming, and audit trail.

---

## 3. Agent Definitions

| Agent | Provider | Safety | Tools | Confirmation |
|---|---|---|---|---|
| Triage | Claude | Strict (read-only) | fhir_patient_summary, fhir_observations | Never |
| Clinical | Claude | Strict (read-only) | fhir_patient_summary, fhir_observations, icd11_lookup, drug_interactions | Never |
| Compliance | Claude | Strict (read-only) | fhir_patient_summary, billing_invoice_status, audit_trail | Never |
| Booking | Gemini | Moderate | slot_checker, create/cancel/reschedule_appointment | Mutations |
| Billing | Gemini | Moderate | billing_invoice_status, billing_pending_invoices, gst_calculator | Refunds/write-offs |
| Orchestrator | Claude | Strict | All tools + start_deep_work + sub-agents as tools | Destructive actions |

### Tool Registry (14 tools)

**Direct Go function calls (no HTTP):**
- slot_checker → appointments.GetAvailableSlots()
- create_appointment → appointments.CreateAppointment()
- cancel_appointment → appointments.CancelAppointment()
- reschedule → appointments.RescheduleAppointment()
- billing_invoice → billing.GetInvoice()
- billing_pending → billing.ListPending()
- gst_calculator → billing.CalculateGST()
- icd11_lookup → knowledge.SearchICD11()
- drug_interactions → knowledge.CheckInteractions()
- audit_trail → compliance.GetAuditTrail()
- start_deep_work → jobs.Enqueue()

**MCP client calls (HTTP):**
- fhir_patient_summary → MCP → FHIR server
- fhir_observations → MCP → FHIR server

### Safety Enforcement

```go
type ToolSafety struct {
    RequiresConfirmation  bool
    AllowedRoles          []string
    ReadOnly              bool
    MaxTimeout            time.Duration
    RiskLevel             string   // none/low/medium/high/critical
}
```

- Read-only agents cannot be given mutation tools
- Confirmation-required tools pause job, send WebSocket approval request
- Human approves/rejects via WebSocket → job resumes or re-plans

---

## 4. Deep Work Engine (Plan→Act→Observe Loop)

### Loop Flow

```
PLAN   → Ask LLM "what next?" given goal + step history
ACT    → Execute tool or sub-agent
OBSERVE → Save result to DB, broadcast via WebSocket, check limits
REPEAT → Until done, budget exceeded, circuit breaker, or user cancel
```

### Exit Conditions

- LLM declares goal complete
- step_count >= max_steps (circuit breaker, default 20)
- spent_cents >= max_cost_cents (budget, default $5)
- User sends "cancel" via WebSocket
- User sends "pause" → waits for "resume"
- Tool needs confirmation → waits for human approval
- Unrecoverable error

### Worker Integration

Registered as `agent_deep_work` job handler in existing `services/backend/jobs/` system. Picked up via PostgreSQL SKIP LOCKED polling.

---

## 5. WebSocket Protocol

### Endpoint

```
ws://backend/api/agent/jobs/:id/ws?token=<jwt>
```

### Server→Client Messages

```json
{"type": "step", "step": 3, "phase": "act", "action": "fhir_patient_summary", "summary": "Fetching patient records...", "progress": "3/20"}
{"type": "confirmation_required", "step": 4, "action": "create_appointment", "details": {...}}
{"type": "status", "status": "completed", "artifacts": [{...}]}
{"type": "error", "message": "Budget limit reached", "recoverable": false}
{"type": "cost", "spent_cents": 142, "max_cents": 500, "tokens_used": 28400}
```

### Client→Server Commands

```json
{"command": "pause"}
{"command": "resume"}
{"command": "cancel"}
{"command": "approve", "step": 4}
{"command": "reject", "step": 4, "reason": "Wrong time slot"}
```

### Resilience

- Reconnect replays missed steps via `GET /api/agent/jobs/:id/steps?after=<step>`
- Job continues running regardless of WebSocket connection
- DB is source of truth, WebSocket is live overlay

---

## 6. Migration Phases

### Phase 1: Go Agent Foundation + All 5 Agents

```
services/backend/agent/
├── agent.go                 # Genkit AI instance, provider config
├── agents/
│   ├── triage.go            # Claude
│   ├── clinical.go          # Claude
│   ├── compliance.go        # Claude
│   ├── booking.go           # Gemini
│   └── billing.go           # Gemini
├── tools/
│   ├── registry.go          # Tool registry with safety metadata
│   ├── appointments.go      # Wraps appointments service
│   ├── billing.go           # Wraps billing service
│   ├── knowledge.go         # ICD-11, drug interactions
│   ├── mcp_fhir.go          # MCP client
│   └── mcp_billing.go       # MCP client
├── safety/
│   ├── guardrails.go        # PII redaction, forbidden actions
│   └── roles.go             # Role-based tool access
└── migrations/
    └── 1_agent_jobs.up.sql  # DB tables
```

**Deliverable:** All 5 agents callable via `agent.Query(ctx, agentType, query)`, tools working, tests passing.

### Phase 2: Deep Work Engine + Job Integration

```
services/backend/agent/
├── orchestrator/
│   ├── orchestrator.go      # Plan→Act→Observe loop
│   ├── planner.go           # LLM planning prompt construction
│   ├── executor.go          # Tool dispatch + sub-agent delegation
│   ├── budget.go            # Cost tracking, circuit breakers
│   └── handler.go           # jobs.RegisterHandler integration
├── ws/
│   ├── handler.go           # WebSocket upgrade + connection manager
│   ├── protocol.go          # Message types
│   └── hub.go               # Per-job broadcast
```

**Deliverable:** Deep Work jobs run in background, steps persisted, WebSocket streaming, pause/cancel/approve functional.

### Phase 3: Retell Webhook + API Parity

```
services/backend/agent/
├── api.go                   # All Encore API endpoints
│   # POST /api/ai/query
│   # POST /api/ai/query/stream
│   # POST /api/ai/triage/assess
│   # POST /api/ai/booking/*
│   # POST /api/ai/deep-work
│   # GET  /api/ai/jobs/:id
│   # WS   /api/ai/jobs/:id/ws
├── retell/
│   ├── webhook.go           # Retell webhook handler
│   ├── verifier.go          # HMAC-SHA256
│   └── dedup.go             # Event deduplication
```

**Deliverable:** Full API parity with Python service. Retell webhook functional. `WEB_INTERNAL_SHARED_SECRET` eliminated.

### Phase 4: Delete Python + Cleanup

**Delete:** `services/ai/`, `infra/docker/ai.Dockerfile`, Python CI steps
**Update:** CLAUDE.md, `.planning/codebase/*.md`, K8s manifests, docker-compose, tRPC AI calls

**Deliverable:** Python fully removed. 2 runtimes (Go + TS). `go test ./...` covers all backend + AI.

### Phase Dependencies

```
Phase 1 ──▶ Phase 2 ──▶ Phase 3 ──▶ Phase 4
(agents)    (deep work)  (API+retell) (delete python)
```

---

## 7. What Gets Eliminated

| Removed | Replacement |
|---|---|
| services/ai/ (entire Python service) | services/backend/agent/ (Go) |
| infra/docker/ai.Dockerfile | Already in backend container |
| Python CI pipeline (pytest) | go test ./... |
| WEB_INTERNAL_SHARED_SECRET bridge | Direct Go function calls |
| 3rd runtime (Python) | 2 runtimes (Go + TS) |
| Agno framework dependency | Genkit (Go) |
| OpenAI provider | Claude + Gemini only |
| httpx HTTP client (AI→backend) | Direct imports |

## 8. Verification Criteria

- All 5 agents respond correctly to test queries
- Deep Work loop completes multi-step tasks with circuit breakers
- WebSocket streams steps in real-time, pause/cancel/approve work
- Retell webhook passes signature verification + deduplication
- `go test ./...` passes with agent test coverage
- `pnpm nx run-many -t lint,typecheck,test,build --all` passes
- Zero references to `services/ai/` remain after Phase 4
- No `WEB_INTERNAL_SHARED_SECRET` references remain
