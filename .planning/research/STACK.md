# Stack Research

**Domain:** Production authorization enforcement, LiveKit Cloud production, ABDM FHIR R4 exchange, nurse clinical tools
**Researched:** 2026-03-20
**Confidence:** MEDIUM — web access blocked; findings based on codebase inspection (go.mod, existing infra manifests, INTEGRATIONS.md, existing ABDM service code) plus training knowledge of each domain. Version claims for OpenFGA Helm chart and openfga-go SDK are training-based and should be verified against openfga.dev before implementation.

---

## Existing Stack (Do NOT Re-research)

The following are already in production at v2.16 and require no new investigation:

- Go 1.24.1 + Encore.go v1.52.1 backend
- LiveKit server-sdk-go/v2 v2.16.0 + livekit/protocol v1.45.0
- OpenFGA TypeScript client via raw HTTP in `apps/web/src/lib/auth/openfga.ts`
- ABDM service at `services/backend/abdm/` (HIP/HIU flows, consent types, FHIR mapper in TS)
- CloudNativePG (PG 16) on DOKS BLR1, supabase/data/apps-staging/apps-production namespaces
- pgx/v5 v5.7.6, go-redis/v9 v9.18.0, Prometheus client v1.23.2, Sony gobreaker v1.0.0
- Genkit Go v1.4.0, Anthropic SDK v1.19.0, google/genai v1.41.0

---

## Recommended Stack Additions

### 1. OpenFGA Server on Kubernetes (DOKS)

#### Core Infrastructure

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| `openfga/openfga` (Docker image) | v1.8.x (latest stable) | OpenFGA server process | Official image; smaller than alternatives; runs standalone with postgres backend |
| PostgreSQL (existing CloudNativePG) | PG 16 (already deployed) | OpenFGA tuple storage | OpenFGA supports postgres natively; reuse existing CNPG cluster — add a new `openfga` database rather than running separate storage |
| Helm chart: `openfga/openfga` | v0.2.x | K8s deployment | Official chart from openfga/helm-charts; handles RBAC, Service, ConfigMap, Secret wiring |

**Deployment recommendation:** Deploy to a new `openfga` namespace on DOKS, following the same pattern as the `supabase` namespace. Do not co-locate in `supabase` — different lifecycle and access control requirements.

**Why postgres backend over in-memory/mysql:**
OpenFGA in-memory does not persist tuples across restarts — production unusable. The existing CNPG cluster already handles backup, PITR, and multi-replica. Adding a new `openfga` database to CNPG costs only disk space; no new operator needed.

**Namespace manifest addition (`infra/k8s/base/namespaces.yaml`):**
```yaml
# OpenFGA authorization server
apiVersion: v1
kind: Namespace
metadata:
  name: openfga
  labels:
    environment: production
    tier: platform
    data-classification: internal
    compliance-scope: hipaa
```

**K8s Deployment pattern (plain manifests, not Helm — consistent with existing infra style):**
```yaml
# infra/k8s/openfga/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: openfga
  namespace: openfga
spec:
  replicas: 1   # scale to 2 once validate in staging
  template:
    spec:
      containers:
      - name: openfga
        image: openfga/openfga:v1.8.3
        args:
        - run
        - --datastore-engine=postgres
        - --datastore-uri=$(OPENFGA_DATASTORE_URI)
        env:
        - name: OPENFGA_DATASTORE_URI
          valueFrom:
            secretKeyRef:
              name: openfga-db-credentials
              key: uri
        ports:
        - containerPort: 8080  # HTTP API
        - containerPort: 8081  # gRPC API
        - containerPort: 3000  # Playground (disable in production)
        readinessProbe:
          httpGet:
            path: /healthz
            port: 8080
```

**New GitHub Secrets needed:**
- `OPENFGA_DATASTORE_URI` — postgres connection string to new `openfga` db in CNPG
- `OPENFGA_API_TOKEN` — optional pre-shared key for API authentication (or use mTLS)

**New K8s Secrets needed:**
- `openfga-db-credentials` in `openfga` namespace

#### Go SDK (for future backend-side checks if needed)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `github.com/openfga/go-sdk` | v0.6.x | Go client for OpenFGA API | Only if Encore services need to call OpenFGA directly; current OpenFGA checks live in the Next.js BFF (TypeScript), not in Go |

**Verdict: Do NOT add `openfga/go-sdk` to `go.mod` in this milestone.** All OpenFGA calls go through the web BFF (`apps/web/src/lib/auth/openfga.ts`). The Go backend is not an OpenFGA caller. Adding Go-side FGA checks is a future concern if backend-to-backend authorization is needed.

#### TypeScript SDK (already in use via raw HTTP)

The existing implementation uses raw HTTP fetch to call OpenFGA's API. This is correct and sufficient for shadow-to-enforce transition. The `@openfga/sdk` npm package exists but would be a refactor with no functional benefit for the enforce rollout. **Do not switch to the npm SDK in this milestone** — it adds risk without enabling anything that the raw HTTP client cannot do.

---

### 2. LiveKit Cloud Production Setup

#### What Already Exists

The full LiveKit integration is complete at v2.16:
- `server-sdk-go/v2 v2.16.0` in go.mod
- `livekit/protocol v1.45.0` in go.mod
- `@livekit/react-native ^2.9.6` in mobile apps
- `livekit-client ^2.17.3` in mobile apps
- `livekit_config.go`, `livekit_token.go`, `livekit_agent.go` all implemented

#### What Is Missing for Production

| Gap | What's Needed | Where |
|-----|--------------|-------|
| LiveKit Cloud API credentials | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` from LiveKit Cloud dashboard | GitHub Secrets + K8s Secret in `apps-production` namespace |
| Production room configuration | Room preset selection (conference vs livestream) and egress/ingress config | `livekit_config.go` — add room options struct |
| Agent dispatch monitoring | Room webhook endpoint to receive agent-joined/disconnected events | New handler in `agent` service |

#### No New Go Dependencies Needed

The existing `server-sdk-go/v2 v2.16.0` covers all production LiveKit operations: token generation, room management, agent dispatch, webhook signature verification. Do not update to v2.17+ in this milestone without testing — v2.16.0 is pinned in go.mod and tested.

#### Production Configuration Additions

```go
// livekit_config.go additions for production
type LiveKitRoomConfig struct {
  MaxParticipants int    // 2 for patient-agent sessions
  EmptyTimeout    uint32 // seconds before room closes (suggest 300)
  DepartureTimeout uint32 // seconds after last participant leaves (suggest 60)
}
```

#### LiveKit Cloud Webhook Handler (new — for agent lifecycle events)

LiveKit Cloud sends signed webhook events. Verify with `livekit/protocol`'s `webhook.NewWebhookReceiver` — already in go.mod. No new dependencies.

```go
// Webhook signature verification — already available via existing protocol import
import "github.com/livekit/protocol/webhook"
```

---

### 3. ABDM Integration — FHIR R4 and Clinical Agent

#### Current State

The ABDM service already has substantial implementation:
- `services/backend/abdm/` — client, repository, service, security (HMAC verification)
- `apps/web/src/lib/abdm/fhir-mapper.ts` — TypeScript FHIR R4 mapper (Patient, Appointment)
- `apps/web/src/lib/abdm/adapter.ts` — web adapter
- Types: ABHAProfile, ConsentArtifact, HIPConsentRequest, HIPDataRequest, EntryReference (all defined in `abdm/types.go`)
- Environment variables: `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_CALLBACK_KEY` — all in GitHub Secrets

What the codebase **does not yet have** for the Clinical Agent ABDM integration:
1. FHIR R4 resource construction for health data exchange (Go side) — the TS mapper handles presentation but HIP data push needs Go-side FHIR bundle building
2. ABDM sandbox → production gateway URL switch
3. Clinical agent tool calls that query consent status and pull FHIR bundles

#### FHIR R4 in Go — Recommendation

**Use `google/fhir` (go-fhir) or hand-craft JSON — do NOT add a heavy FHIR framework.**

The ABDM gateway accepts and returns FHIR R4 as JSON-encoded HTTP payloads. The existing pattern in this codebase (raw HTTP client with typed Go structs) is the right approach for ABDM. FHIR R4 resources in ABDM context are a bounded set (Prescription, DiagnosticReport, OPConsultation, DischargeSummary, Immunization, HealthDocument, WellnessRecord — as typed in `HiType` constants).

**Verdict: Do NOT add a FHIR library to go.mod.** The correct approach is to add Go structs for FHIR R4 Bundle and the required resource types (Patient, Condition, Observation, MedicationRequest, DocumentReference) directly in `services/backend/abdm/fhir_types.go`. This matches the existing pattern in `abdm/types.go` and avoids pulling in large generated proto/struct libraries that add build complexity without benefit for a bounded ABDM use case.

**New file to add:** `services/backend/abdm/fhir_types.go` with hand-crafted Go structs for the FHIR R4 resource types used in ABDM exchange. Pattern:

```go
// FHIRBundle represents a FHIR R4 Bundle resource.
type FHIRBundle struct {
  ResourceType string        `json:"resourceType"` // "Bundle"
  ID           string        `json:"id"`
  Type         string        `json:"type"` // "collection" or "transaction"
  Timestamp    string        `json:"timestamp"`
  Total        *int          `json:"total,omitempty"`
  Entry        []BundleEntry `json:"entry,omitempty"`
}

type BundleEntry struct {
  FullURL  string          `json:"fullUrl,omitempty"`
  Resource json.RawMessage `json:"resource"`
}
```

Using `json.RawMessage` for entries allows different resource types without a discriminated union pattern, consistent with the existing `json.RawMessage` usage in `abdm/types.go`.

#### ABDM Gateway URL Configuration

| Environment | Gateway URL |
|-------------|------------|
| Sandbox | `https://dev.abdm.gov.in/gateway` |
| Production | `https://live.abdm.gov.in/gateway` |

Add `ABDM_GATEWAY_ENV=sandbox|production` env var to control which URL is used (not currently parameterized — `ABDMConfig.CMSuffix` differentiates `@sbx` vs `@abdm` but gateway URL is hardcoded).

#### Clinical Agent Tool Additions (in `services/backend/agent/`)

New Genkit tools needed for ABDM integration with the Clinical Agent:

| Tool | Input | Output | Backend Call |
|------|-------|--------|-------------|
| `get_abha_profile` | patientID | ABHAProfile | `abdm.GetABHAProfile()` |
| `check_consent_status` | patientID, purpose | ConsentStatus | `abdm.GetConsentStatus()` |
| `request_health_records` | patientID, hiTypes, dateRange | transaction ID | `abdm.InitiateHIRequest()` |
| `get_available_records` | transactionID | FHIRBundle | `abdm.GetHealthRecords()` |

These follow the existing tool pattern in `services/backend/agent/` (see billing tools: `get_invoice_status`, `process_payment`).

---

### 4. Nurse Clinical Tools — Data Models and UI

#### What Nurses Need (Not in v2.16)

The existing Clinical Agent provides FULL access for nurses but there are no dedicated nurse-facing UI workflows. The provider dashboard (`features/provider/`) is physician-oriented. Nurses need:

1. **Vitals entry** — structured capture of BP, pulse, temperature, SpO2, weight, height, pain scale
2. **Medication administration** — mark medications as administered, record time + dose
3. **Shift handoffs** — structured SBAR (Situation, Background, Assessment, Recommendation) notes
4. **Nurse task queue** — ordered list of pending patient care tasks by room/bed

#### Go Data Models Needed

New file: `services/backend/patients/vitals.go`

```go
type Vitals struct {
  ID              uuid.UUID  `json:"id"`
  PatientID       uuid.UUID  `json:"patient_id"`
  TenantID        uuid.UUID  `json:"tenant_id"`
  RecordedAt      time.Time  `json:"recorded_at"`
  RecordedBy      uuid.UUID  `json:"recorded_by"` // nurse user ID
  BloodPressureSystolic  *int    `json:"bp_systolic,omitempty"`
  BloodPressureDiastolic *int    `json:"bp_diastolic,omitempty"`
  PulseRate       *int       `json:"pulse_rate,omitempty"`    // bpm
  Temperature     *float64   `json:"temperature,omitempty"`   // Celsius
  SpO2            *int       `json:"spo2,omitempty"`          // percentage
  WeightKg        *float64   `json:"weight_kg,omitempty"`
  HeightCm        *float64   `json:"height_cm,omitempty"`
  PainScale       *int       `json:"pain_scale,omitempty"`    // 0-10
  Notes           *string    `json:"notes,omitempty"`
  CreatedAt       time.Time  `json:"created_at"`
}
```

New file: `services/backend/patients/medication_admin.go`

```go
type MedicationAdministration struct {
  ID              uuid.UUID  `json:"id"`
  PatientID       uuid.UUID  `json:"patient_id"`
  TenantID        uuid.UUID  `json:"tenant_id"`
  MedicationName  string     `json:"medication_name"`
  DoseAmount      string     `json:"dose_amount"`
  DoseUnit        string     `json:"dose_unit"`     // mg, ml, units
  Route           string     `json:"route"`          // oral, IV, IM, SC
  AdministeredAt  time.Time  `json:"administered_at"`
  AdministeredBy  uuid.UUID  `json:"administered_by"` // nurse user ID
  OrderedBy       *uuid.UUID `json:"ordered_by,omitempty"` // provider user ID
  Status          string     `json:"status"` // GIVEN, REFUSED, HELD, OMITTED
  Notes           *string    `json:"notes,omitempty"`
  CreatedAt       time.Time  `json:"created_at"`
}
```

New file: `services/backend/patients/handoff.go`

```go
// SBAR handoff note
type ShiftHandoff struct {
  ID              uuid.UUID  `json:"id"`
  PatientID       uuid.UUID  `json:"patient_id"`
  TenantID        uuid.UUID  `json:"tenant_id"`
  HandoffAt       time.Time  `json:"handoff_at"`
  HandingOffNurse uuid.UUID  `json:"handing_off_nurse"`
  ReceivingNurse  *uuid.UUID `json:"receiving_nurse,omitempty"`
  Situation       string     `json:"situation"`   // Current patient status
  Background      string     `json:"background"`  // Relevant history
  Assessment      string     `json:"assessment"`  // Nurse's assessment
  Recommendation  string     `json:"recommendation"` // Action items
  CreatedAt       time.Time  `json:"created_at"`
}
```

#### Database Migrations Needed

Three new migrations (numbered sequentially after `021_compliance_scheduler`):
- `022_vitals.sql` — `patient_vitals` table
- `023_medication_admin.sql` — `medication_administrations` table
- `024_shift_handoffs.sql` — `shift_handoffs` table

All three go in `supabase/migrations/` (shared), following the pattern of `020_compliance_alerts.sql`.

#### tRPC Router Additions

New nurse procedures in the compliance or a new `nurse.ts` router:
```typescript
// Recommended: new apps/web/src/server/trpc/routers/nurse.ts
nurse.vitals.record    // nurseProcedure — record vitals
nurse.vitals.list      // nurseProcedure — list patient vitals
nurse.meds.administer  // nurseProcedure — record administration
nurse.meds.list        // nurseProcedure — list admin history
nurse.handoff.create   // nurseProcedure — create SBAR handoff
nurse.handoff.list     // nurseProcedure — list handoffs for shift
nurse.tasks.list       // nurseProcedure — task queue for nurse's patients
```

#### Web UI Feature Module

New feature module: `apps/web/src/features/nurse/`

Components needed:
- `VitalsEntryForm.tsx` — numeric inputs with validation ranges (alert if BP > 180/120, SpO2 < 90)
- `VitalsHistory.tsx` — timeline chart using existing Recharts
- `MedicationAdminLog.tsx` — tabular MAR (Medication Administration Record)
- `ShiftHandoffForm.tsx` — SBAR structured text areas
- `NurseTaskQueue.tsx` — ordered list with priority/urgency indicators

These follow the existing pattern of `features/compliance/`, `features/provider/` with CVA variants and shadcn/ui primitives.

#### No New Frontend Libraries Needed

Vitals charts: existing Recharts `^3.8.0` handles sparklines and time-series.
Forms: existing React 19 + Zod + tRPC pattern.
MAR table: existing shadcn/ui Table primitives.

#### OpenFGA Model Extension for Nurse Actions

Current model in `config/openfga/authorization-model.fga` does not explicitly define nurse-specific actions. New relations to add:

```fga
# In tenant type:
define nurse: [user]
define can_record_vitals: nurse or provider or admin
define can_administer_medication: nurse or provider or admin
define can_create_handoff: nurse or admin
```

This is the only authorization model change needed for v2.17 nurse features.

---

## Installation

### Go (services/backend/) — No New Direct Dependencies

The existing go.mod already has everything needed. No `go get` commands required.

Only changes to go.mod will be indirect if transitive dependencies update via `go mod tidy`.

### K8s Infrastructure (new files to create)

```bash
# Create openfga namespace and deployment manifests
# infra/k8s/openfga/namespace.yaml
# infra/k8s/openfga/deployment.yaml
# infra/k8s/openfga/service.yaml
# infra/k8s/openfga/secret.yaml (gitignored template)
# infra/k8s/openfga/network-policy.yaml

# Apply
kubectl apply -f infra/k8s/openfga/
```

### Database (CNPG) — New Databases

Add to `infra/k8s/supabase/cloudnative-pg.yaml` bootstrap SQL:
```sql
CREATE DATABASE openfga;
GRANT ALL PRIVILEGES ON DATABASE openfga TO encore_backend;
-- Note: openfga connects with its own user, not encore_backend
-- Create dedicated openfga role:
CREATE ROLE openfga_server WITH LOGIN PASSWORD 'CHANGEME';
GRANT ALL PRIVILEGES ON DATABASE openfga TO openfga_server;
```

### Migrations (supabase/migrations/) — New Files

```sql
-- 022_vitals.sql
-- 023_medication_admin.sql
-- 024_shift_handoffs.sql
```

---

## Alternatives Considered

| Recommended | Alternative | Why Not |
|-------------|-------------|---------|
| Plain K8s manifests for OpenFGA | Helm chart `openfga/openfga` | Existing infra uses plain manifests (redis.yaml, gotrue.yaml pattern); Helm adds complexity without benefit at this scale |
| CNPG postgres for OpenFGA storage | Separate Redis or MySQL | CNPG already deployed, backup/PITR covered, no additional infra; MySQL not in stack at all |
| Hand-crafted FHIR Go structs | `google/fhir` Go library | google/fhir pulls massive generated proto stubs; ABDM uses a bounded subset of FHIR R4; raw structs + json.RawMessage matches existing codebase pattern |
| New `nurse.ts` tRPC router | Extend `compliance.ts` | Nurse workflows are clinically distinct from compliance; separate router keeps domain boundaries clean and matches features/ directory structure |
| Recharts for vitals charts | New charting library | Already in stack at v3.8.0; sparklines and line charts sufficient for vitals history |
| CNPG-resident OpenFGA DB | Separate DO Managed DB | Cost savings; existing backup infrastructure; consistent with CloudNativePG decision made in v2.16 |

---

## What NOT to Add

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| `@openfga/sdk` npm package | Current raw HTTP implementation in `openfga.ts` is sufficient for enforce rollout; refactoring adds risk to shadow→enforce cutover | Existing `openfga.ts` with `fetch()` |
| `openfga/go-sdk` in go.mod | All OpenFGA calls are in the TypeScript BFF; no Go service calls OpenFGA today | Nothing — Go backend does not need FGA client |
| FHIR library (go-fhir, HAPI client) | ABDM uses a bounded FHIR R4 subset; full library is 100k+ LOC generated code | Hand-crafted structs in `fhir_types.go` |
| LiveKit SDK update (v2.17+) | v2.16.0 is tested and pinned; production config only needs env vars, not SDK changes | Environment variable configuration only |
| HL7 v2 adapter | ABDM uses FHIR R4 only; HL7 v2 is legacy and not used in ABDM flows | FHIR R4 via REST/JSON |
| Separate PostgreSQL instance for OpenFGA | Additional cost and ops burden | Existing CNPG cluster — new `openfga` database |
| `temporal.io` for nurse workflows | Encore's built-in job queue (`services/backend/jobs/`) handles async clinical tasks | Encore jobs service |

---

## Stack Patterns by Variant

**If OpenFGA server goes down in production:**
- Web app falls back to `shadow` mode (allow-all) via existing `!isConfigured(config)` branch
- Set `OPENFGA_ENFORCEMENT_MODE=shadow` in K8s config to restore service immediately without redeploy
- Do not implement circuit breaking in the enforce path until first enforce release is stable

**If ABDM sandbox credentials differ from production:**
- `ABDM_GATEWAY_ENV=sandbox` routes to `https://dev.abdm.gov.in/gateway`
- `ABDM_GATEWAY_ENV=production` routes to `https://live.abdm.gov.in/gateway`
- `ABDMConfig.CMSuffix` already handles `@sbx` vs `@abdm` distinction

**If nurse features need mobile access (staff app):**
- Extend `packages/api-client/src/mobile-contract.ts` with nurse procedures
- Add screens to `apps/mobile-staff/` following existing mobile-staff patterns
- This is deferred from v2.17 — web-only nurse tools first

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| OpenFGA server v1.8.x | PostgreSQL 14+ | CNPG PG 16 fully compatible |
| OpenFGA server v1.8.x | `openfga.ts` raw HTTP client | API stable since v1.x; no breaking changes in check/write endpoints |
| LiveKit server-sdk-go v2.16.0 | LiveKit Cloud production | Cloud is always forward-compatible with recent SDK versions |
| pgx/v5 v5.7.6 (existing) | New nurse tables via Encore migrations | No change — Encore handles migration application |
| Genkit Go v1.4.0 (existing) | New ABDM Genkit tools | Tool registration pattern unchanged |

---

## Environment Variables Summary (New for v2.17)

| Variable | Service | Purpose | Where to Set |
|----------|---------|---------|-------------|
| `OPENFGA_API_URL` | Web (Next.js) | OpenFGA server URL (e.g. `http://openfga.openfga.svc.cluster.local:8080`) | K8s ConfigMap + VPS `.env.production` |
| `OPENFGA_STORE_ID` | Web (Next.js) | Store ID created during setup | GitHub Secret + K8s Secret |
| `OPENFGA_AUTHORIZATION_MODEL_ID` | Web (Next.js) | Model ID after publish | GitHub Secret + K8s Secret |
| `OPENFGA_API_TOKEN` | Web (Next.js) | Optional API bearer token | GitHub Secret + K8s Secret |
| `OPENFGA_ENFORCEMENT_MODE` | Web (Next.js) | `shadow` → `enforce` cutover | K8s ConfigMap (not Secret — no sensitive data) |
| `OPENFGA_DATASTORE_URI` | OpenFGA server | CNPG postgres connection string | K8s Secret in `openfga` namespace |
| `LIVEKIT_URL` | Go backend | `wss://project.livekit.cloud` | GitHub Secret + K8s Secret |
| `LIVEKIT_API_KEY` | Go backend | LiveKit Cloud API key | GitHub Secret + K8s Secret |
| `LIVEKIT_API_SECRET` | Go backend | LiveKit Cloud API secret | GitHub Secret + K8s Secret |
| `ABDM_GATEWAY_ENV` | Go backend | `sandbox` or `production` | K8s ConfigMap |

---

## Confidence Assessment

| Area | Confidence | Basis |
|------|------------|-------|
| OpenFGA server deployment pattern | MEDIUM | Training knowledge of openfga/openfga image and postgres storage backend; image version (v1.8.3) is training-based — verify at hub.docker.com/r/openfga/openfga before deploy |
| OpenFGA SDK decision (no new deps) | HIGH | Codebase inspection confirms raw HTTP client exists and works; TypeScript SDK would be a refactor with no new capability |
| LiveKit production gap analysis | HIGH | Codebase confirms server-sdk-go v2.16.0 installed; INTEGRATIONS.md confirms only env vars are missing |
| ABDM FHIR approach (no library) | HIGH | Codebase inspection of abdm/types.go pattern + abdm/client.go raw HTTP style; consistent recommendation |
| Nurse data models | HIGH | Standard clinical domain knowledge; SBAR, vitals, MAR are established nursing workflows; column types match existing Go patterns |
| OpenFGA Helm chart version | LOW | Training-based; could not verify against openfga/helm-charts at time of research |
| ABDM gateway production URL | MEDIUM | `live.abdm.gov.in` is the known production gateway; verify against NHA ABDM sandbox docs before switching |

---

## Sources

- `D:/Khanect OMNI/services/backend/go.mod` — exact dependency versions (HIGH confidence)
- `D:/Khanect OMNI/.planning/codebase/INTEGRATIONS.md` — existing integration state (HIGH confidence)
- `D:/Khanect OMNI/.planning/codebase/STACK.md` — existing stack (HIGH confidence)
- `D:/Khanect OMNI/services/backend/abdm/types.go` — existing ABDM data model (HIGH confidence)
- `D:/Khanect OMNI/services/backend/abdm/client.go` — raw HTTP client pattern (HIGH confidence)
- `D:/Khanect OMNI/.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md` — OpenFGA deploy prerequisites (HIGH confidence)
- `D:/Khanect OMNI/infra/k8s/base/namespaces.yaml` — K8s namespace pattern (HIGH confidence)
- `D:/Khanect OMNI/infra/k8s/supabase/cloudnative-pg.yaml` — CNPG bootstrap pattern (HIGH confidence)
- Training knowledge — OpenFGA server image, FHIR R4 resource types, ABDM gateway URLs, SBAR nursing handoff protocol (MEDIUM/LOW — verify before implementing)

---

*Stack research for: Khanect Omni Health v2.17 — Production Auth, Voice & ABDM*
*Researched: 2026-03-20*
