# Research: Stack Additions for v0.2

> **Scope:** Identify concrete libraries, tools, infrastructure, and versions needed for the four v0.2 target features.  
> **Baseline:** TanStack Start + React 19 (web), Expo 55 + React Native 0.85 (mobile), Go 1.26 + Encore.go (backend), PostgreSQL 16 via Supabase on DOKS BLR1, WatermelonDB (mobile offline), Genkit v1.4.0 + LiveKit (AI/voice).

---

## OpenFGA Enforcement

### Current State
- **Model:** Defined in `config/openfga/authorization-model.fga` (schema 1.1) covering `user`, `tenant`, `patient`, and `appointment` types.
- **Middleware:** RBAC middleware exists in `services/backend/rbac/` but is role-based only; no Fine-Grained Authorization (FGA) integration.
- **Deployment:** OpenFGA server is **not deployed**; `lifecycle.json` notes `isConfigured()` returns false because `OPENFGA_*` env vars are unset.
- **SDK:** The Go backend does **not** currently import `github.com/openfga/go-sdk`.

### What to Add/Deploy

| Item | Recommendation | Version / Notes |
|------|----------------|-----------------|
| **OpenFGA Server** | Self-hosted on DOKS BLR1 (Helm) or managed OpenFGA Cloud | Helm chart `openfga/openfga` (latest stable). Self-hosted preferred for DPDP/data residency. |
| **Go SDK** | `github.com/openfga/go-sdk` | `v0.6.x` (latest stable for Go 1.22+; compatible with Go 1.26). |
| **CLI / CI Tool** | `openfga` CLI for model validation + tuple drift checks | `v0.6.x` (match SDK). |
| **Tuple Sync Script** | Repo-owned dry-run tuple sync (mentioned in `lifecycle.json`) | Implement as Go binary or Encore cron job under `services/backend/openfga/` or `scripts/`. |
| **Enforcement Mode Env** | `OPENFGA_ENFORCEMENT_MODE` | Values: `disabled` → `shadow` → `enforce`. Store in K8s secrets + GitHub Secrets. |

### Required Secrets/Config
- `OPENFGA_API_URL` (e.g., `http://openfga.data.svc.cluster.local:8080`)
- `OPENFGA_STORE_ID`
- `OPENFGA_AUTHORIZATION_MODEL_ID`
- `OPENFGA_API_TOKEN` (optional, for API token auth)

### Integration Points
1. **Auth Middleware Chain** (`services/backend/rbac/middleware.go`): Insert FGA check **after** JWT validation and **before** RBAC permission enforcement. In `shadow` mode, log denials without blocking; in `enforce` mode, return 403 on check failure.
2. **Tenant Isolation**: The existing `tenantFunctionMiddleware` should remain the first gate; FGA is an *additional* object-level check (e.g., "can this provider read *this* patient?").
3. **Tuple Bootstrapping**: On tenant creation, write tuples (`tenant:xxx#provider@user:yyy`) to OpenFGA. Keep this in the `tenant` service or a dedicated `openfga` service package.
4. **Drift Detection**: Run a nightly Encore cron job (or K8s CronJob) that reconciles PostgreSQL tenant memberships/patient assignments against OpenFGA tuples.

---

## Billing & Reports

### Current State
- **Domain models:** `Invoice`, `Payment`, `InsuranceClaim`, `ClaimDocument` are defined in `services/backend/billing/billing.go`.
- **PDF endpoint:** `GetInvoicePDF` in `services/backend/billing/invoice.go` is intentionally stubbed (`TODO(Billing-v2)`).
- **Document upload:** Web `UploadDocumentDialog` is **metadata-only** (no file storage backend in v0.1).
- **Reports:** `services/backend/reports/` has inventory report types and `ScheduledReport` domain model, but no scheduling worker or export generation.
- **Job worker:** `services/backend/jobs/` has a polling worker framework ready for cron-driven dispatch.

### PDF Generation Options

| Option | Library / Tool | Pros | Cons | Verdict |
|--------|----------------|------|------|---------|
| **A. Pure Go PDF** | `github.com/go-pdf/fpdf` v2 | No external service; embeddable in Encore container | Manual layout for GST invoices is tedious | **Candidate for simple invoices** |
| **B. Go HTML→PDF** | `github.com/signintech/gopdf` or `github.com/SebastiaanKlippert/go-wkhtmltopdf` | Easier styling | `wkhtmltopdf` requires OS binary; `gopdf` has limited CSS | Less preferred |
| **C. Gotenberg (microservice)** | Docker image `gotenberg/gotenberg:8` | Full HTML/CSS invoice templates; GST-compliant formatting easy | Requires sidecar / internal service deployment | **Best for professional invoices** |
| **D. Cloud API** | e.g., DocRaptor, PDFShift | Fast to integrate | Recurring cost; data leaves cluster (DPDP risk) | **Not recommended** |

**Recommendation:** Deploy **Gotenberg 8** as an internal service in the `apps-production` namespace (or a dedicated `utilities` namespace) and call it via HTTP from the billing service. Invoice templates can be maintained as HTML files in `services/backend/billing/templates/`. For claim PDFs or simple receipts, fallback to `github.com/go-pdf/fpdf/v2` if latency to Gotenberg is a concern.

### Document Upload/Storage

**Requirement:** Insurance claim documents and eventually patient documents need actual file storage.

| Layer | Recommendation | Notes |
|-------|----------------|-------|
| **Backend upload handler** | Encore API endpoint receiving `multipart/form-data` | Validate MIME types, virus scan (optional ClamAV sidecar), size limits (10MB). |
| **Object Store** | **Supabase Storage** (already part of self-hosted Supabase) | No new vendor; RLS policies can enforce tenant isolation at the bucket level. |
| **Alternative** | MinIO on DOKS (S3-compatible) | If Supabase Storage is not yet provisioned on DOKS; adds operational overhead. |
| **Mobile upload** | `expo-document-picker` + `expo-file-system` (staff mobile) | Pick claim documents; upload via presigned URL or direct tRPC mutation. |

**Stack additions:**
- Go: `github.com/supabase-community/storage-go` (or use plain `net/http` with Supabase Storage REST API) for backend-to-storage proxying.
- TypeScript (mobile): `expo-document-picker` (already available in Expo 55 ecosystem) for staff app claim uploads.

### Report Scheduling

**Requirement:** Scheduled reports (inventory, billing summary) with email delivery.

| Component | Recommendation | Notes |
|-----------|----------------|-------|
| **Scheduler** | Encore Cron (`encore.dev/cron`) | Native to stack; no extra infra. Define cron expressions in `services/backend/reports/cron.go`. |
| **Job Queue** | Reuse existing `services/backend/jobs/` worker | Enqueue `generate_report` jobs from cron handler to avoid long-running API requests. |
| **Excel export** | `github.com/xuri/excelize/v2` | Generate `.xlsx` for inventory/billing reports (widely used, actively maintained). |
| **CSV export** | Go standard library (`encoding/csv`) | Zero-dependency fallback. |
| **Email delivery** | Existing **Resend** integration | Attach report files; keep under 25MB total. |

**Schema additions:**
- Add `report_jobs` table (already modeled as `ReportJob` in `reports/reports.go`) with status tracking.
- Add `report_files` metadata table linking to Supabase Storage / MinIO path.

---

## Voice Pilot (LiveKit)

### Current State
- Backend agent code, STT/TTS pipeline, and mobile-patient voice UI are **implemented**.
- `infra/livekit/values.production.yaml` and `values.staging.yaml` are ready.
- **Not deployed:** No `voice` namespace on DOKS; GitHub Secrets `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` are empty.
- Mobile-patient already includes `@livekit/react-native` v2.10.0 and `@config-plugins/react-native-webrtc` v13.0.0.

### LiveKit Cloud vs Self-Hosted

| Factor | LiveKit Cloud | Self-Hosted on DOKS BLR1 |
|--------|---------------|--------------------------|
| **Data residency** | ❌ No India region (closest: Singapore/EU) | ✅ BLR1 (Bangalore) — DPDP compliant |
| **Latency** | ~40-60ms to Singapore | ~5-15ms within Hyderabad |
| **Cost** | Pay per minute | DOKS node cost only (~$24-48/mo per node) |
| **Operational load** | Low | Medium (Helm upgrades, cert management) |
| **Compliance** | Requires cross-border data transfer assessment | Straightforward India-only narrative |

**Verdict:** **Self-hosted is mandatory** for DPDP Act 2023 compliance. LiveKit Cloud can only be an emergency fallback (documented in `livekit-production-runbook.md`).

### Required Secrets/Config

**GitHub Secrets + K8s Secrets (`voice` namespace):**
- `LIVEKIT_URL` → `wss://voice.khanect.com`
- `LIVEKIT_API_KEY` → generated via `livekit-server` bootstrap or manual secret
- `LIVEKIT_API_SECRET` → 32+ character random string

**K8s Secret (`livekit-credentials` in `voice` namespace):**
```bash
kubectl create secret generic livekit-credentials \
  --from-literal=api-key="<key>" \
  --from-literal=api-secret="<secret>" \
  -n voice
```

**Infrastructure prereqs already documented:**
- TLS certs for `voice.khanect.com` and `turn.voice.khanect.com` (cert-manager + letsencrypt-prod)
- Redis in `data` namespace (used by LiveKit for distributed state)
- Ingress-nginx with UDP support (for TURN/WebRTC)
- DO LoadBalancer allowing UDP ports 50000-60000

### Physical Device Testing Requirements

**Critical constraint:** Expo Go does **not** support WebRTC. A **development build** is required.

| Requirement | Details |
|-------------|---------|
| **Build tool** | EAS Build (`eas build --platform android --profile development`) or local `npx expo run:android` |
| **Expo plugin** | `@livekit/react-native-expo-plugin` v1.0.2 (already in `mobile-patient/package.json`) |
| **Dev client** | `expo-dev-client` must be added to `mobile-patient` (and `mobile-staff` if voice expands to staff) |
| **Minimum OS** | Android 12+ (API 31) or iOS 15+ |
| **Devices needed** | 1x Android phone (primary pilot device), 1x iPhone (optional, for iOS WebRTC validation) |
| **Network test** | Test on hospital Wi-Fi (corporate firewalls often block UDP; verify TURN fallback on TCP 3478) |

**Stack addition:** Add `expo-dev-client` (~55.0.x) to `@khanect/mobile-patient` dependencies and configure `eas.json` with a `development` build profile if not already present.

---

## Mobile Feature Parity

### Current State
- **Web clinical workspace:** `PatientWorkspace` in `apps/web-vite/app/components/patient/workspace/` supports:
  - Summary, Clinical, Vitals, Notes, Visits & Orders tabs
  - Modals: Record Vitals, New Clinical Note, Add Diagnosis, Prescribe Medication, Edit Patient, Upload Document, New Appointment
- **Staff mobile:** `apps/mobile-staff/src/app/patient/[id].tsx` only shows:
  - Overview (contact info), Appointments, Tasks
  - No vitals entry, no notes, no prescriptions, no diagnoses, no document upload

### Stack Changes for Clinical Workspace on Expo

**No new framework changes** are needed; the staff mobile already uses:
- Expo Router v55
- NativeWind v4 + Tailwind CSS v3
- React Query v5 + tRPC v11
- WatermelonDB v0.28 for offline

**UI additions required:**
- `@khanect/shared` or local components for bottom-sheet modals (vitals, notes, prescriptions) — can reuse the existing `SurfaceCard`, `EmptyState` patterns.
- `expo-document-picker` for claim/document upload parity.
- `react-native-reanimated` v4.2.1 (already installed) for smooth modal transitions.

**Data-layer additions required:**
- Extend `@khanect/data-layer` hooks for staff-facing mutations if they don't already exist:
  - `useRecordVitalsMutation`
  - `useCreateClinicalNoteMutation`
  - `useAddDiagnosisMutation`
  - `usePrescribeMedicationMutation`
  - `useUploadClaimDocumentMutation`

### Offline/Sync Considerations

**Current sync architecture:** `apps/mobile-staff/src/lib/sync/worker.ts` handles task/alert/schedule reconciliation with a server-wins conflict policy.

**Clinical data is more complex** because of the server-side 24h edit window (already enforced in backend).

| Data Type | Offline Strategy | Sync Priority |
|-----------|------------------|---------------|
| **Vitals** | Queue in WatermelonDB `sync_queue`; upload when online | High (real-time clinical relevance) |
| **Clinical Notes** | Draft locally; sync on explicit "Save". Respect 24h server edit window on conflict. | Medium |
| **Diagnoses** | Read-heavy; cache in WatermelonDB. Writes queue for sync. | Medium |
| **Prescriptions** | Similar to diagnoses; queue writes. | Medium |
| **Claim Documents** | File upload is online-only (too large for offline queue). Metadata can be queued. | Low (online-only for files) |

**Schema additions in `apps/mobile-staff/src/db/schema.ts`:**
- `vitals` table (patient_id, recorded_at, bp_systolic, bp_diastolic, heart_rate, temperature, etc.)
- `clinical_notes` table (patient_id, note_text, created_by, synced_at)
- `diagnoses` table (patient_id, icd10_code, description, diagnosed_at)
- `medications` table (patient_id, drug_name, dosage, frequency, prescribed_at)

**No new sync library needed** — extend the existing `syncQueueRepository` and conflict policy to handle these entity types. Consider adding an **optimistic lock/version column** to detect server-side edits during offline periods.

---

## Summary: What Changes

### Infrastructure / DevOps
1. **Deploy OpenFGA server** to DOKS BLR1 (Helm) and provision K8s/GitHub secrets.
2. **Deploy LiveKit server** to DOKS BLR1 (`voice` namespace) with Redis, cert-manager, and DO LoadBalancer.
3. **Deploy Gotenberg 8** (or decide on pure-Go PDF) for invoice/claim PDF generation.
4. **Provision Supabase Storage** (or verify it is ready on self-hosted Supabase) for claim documents.
5. **Update CI/CD secrets** for `OPENFGA_*` and `LIVEKIT_*` variables.

### Backend (Go + Encore)
1. **Add `github.com/openfga/go-sdk`** and implement FGA check middleware in `services/backend/rbac/` or `services/backend/auth/`.
2. **Implement `GetInvoicePDF`** using Gotenberg HTTP client or `github.com/go-pdf/fpdf/v2`.
3. **Add claim document upload endpoints** in `services/backend/billing/claim.go` (multipart → Supabase Storage proxy).
4. **Add Encore cron definitions** in `services/backend/reports/` for scheduled report generation.
5. **Add `github.com/xuri/excelize/v2`** for `.xlsx` report exports.
6. **Extend `services/backend/jobs/` worker** with handlers for `generate_report`, `send_invoice`, `process_claim_document`.

### Mobile (Expo)
1. **Add `expo-dev-client`** to `mobile-patient` for physical device WebRTC testing.
2. **Add `expo-document-picker`** to `mobile-staff` for claim document uploads.
3. **Build staff clinical workspace screens/modals**:
   - Vitals entry
   - Clinical note creation
   - Diagnosis addition
   - Prescription creation
   - Document upload
4. **Extend WatermelonDB schema + sync worker** in `mobile-staff` for clinical entity offline support.

### Web (TanStack Start)
1. **Wire billing PDF download** buttons in the admin billing route.
2. **Add report scheduler UI** in the admin/reports route (cron expression builder + recipient list).
3. **Enable real file upload** in `UploadDocumentDialog` once Supabase Storage is provisioned.

---

*Research compiled: 2026-04-14*  
*Next step: Convert this research into phase plans and task breakdowns in `.planning/phases/`.*
