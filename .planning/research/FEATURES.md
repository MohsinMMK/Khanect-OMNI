# Research: Feature Expectations for v0.2

> **Context:** Khanect OMNI is a multi-tenant hospital management platform for 5–10 hospitals in Hyderabad, India. The v0.2 milestone focuses on production hardening (OpenFGA), unstubbing billing workflows, deploying the LiveKit voice pilot, and bringing the provider clinical workspace to the staff mobile app.
>
> **Sources:** OpenFGA adoption best practices, healthcare IAM literature, hospital billing SaaS feature analyses, LiveKit voice-agent production guides, and mobile EHR/clinical workspace research.

---

## OpenFGA Enforcement

**Existing state:** The authorization model is defined and the client is wired, but `authorizeAccess()` falls back to allow-all when `OPENFGA_*` env vars are missing. This is the highest-severity security concern in the codebase.

### Table stakes
- **Shadow-mode rollout** — Run OpenFGA checks in parallel with the existing allow-all fallback for 1–2 weeks; log every discrepancy, fix model/tuples, and only then flip to enforce. This is the industry-standard pattern for Zanzibar-family systems.
- **RBAC baseline** — Replicate the current coarse-grained roles (provider, nurse, admin, patient, staff) as the first authorization model so existing UI assumptions remain valid.
- **Tenant isolation enforcement** — Every check must include the hospital/tenant boundary; no cross-tenant tuple leakage.
- **Audit logging** — Log every `check` decision (allow/deny) with user ID, resource, action, model ID, and latency for DPDP 2023 and HIPAA compliance.
- **Performance baselines** — Target P99 OpenFGA latency < 20 ms (direct relations) and monitor cache-hit ratios; co-locate the Postgres store with the OpenFGA pods in BLR1.
- **Graceful degradation** — If the OpenFGA service is unreachable, fail-open to the existing RBAC middleware (or a cached decision) rather than hard-denying clinical access.
- **Break-glass access** — Emergency "break-glass" paths for providers with mandatory justification and an immediate audit alert.

### Differentiators
- **ReBAC (Relationship-Based Access Control)** — Shift from static roles to care-team relationships: "Dr. Sharma is the *attending physician* for Patient Ravi," so access is granted per patient, not per broad role.
- **Dynamic consent gates** — Let patients grant or revoke access to specific providers; enforce via real-time tuples rather than application-level filtering.
- **Attribute overlays** — Add time-of-day, IP-range, or device-trust constraints (e.g., nurses can chart vitals only from hospital Wi-Fi during their shift).
- **Immutable model versioning** — Pin production code to a specific model ID and roll out new models progressively (shadow → 10% → 100%) without downtime.

### Anti-features
- **Big-bang cutover** — Switching enforcement on without shadow mode will cause false denials that block patient care and erode trust.
- **Hard-deny on OpenFGA outage** — If the authorization engine goes down, clinicians must still be able to access records; a total lockout is unacceptable in a hospital setting.
- **Role explosion** — Creating dozens of micro-roles (`nurse-ward-3-day-shift`, `junior-resident-cardiology`) instead of using relationships/attributes leads to unmaintainable models.
- **Storing PHI in tuples** — Keep patient names, diagnoses, or other identifiers out of OpenFGA relationship tuples; use opaque IDs only.
- **Verbose denial messages** — Exposing detailed policy logic to end users leaks security information and confuses clinicians.

**Complexity & dependencies:** High complexity; depends on deploying the OpenFGA server to DOKS, publishing the model, writing tenant-membership tuples, setting env vars, and updating the web/mobile auth middleware. This is a prerequisite for safely exposing billing and mobile clinical features to production users.

---

## Billing & Reports

**Existing state:** `GetInvoicePDF`, `UploadClaimDocument`, and scheduled reports are stubbed with "not yet implemented" errors. Supabase Storage is not yet provisioned for file uploads.

### Table stakes
- **Invoice PDF generation** — Generate GST-compliant invoices (INR, `en-IN` formatting) with itemized line items, hospital letterhead, and digital signature metadata.
- **Multi-department billing consolidation** — Roll up charges from consultations, labs, pharmacy, and radiology into a single patient invoice.
- **Claim document upload & tracking** — Allow staff to upload insurance pre-auth letters, discharge summaries, and bills; track claim status (submitted → pending → approved/denied).
- **Payment ledger** — Record advance deposits, partial payments, and full settlements with automatic balance calculation.
- **Patient-facing billing summary** — Mobile and web views showing current balance, total invoiced, total paid, and invoice history with status badges.
- **Financial dashboards** — Real-time admin view of revenue, outstanding payments, and collection trends.
- **Immutable audit trail** — Every invoice creation, payment posting, and status change must be timestamped and user-attributed for DPDP and tax audit purposes.

### Differentiators
- **Automated claim scrubbing** — Pre-validate claim data against insurer rules before submission to reduce denials.
- **Scheduled reports** — Automated daily/weekly/monthly generation of revenue reports, AR aging, and GST summaries with email delivery to finance teams.
- **Revenue-cycle analytics** — Payer-mix analysis, denial-rate tracking, and procedure-level profitability views.
- **Patient payment portal** — UPI/card payment links embedded in the patient mobile app with automatic receipt generation.
- **Package & discount administration** — Configurable service bundles (e.g., "maternity package") with transparent pricing and marketing-campaign tracking.

### Anti-features
- **Manual double-entry** — Requiring staff to re-enter billing data that already exists in the EHR/appointments module creates errors and delays.
- **Editable historical invoices** — Allowing staff to silently modify past invoices destroys audit integrity; use credit notes or refunds instead.
- **Storing raw card details** — Violates PCI-DSS; always tokenize payments via a regulated gateway (Razorpay, Stripe India, etc.).
- **Payment-gating critical care** — Blocking emergency treatment or discharge until full payment is unethical and may violate Indian clinical-establishment regulations.
- **SQL-level custom report builders** — Exposing raw query tools to non-technical finance staff invites data leakage and accidental schema locks.

**Complexity & dependencies:** Medium-high complexity; depends on provisioning Supabase Storage (or S3/MinIO) for document uploads, choosing a PDF-generation strategy (Gotenberg, Puppeteer, or Go-native), and integrating with an Indian payment gateway if patient payments are desired. Billing must respect the OpenFGA authorization model once enforced.

---

## Voice Pilot

**Existing state:** The Genkit + LiveKit voice pipeline, agent orchestrator, and circuit breakers are implemented in Go, but LiveKit Cloud is not provisioned and the service returns "not yet available" to users. CGO-dependent Opus audio encoding requires `CGO_ENABLED=1` in production builds.

### Table stakes
- **LiveKit Cloud provisioning** — Create project, configure TLS, and store `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` in GitHub Secrets + K8s.
- **Physical device testing** — Test on real iOS and Android devices (not just simulators or Expo Go, which does not support WebRTC) via TestFlight and internal distribution.
- **Latency monitoring** — Target P90 end-to-end latency < 3.5 s and P99 < 5 s; measure STT, LLM TTFT, and TTS TTFA per turn.
- **P0 emergency detection** — Hard-coded escalation triggers ("chest pain," "can\'t breathe," "suicide") that immediately hand off to a human operator or emergency line.
- **Provider fallback** — If Sarvam AI (Indian-language STT/TTS) is unavailable, automatically fall back to Google Speech-to-Text.
- **Basic regression testing** — Text-mode agent tests on every PR; WebRTC audio-pipeline tests before any production deploy.
- **Circuit breakers** — Fail-fast logic when LLM or STT providers time out, returning a polite "please try again" rather than dead air.

### Differentiators
- **Indian multilingual support** — Telugu, Hindi, and English via Sarvam AI, with automatic language detection and code-mixed utterance handling.
- **Real-time transcript audit log** — Full conversation transcripts stored securely for compliance review and clinician handoff.
- **Load testing** — Validate concurrent participant limits and egress bandwidth with synthetic callers before go-live.
- **LLM-as-judge evaluation** — Automated scoring of task-completion rate, hallucination rate, and user-satisfaction proxies in CI/CD.
- **A/B prompt testing** — Route a percentage of traffic to alternate agent system prompts and measure completion/latency deltas.

### Anti-features
- **Voice-only PHI collection** — Forcing patients to speak sensitive identifiers (Aadhaar, diagnosis details) over an unencrypted or unverified channel creates privacy risk; collect high-risk data via secure form instead.
- **No human escalation path** — A purely automated voice agent must never be the sole gatekeeper for medical advice or emergency routing.
- **Production deploy without device testing** — Browser-based playground testing is insufficient; real networks, microphones, and speakers behave differently.
- **Dead-air tolerance > 5 s** — Users hang up; any latency above this threshold is a critical defect.
- **Disabling text-chat fallback** — Not all users can or want to speak; voice should always have a text-input alternative.

**Complexity & dependencies:** High complexity; blocked on LiveKit Cloud account setup, Apple/Google developer accounts for physical-device distribution, and ensuring production Docker builds compile with `CGO_ENABLED=1`. The voice pilot also depends on the OpenFGA enforcement model being in at least shadow mode so that agent-initiated actions respect tenant boundaries.

---

## Mobile Clinical Workspace

**Existing state:** The web app has a fully functional provider clinical workspace (`/provider/patients/:id`) with vitals, notes, diagnoses, medications, documents, and appointments. The staff mobile app currently has limited clinical functionality.

### Table stakes
- **Bedside charting** — Capture vitals (BP, temperature, SpO₂, weight, etc.) and free-text/structured notes at the point of care.
- **Medication administration record (MAR)** — View prescribed medications, log administered/skipped doses, and record reasons for omissions.
- **Patient rounding list** — A prioritized, searchable list of assigned patients with quick-glance status (allergies, last vitals, pending tasks).
- **Secure image capture** — Clinical photos (wounds, skin findings, documents) captured in-app and uploaded directly to Supabase Storage without persisting in the device gallery.
- **Offline-first sync** — Allow data entry when ward Wi-Fi is spotty; queue changes locally and sync when connectivity returns (WatermelonDB pattern already partially in place).
- **Role-adaptive UI** — Nurse workflows (task lists, vitals, MAR) vs. provider workflows (diagnoses, prescriptions, orders) presented as first-class experiences, not a shrunken desktop view.
- **Push notifications** — Critical lab results, new tasks, and patient alerts delivered via Expo Push.

### Differentiators
- **Voice dictation for notes** — One-tap speech-to-text for clinical notes, reducing typing burden during rounds.
- **Barcode scanning** — Use camera-based barcode scanning for patient wristband verification and medication reconciliation.
- **Quick-action templates** — One-tap entry for common vitals sets (e.g., "standard ward vitals": BP, HR, temp, SpO₂) and common nursing tasks.
- **Shift handoff toolkit** — Structured "sign-out" summary auto-generated from the shift\'s notes, vitals, and tasks for the incoming nurse.
- **Bluetooth device integration** — Direct read from ward BP cuffs, glucometers, or pulse oximeters to eliminate transcription errors.

### Anti-features
- **Desktop parity on small screens** — Porting complex 10-field forms and dense data tables directly to mobile creates unusable interfaces; redesign for thumb-friendly, single-column flows.
- **No offline support** — Assuming constant hospital connectivity is unrealistic; wards and basements frequently drop signal.
- **Saving photos to device gallery** — Clinical images must never mix with personal photos; they should be encrypted in-app and uploaded immediately.
- **Overly aggressive auto-logout** — Timers shorter than 5–10 minutes of inactivity force nurses to re-authenticate repeatedly while performing procedures.
- **Unrestricted copy-paste** — Allowing nurses to paste content from personal messaging apps into clinical notes risks PHI leakage and malware injection.

**Complexity & dependencies:** Medium complexity; leverages the existing tRPC/data-layer contracts and web clinical-workspace backend. The main dependencies are completing the data-layer runtime implementations for any remaining billing/compliance stubs and ensuring OpenFGA enforcement works for mobile tRPC routes. Offline sync may require tuning WatermelonDB sync performance for larger patient lists.

---

## Summary Matrix

| Feature | Priority | Complexity | Key Dependency |
|---------|----------|------------|----------------|
| OpenFGA Enforcement | P0 | High | OpenFGA server deployed on DOKS |
| Billing & Reports | P1 | Medium-High | Supabase Storage + PDF engine |
| Voice Pilot | P1 | High | LiveKit Cloud + physical device access |
| Mobile Clinical Workspace | P1 | Medium | Data-layer runtime completion + OpenFGA mobile integration |
