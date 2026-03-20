# Feature Research

**Domain:** Multi-tenant hospital management platform — production authorization, voice production deployment, ABDM health data exchange, nurse clinical tools
**Researched:** 2026-03-20
**Confidence:** HIGH (infrastructure and authorization) / MEDIUM (ABDM HIP/HIU flows) / MEDIUM (nurse workflows)

---

## Context: What Already Exists

This is a subsequent milestone (v2.17) on top of a shipped v2.16 codebase. The following are already implemented and must NOT be re-built:

- OpenFGA model (`config/openfga/authorization-model.fga`), shadow mode adapter, parity validation, enforce readiness checklist
- LiveKit SFU voice gateway (backend Go + mobile React Native), Sarvam STT/TTS, Genkit multi-step pipeline
- Clinical Agent (Patient READ, Nurse/Provider/Admin FULL with consent-aware access)
- Billing Agent, Compliance Agent, automated alerts, scheduled audits
- ABDM types, client, repository, service, FHIR mapper (appointments→encounters, patient→FHIR Patient, consent artifacts)
- Existing patient record: allergies, medical history JSON, blood group, ABHA number field on patient record
- Nurse is already in `PROVIDER_ROLES` — nurses already access the provider persona and Clinical Agent FULL access

---

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| OpenFGA server deployed on DOKS | Authorization is already coded; without a server `authorizeAccess()` silently allows everything — hospitals expect real access control | HIGH | Deploy to `openfga` namespace on DOKS BLR1; Helm chart or `openfga/openfga` Docker image. Needs store creation and model publish via CLI. |
| Relationship tuple seeding | OpenFGA server with empty tuples still allows nothing correctly; seed scripts must create user→tenant→role tuples from Supabase data | HIGH | Write Go or shell seed script; must be idempotent; must run after every new user/role assignment. Source of truth is Supabase `users` + `tenant_memberships` tables. |
| Shadow-mode observability before enforce cutover | Must see actual deny events to know whether enforce is safe — "zero surprises" prerequisite | MEDIUM | Existing `openfga.shadow_deny` / `openfga.denied` / `openfga.fallback` events are emitted; need Grafana dashboard or log drain query to surface them. |
| Staging enforce → production enforce | Enforce in staging first, validate no false-deny, then flip production | MEDIUM | Per existing checklist at `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`; config-only change (`OPENFGA_ENFORCEMENT_MODE=enforce`), no code deploy needed once server is up. |
| Rollback plan for enforce cutover | Hospitals cannot have a lockout event; rollback must be instant | LOW | Already documented — revert env var, redeploy, done. Implementation cost is in the runbook, not code. |
| LiveKit Cloud API keys in production | Staging uses in-cluster or test keys; production voice calls require LiveKit Cloud credentials | LOW | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` in GitHub Secrets + K8s secrets. Code already reads these env vars. |
| Physical device voice testing | Expo Go does not support native WebRTC; the LiveKit mobile UI requires a development build | MEDIUM | Build with EAS or `expo run:android`/`expo run:ios`. Tests that voice token flow, room join, audio track publish, and STT transcript round-trip work on real hardware. |
| ABHA ID linking to patient records | ABDM mandate — hospitals cannot exchange health data without ABHA linkage; the `patients` table already has an `abha_number` field | HIGH | Backend `LinkABHARequest`/`LinkABHAResponse` types exist in `services/backend/abdm/types.go`; need UI flow (search ABHA → OTP verify → link), tRPC endpoint, and write to `abha_records` table. |
| Consent artifact management | HIU cannot request or receive FHIR data without a consent artifact; ABDM gateway rejects unconsented requests | HIGH | Types exist (`ConsentArtifact`, `ConsentRequest`). Need tRPC endpoints to create a consent request, poll status (gateway callbacks are async), list active consents per patient, and revoke. |
| ABDM gateway callback handling | ABDM pushes consent grants/denials and data notifications asynchronously — without a callback handler, consent status never updates | HIGH | Encore service endpoint for `POST /v0.5/hip/consent-notification` and `POST /v0.5/hiu/health-information/notify`. Signature verification with `ABDM_CALLBACK_KEY` already in K8s secrets. Idempotency via `callback_log` table already typed. |
| FHIR bundle delivery to ABDM HIU | When acting as HIP: on data request, package patient records as FHIR R4 bundle, encrypt with HIU's key material, push to `dataPushUrl` | HIGH | `fhir-mapper.ts` already produces Patient, Encounter, Condition, Observation, DocumentReference resources. Need: DH key-based encryption (ECDH + AES-GCM per ABDM spec), push client, error response. |
| Vitals entry for nurses | Nurses need a structured form to record BP, pulse, temperature, SpO2, weight, height — the most frequent bedside activity | MEDIUM | No vitals table exists yet. Needs: DB migration, tRPC mutation, nurse-persona UI form. Vitals feed into Clinical Agent's patient summary. |
| Medication administration record (MAR) | Nurses are legally required to document every medication dose administered (not just prescribed) | HIGH | No MAR table exists. Needs: DB migration with medication_name, dose, route, time_administered, administered_by, patient_id, encounter_id. Requires diff from prescriptions (which live in appointments or notes today). |
| Shift handoff summary | At shift change, incoming nurse needs a structured summary of assigned patients, pending tasks, critical alerts | MEDIUM | Can be generated from existing appointment + vitals + MAR data by the Clinical Agent (already has FULL access). UI component in nurse/provider persona. May not need new data storage if rendered on-demand. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| OpenFGA-backed audit trail | Every access decision (allow or deny) is logged with correlation IDs, surfacing accountability that basic RBAC cannot provide | MEDIUM | Correlation utilities already exist (`apps/web/src/lib/errors/correlation.ts`). Emit structured log per decision with user, resource, decision, mode, reason. |
| ABDM-integrated Clinical Agent | The AI agent can surface ABHA-linked health records from other hospitals — unique to Indian HMSes with ABDM | HIGH | Requires ABHA linking + consent to be working first. Agent adapter calls `discoverHealthRecords` + `fetchHealthRecords` from `lib/abdm/adapter.ts`. |
| Nurse-specific Clinical Agent prompting | Clinical Agent already supports nurses; tailoring prompts to nursing workflows (vitals interpretation, MAR reminders, shift prep) differentiates from generic AI copilots | MEDIUM | Prompt engineering change in Go agent pipeline, no schema changes. Nurse role already detectable from JWT. |
| Consent status in voice agent | Voice agent can tell a patient "your consent to share records with Hospital X expires in 3 days" — proactive, not reactive | MEDIUM | Clinical Agent has compliance tool access; extending to surface consent expiry via voice is a prompt + tool update. |
| Vitals trend visualization for nurses | Show BP/SpO2/temperature trends across recent readings on one screen — saves nurses from scrolling through individual entries | MEDIUM | Requires vitals table (table-stakes dependency); trend UI component with simple chart (recharts already used in dashboard). |
| Nursing assessment templates | Pre-structured assessment forms per specialty (surgical, ICU, general ward) that reduce free-text and improve data quality | HIGH | Specialties are tenant-specific; templates would need tenant-configurable schema. High value, high complexity — likely v2.18 material. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| OpenFGA enforce without shadow-mode validation | "Let's just turn it on" — faster perceived progress | Shadow mode exists precisely because false-deny events in production cause immediate lockout; the authorization model may have gaps that only traffic reveals | Run shadow mode with observability for at least one full working day on staging before flipping enforce |
| Sync ABHA data on every patient page load | "Always show fresh ABHA status" | ABDM gateway rate-limits and has ~200-500ms latency per call; fetching on page load creates N×latency per patient list render | Cache ABHA status with a 5-minute TTL in Redis; refresh in background; show stale indicator |
| Full FHIR server implementation | "Proper FHIR compliance needs a full server" | ABDM only requires FHIR R4 bundles at specific HIP/HIU endpoints, not a general-purpose FHIR server; a full server is months of work | Use `fhir-mapper.ts` to produce bundles only for the specific resource types ABDM mandates (Prescription, OPConsultation, DischargeSummary) |
| Real-time vitals streaming | "ICU monitors push data every second" | This is a scheduling/ward system, not a bedside monitor integration; real-time streaming requires IoT device connectivity, HL7 2.x parsing, dedicated streaming infra | Manual vitals entry on nursing rounds (every 4-8 hours for ward; ICU integration is a separate project) |
| Nurse-specific role in OpenFGA model | "Nurses and doctors should have different permissions" | The OpenFGA model groups nurses in `provider` family; splitting now requires model version, tuple migration, and re-validation across all surfaces — high disruption mid-rollout | Use application-level role check (`role === 'nursing'`) for nurse-specific UI features while sharing the `provider` OpenFGA relation; revisit model separation in v2.18 |
| MAR integrated with pharmacy dispensing | "Nurses should confirm dispense before documenting administration" | Pharmacy/inventory integration is a separate service with its own fulfillment workflow; coupling MAR to pharmacy requires cross-service transactions | MAR is nurse-documented independently; pharmacy dispense is tracked separately in the inventory service; reconciliation report is a future feature |
| Global ABHA consent (one consent for all hospitals) | "Patients shouldn't have to consent separately per hospital" | ABDM design is intentional: consent is per HIU-HIP pair; "global consent" does not exist in the ABDM gateway API | Explain to users at consent UI that consent is per hospital and per data type; UI can show all active consents in one view |

---

## Feature Dependencies

```
OpenFGA Server Deployed
    └──requires──> Relationship Tuple Seeding
                       └──requires──> Shadow-Mode Observability
                                          └──requires──> Staging Enforce Cutover
                                                             └──requires──> Production Enforce Cutover

ABHA ID Linking (patient records)
    └──requires──> Consent Artifact Management
                       └──requires──> ABDM Gateway Callback Handling
                                          └──requires──> FHIR Bundle Delivery (HIP role)

Vitals Entry
    └──enables──> Vitals Trend Visualization
    └──enables──> Shift Handoff Summary (richer data)
    └──enables──> Clinical Agent vitals context

Medication Administration Record
    └──enables──> Shift Handoff Summary (pending meds)
    └──enables──> Clinical Agent MAR context

ABDM-integrated Clinical Agent ──requires──> ABHA ID Linking + Consent Artifact (both working)

LiveKit Cloud Keys ──enables──> Physical Device Voice Testing
```

### Dependency Notes

- **OpenFGA Server requires Tuple Seeding:** An empty OpenFGA store with a published model will deny every check because no tuples exist. Server deployment and tuple seeding must ship together as one atomic phase.
- **Consent Artifact requires ABHA Linking:** ABDM gateway consent requests identify the patient by ABHA address. If no ABHA is linked to a patient record, there is no valid `patient_id` (ABHA address) to put in the consent request.
- **ABDM Gateway Callback Handling requires deployment before consent requests are sent:** If consent requests are sent but the callback endpoint is not live, grants and denials never arrive, leaving consents permanently in `REQUESTED` state.
- **Vitals and MAR are independent of each other** but both feed the shift handoff summary and Clinical Agent context. Build vitals first (simpler schema) then MAR.
- **LiveKit Cloud Keys are a prerequisite for physical device testing** — cannot test voice on device without production-grade LiveKit credentials that allow room creation and agent dispatch.
- **Nurse-specific Clinical Agent prompting enhances existing agent** — no schema changes, prompt-only update that can ship in any phase after nurse tools exist to reference.

---

## MVP Definition

### Launch With (v2.17)

Minimum set that makes the milestone meaningful — each item is directly requested in the milestone brief.

- [ ] OpenFGA server deployed on DOKS + model published + tuples seeded — authorization becomes real, not shadow
- [ ] Shadow→staging enforce cutover + shadow→production enforce cutover — actual security gate for hospital data
- [ ] LiveKit Cloud credentials in production K8s secrets + physical device voice test passes — voice feature is usable by patients on actual phones
- [ ] ABHA ID linking UI + tRPC endpoint + OTP verification flow — foundation for all ABDM data exchange
- [ ] Consent artifact management (create, poll, list, revoke) — required for ABDM HIU role
- [ ] ABDM gateway callback handler (consent notifications + data notifications) — without this consents never advance from REQUESTED
- [ ] Vitals entry form and DB migration — core nursing workflow, most frequent nurse action
- [ ] MAR (medication administration record) DB migration + form — compliance-critical nursing documentation

### Add After Validation (v2.17.x)

Features that require the MVP to be stable first.

- [ ] FHIR bundle delivery as HIP (encrypt + push to ABDM dataPushUrl) — depends on consent flow being exercised in real use
- [ ] Shift handoff summary UI — depends on vitals + MAR data existing; can use Clinical Agent to generate narrative
- [ ] ABDM-integrated Clinical Agent (agent calls discoverHealthRecords + fetchHealthRecords via consent) — depends on ABHA linking + consent working end-to-end
- [ ] OpenFGA audit trail dashboard — depends on enforce being live and producing decision events
- [ ] Vitals trend chart — depends on enough vitals data existing to make a trend meaningful

### Future Consideration (v2.18+)

- [ ] Nurse-specific OpenFGA model split — high disruption, revisit once enforce is stable
- [ ] Nursing assessment templates (per-specialty, tenant-configurable) — high design effort, not ABDM-critical
- [ ] Pharmacy-MAR reconciliation report — requires cross-service transaction design
- [ ] ABHA creation flow (new ABHA from Aadhaar) — linking existing ABHA is sufficient for v2.17; creation adds Aadhaar handling complexity
- [ ] IoT/bedside monitor integration for real-time vitals — separate project scope

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| OpenFGA server + tuple seeding | HIGH — actual security | HIGH | P1 |
| Shadow→enforce cutover (staging + production) | HIGH — compliance gate | LOW (config change once server is up) | P1 |
| LiveKit Cloud credentials + device test | HIGH — voice is unusable without this | LOW (secrets + EAS build) | P1 |
| ABHA ID linking (UI + OTP flow) | HIGH — ABDM foundation | MEDIUM | P1 |
| Consent artifact management | HIGH — ABDM mandate | MEDIUM | P1 |
| ABDM gateway callback handler | HIGH — consents never advance otherwise | MEDIUM | P1 |
| Vitals entry (DB + form) | HIGH — primary nurse workflow | MEDIUM | P1 |
| MAR (DB + form) | HIGH — clinical/legal requirement | MEDIUM | P1 |
| Shift handoff summary | MEDIUM — workflow improvement | LOW (agent-generated, no new storage) | P2 |
| FHIR bundle push to ABDM (HIP role) | MEDIUM — completes HIP/HIU loop | HIGH (ECDH encryption) | P2 |
| ABDM-integrated Clinical Agent | MEDIUM — differentiator | MEDIUM | P2 |
| Vitals trend visualization | MEDIUM — nurse UX | LOW | P2 |
| OpenFGA audit trail dashboard | MEDIUM — admin visibility | LOW | P2 |
| Nursing assessment templates | LOW — v2.18 candidate | HIGH | P3 |
| ABHA creation from Aadhaar | LOW — most patients already have ABHA | HIGH | P3 |
| Pharmacy-MAR reconciliation | LOW — future | HIGH | P3 |

**Priority key:**
- P1: Must have for v2.17 milestone
- P2: Should have, add when P1 is stable
- P3: Future milestone

---

## Competitor Feature Analysis

| Feature | NovaCare / similar Indian HMS | Practo Enterprise | Our Approach |
|---------|-------------------------------|-------------------|--------------|
| OpenFGA-grade authorization | RBAC only, no fine-grained policy | Role-based, no relationship-based | Full ReBAC via OpenFGA — unique differentiator for multi-tenant |
| ABDM integration | Basic ABHA verification only | HIP + HIU but manual consent UI | Full HIP/HIU with consent artifact management + agent-accessible records |
| Voice AI for patients | None or IVRS-based | None | LiveKit WebRTC + Sarvam STT/TTS (Indian language) |
| Nurse workflow tools | Basic MAR, no AI assist | Vitals entry, no trend context | Vitals + MAR + AI-powered shift handoff via Clinical Agent |
| Multi-hospital tenancy | Separate deployments per hospital | SaaS with shared tenancy | True multi-tenant with RLS + per-tenant compliance |

---

## Sources

- ABDM HIP/HIU API specification (existing implementation in `services/backend/abdm/types.go`, `client.go`, `service.go`)
- OpenFGA enforce readiness checklist at `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- Existing role model at `apps/web/src/lib/auth/role-capabilities.ts` — nurses are in `PROVIDER_ROLES`
- FHIR R4 mapper at `apps/web/src/lib/abdm/fhir-mapper.ts`
- LiveKit mobile implementation at `apps/mobile-patient/` (useVoiceRoom.ts, VoiceButton.tsx)
- CLAUDE.md — current infrastructure state, OpenFGA shadow fallback confirmed
- `.planning/PROJECT.md` — v2.17 milestone requirements

---

*Feature research for: Khanect Omni Health — v2.17 Production Auth, Voice & ABDM*
*Researched: 2026-03-20*
