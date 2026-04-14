# Research: Pitfalls for v0.2

> **Scope:** OpenFGA enforcement, Billing & Reports, Voice Pilot, Mobile Clinical Workspace  
> **Focus:** Integration pitfalls, security risks, compliance issues, and operational gotchas for a multi-tenant healthcare SaaS in India.

---

## OpenFGA Enforcement

- **Pitfall 1:** Hard cutover from `disabled` (allow-all) directly to `enforce` mode, causing widespread authorization outages.  
  **→ Prevention:** Implement a **shadow-mode** phase where FGA checks are evaluated in parallel with existing RBAC but not enforced. Log mismatches and fix model/tuple gaps for at least one full sprint before flipping the enforcement switch.

- **Pitfall 2:** Incomplete tuple backfill, so historical relationships (e.g., a provider assigned to a patient 6 months ago) fail authorization.  
  **→ Prevention:** Run a deterministic migration to pre-seed all existing tenant relations (user↔hospital, provider↔patient, staff↔department) into OpenFGA *before* enforcement. Validate tuple coverage with property-based integration tests.

- **Pitfall 3:** Synchronous FGA checks on hot paths (list views, bulk APIs) causing latency spikes and cascade failures.  
  **→ Prevention:** Cache FGA `check` decisions with a short TTL (30–60s) per user+resource tuple. Add a circuit breaker that falls back to the existing in-memory RBAC layer if the FGA server latency exceeds a threshold or becomes unreachable.

- **Pitfall 4:** Leaking "not found" vs "unauthorized" semantics when a tuple is missing.  
  **→ Prevention:** Map all FGA `allowed=false` or query errors to a generic `403 Forbidden`. Never return `404 Not Found` for a missing authorization tuple, as that reveals object existence to unauthorized callers.

---

## Billing & Reports

- **Pitfall 1:** PHI leakage in generated PDFs, report metadata, or preview thumbnails.  
  **→ Prevention:** Encrypt invoices and reports at rest with tenant-scoped keys. Watermark every PDF with the requesting user ID and generation timestamp. Strip EXIF/metadata from uploaded claim images. Store all billing artifacts exclusively in India-region (BLR1) object storage.

- **Pitfall 2:** Unvalidated claim document uploads leading to malware injection, oversized storage bills, or illegal content.  
  **→ Prevention:** Enforce strict file-type whitelisting (PDF, JPEG, PNG) via content-type sniffing, not just extension. Run async virus/malware scanning in a sandboxed worker. Cap individual file size (e.g., 10MB) and quarantine uploads until the scan passes.

- **Pitfall 3:** Missing or incomplete audit trails for financial mutations (invoice generation, claim status changes, refunds).  
  **→ Prevention:** Emit structured `data_write` audit events for every billing mutation. Include before/after snapshots, the actor, tenant, and timestamp. This is mandatory for DPDP Act 2023 accountability and potential tax/GST scrutiny.

- **Pitfall 4:** Scheduled reports DOSing the primary PostgreSQL database with long-running analytical queries.  
  **→ Prevention:** Route heavy report queries to a read replica or materialized views. Use a job queue (Encore pub/sub or a Go worker pool) with concurrency limits, retry logic, and queue-depth alerts. Generate reports asynchronously and notify users when ready.

- **Pitfall 5:** Incorrect GST calculation or invoice numbering across multi-tenant hospitals.  
  **→ Prevention:** Store GST configuration (state code, HSN/SAC, tax rates) per tenant. Use database-generated sequences or UUIDs with tenant prefixes to guarantee unique invoice numbers without collisions.

---

## Voice Pilot

- **Pitfall 1:** Voice audio, transcripts, or LLM inference traffic routing through non-Indian infrastructure, violating DPDP data-residency requirements.  
  **→ Prevention:** Provision LiveKit Cloud exclusively in the **Mumbai (`in1`)** region. Disable any third-party transcription or LLM inference that routes through non-Indian regions. Validate egress IPs in staging and monitor with network tracing.

- **Pitfall 2:** Recording and transcript retention violating DPDP consent principles or clinical record laws.  
  **→ Prevention:** Obtain **explicit opt-in consent** before joining a voice session (purpose: triage/appointment assistance). Auto-delete recordings after the mandated clinical retention period (e.g., 7 years for India). Encrypt recordings at rest. Redact Aadhaar numbers, phone numbers, and OTPs from stored transcripts.

- **Pitfall 3:** AI voice agent attempting diagnosis, prescription, or medical advice without a video consult, violating Indian telemedicine guidelines (Telemedicine Practice Guidelines, 2020).  
  **→ Prevention:** Hard-constrain the LLM system prompt to **triage, booking, and general information only**. Implement intent-classification guards that block diagnostic or prescribing requests. Force a mandatory human-provider handoff for any clinical decision-making.

- **Pitfall 4:** Emergency/critical calls not escalating to human staff due to AI loop or silence detection failure.  
  **→ Prevention:** Build a P0 detection circuit that immediately bridges the caller to a live nurse or doctor when emergency keywords (e.g., "chest pain," "can't breathe," "bleeding") or distress signals are detected. The AI must be fully bypassed within seconds.

- **Pitfall 5:** LiveKit API keys or secrets embedded in mobile app binaries or client-side web code.  
  **→ Prevention:** Generate short-lived LiveKit access tokens server-side (Encore backend) using the existing JWT middleware. Rotate keys quarterly. Never ship raw API secrets to client bundles.

---

## Mobile Clinical Workspace

- **Pitfall 1:** Offline WatermelonDB sync causing stale data, conflicting clinical records, or silent overwrites.  
  **→ Prevention:** Implement **domain-specific conflict resolution**: vitals = last-write-wins; clinical notes = append-with-timestamp; appointments = reject conflict and surface to user. Use server-side `clock_timestamp()` as the source of truth. Log every conflict resolution event for audit.

- **Pitfall 2:** PHI cached unencrypted on mobile devices, creating massive exposure if a device is lost or stolen.  
  **→ Prevention:** Enable **SQLCipher** encryption for the WatermelonDB local database. Require device-level biometric or PIN authentication before app unlock. Provide remote wipe capability via push notification or an EAS update channel that clears local storage.

- **Pitfall 3:** Audit log gaps because clinical actions are performed offline and never reliably uploaded.  
  **→ Prevention:** Maintain an immutable local audit-queue table in WatermelonDB. Batch-upload events on reconnect, preserving the original timestamps and device IDs. Retry with exponential backoff; alert the user if the audit queue grows beyond a threshold.

- **Pitfall 4:** Over-syncing entire hospital datasets, causing battery drain, slow app startup, and excessive mobile data usage.  
  **→ Prevention:** Sync only data scoped to the logged-in staff member's **active department and current shift**. Use delta sync (sync only records changed since last `synced_at`) and aggressive pagination. Cap the local DB size and evict cold records (e.g., patients not seen in 90 days).

- **Pitfall 1:** Role escalation via offline mode (e.g., a nurse modifying records they only have read access to, which gets accepted on next sync).  
  **→ Prevention:** Do not rely solely on local role checks. Re-validate permissions server-side for every synced mutation using the OpenFGA/RBAC layer at the moment of upload. Reject any offline change that violates the user's current role.

---

## Cross-Cutting Risks

- **Tenant isolation leakage during feature rollout**  
  **→ Prevention:** Add integration tests that verify cross-tenant access is **denied** for every new billing, voice, and clinical endpoint. Run these in CI before any v0.2 feature is merged. Never assume middleware inheritance covers new routes automatically.

- **DPDP consent not collected for new processing purposes** (voice recordings, billing data sharing, mobile clinical sync)  
  **→ Prevention:** Update the consent-management module to capture **purpose-specific** consent for each v0.2 feature before a user interacts with it. Log `consent_version` with every transaction; allow users to withdraw consent without breaking core access.

- **Feature flags becoming permanent security bypasses**  
  **→ Prevention:** Tag every OpenFGA shadow flag and billing stub flag with an **expiration sprint date**. Add a CI lint rule that fails the build if an expired feature flag is still present in the codebase.

- **Insufficient staging realism causing production-only failures**  
  **→ Prevention:** Seed staging with realistic synthetic patient loads (≥10,000 patients, mixed roles, large PDFs, long call transcripts). Run shadow-mode load tests and chaos tests (e.g., kill LiveKit connection mid-call) before production rollout.

- **Third-party secret sprawl and key rotation gaps** (LiveKit, new cloud storage buckets, PDF generation services)  
  **→ Prevention:** Centralize all new secrets in the existing Kubernetes secret management (`web-env`, service secrets, `supabase-jwt`). Automate quarterly key rotation. Never commit secrets to mobile app bundles, web clients, or GitHub repositories.

- **Operational blindness due to missing SLIs/SLOs for new services**  
  **→ Prevention:** Define and instrument SLIs for OpenFGA p99 latency, voice call connection success rate, billing PDF generation duration, and mobile sync failure rate before launch. Set PagerDuty/Opsgenie alerts on SLO burn rates.
