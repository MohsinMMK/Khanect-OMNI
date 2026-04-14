# Research Summary: v0.2 Production & Platform Expansion

## Key Findings

### Stack Additions
- **OpenFGA**: Deploy self-hosted server on DOKS BLR1 (Helm), add `github.com/openfga/go-sdk` v0.6.x, and build a tuple-sync job/cron for drift detection.
- **Voice**: Self-host LiveKit on DOKS BLR1 (mandatory for DPDP compliance) with Redis, cert-manager, and UDP LoadBalancer; add `expo-dev-client` to mobile-patient for physical WebRTC testing.
- **Billing PDFs**: Deploy **Gotenberg 8** as an internal service (or fallback to `go-pdf/fpdf` v2) for GST-compliant invoice generation.
- **Storage**: Provision Supabase Storage (or MinIO) in BLR1 for claim documents and report exports; add `expo-document-picker` to mobile-staff.
- **Reports**: Add `github.com/xuri/excelize/v2` for `.xlsx` exports and use Encore cron + existing job worker for scheduling.
- **Mobile offline**: Extend WatermelonDB schema in `mobile-staff` for vitals, notes, diagnoses, and medications; no new sync library needed.

### Feature Table Stakes
- **OpenFGA Enforcement**: Shadow-mode rollout for 1–2 weeks, RBAC baseline, tenant isolation, audit logging of every check, graceful degradation on outage, and break-glass emergency access.
- **Billing & Reports**: GST-compliant invoice PDFs, multi-department billing consolidation, claim document upload/tracking, payment ledger, patient-facing billing summary, financial dashboards, immutable audit trail, and scheduled reports with email delivery.
- **Voice Pilot**: LiveKit Cloud/self-hosted provisioning, physical device testing (Android/iOS), P0 emergency keyword escalation, provider fallback for STT, circuit breakers, and latency monitoring (P90 < 3.5s).
- **Mobile Clinical Workspace**: Bedside vitals charting, MAR (medication administration record), patient rounding list, secure in-app image capture, offline-first sync, role-adaptive UI (nurse vs provider), and push notifications.

### Architecture Priorities
1. **Infrastructure first**: Provision object storage (Spaces/Supabase), LiveKit secrets, and OpenFGA model extensions before any feature work.
2. **Data-layer contracts**: Expand `packages/data-layer` schemas for billing, reports, and mobile clinical payloads before frontend/mobile builds.
3. **Backend API surface**: Un-stub `GetInvoicePDF` and `UploadClaimDocument`; build report scheduler/cron; expose missing Encore voice endpoints (`/api/ai/livekit/token`, `/api/ai/livekit/session/end`); add mobile tRPC routers for notes, vitals, labs, and care plans.
4. **Frontend/Mobile**: Build web billing admin UI and staff mobile clinical screens only after backend contracts are live.
5. **Authorization hardening**: Deploy OpenFGA, run tuple backfill, enable shadow mode, then promote to enforce after drift review and physical device validation.

### Watch Out For
- **Authorization**: Hard cutover to OpenFGA enforce mode will cause outages; use shadow mode and backfill all historical tuples first. Cache check decisions and add circuit breakers to avoid latency spikes.
- **Compliance**: Keep all voice, billing, and document data in India (BLR1). Do not let the AI voice agent diagnose or prescribe—force human handoff. Collect explicit DPDP consent for voice recordings and mobile sync.
- **Security**: Never embed LiveKit secrets in mobile binaries; generate short-lived tokens server-side. Encrypt WatermelonDB locally (SQLCipher). Re-validate every synced mutation server-side to prevent offline role escalation.
- **Operations**: Run reports asynchronously with concurrency limits to avoid DOSing the primary DB. Watermark PDFs with user ID/timestamp. Quarantine and scan uploaded claim documents.
- **Staging realism**: Seed staging with ≥10k synthetic patients, large PDFs, and long transcripts; run chaos tests (killed LiveKit mid-call) before production.

## Recommended Phase Sequence
1. **Infrastructure & Foundations** — Provision storage, LiveKit secrets, OpenFGA model extensions, and expanded data-layer contracts.
2. **Backend API Surface** — Un-stub billing PDFs/upload, build report scheduler, expose voice Encore APIs, and add mobile clinical tRPC surface.
3. **Web Frontend & Admin Tools** — Billing UI, voice web validation, and OpenFGA shadow-mode rollout on staging.
4. **Mobile Clinical Workspace** — Staff mobile vitals/notes/labs screens, runtime injection, and offline sync tuning.
5. **Hardening & Enforcement** — Promote OpenFGA to enforce mode, physical device testing (voice + clinical), preflight, and release.

## Go/No-Go Decisions
- **OpenFGA deployment**: Must the OpenFGA server be self-hosted on DOKS, or is a managed Indian-region instance acceptable? (Self-hosted is preferred for DPDP.)
- **PDF engine**: Commit to Gotenberg 8 (professional HTML/CSS, needs K8s sidecar) or pure-Go `fpdf` (simpler infra, harder layout maintenance)?
- **LiveKit hosting**: Confirm self-hosted on DOKS BLR1 as the primary path; reject LiveKit Cloud due to lack of India region and DPDP risk.
- **Voice scope**: Is the pilot limited to patient-facing triage/booking, or does it include staff-facing workflows? This affects mobile-staff dependencies.
- **Payment integration**: Do we need a patient payment portal (UPI/card) in v0.2, or is ledger-only billing sufficient? (Payment gateway adds vendor selection and PCI scope.)
- **Physical device access**: Confirm availability of Android 12+ and iOS 15+ test devices before scheduling the voice pilot phase.
