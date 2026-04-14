# Roadmap: v0.2 Production & Platform Expansion

Milestone v0.2 continues from v0.1 Foundation (Phases 1–2) and delivers production hardening, voice infrastructure, billing un-stubbing, and mobile clinical feature parity across five phases.

---

## Phase 3: Infrastructure & Foundations

**Goal:** Provision all platform infrastructure and mobile foundational dependencies required by downstream feature work.

**Requirements:** AUTH-01, BILL-02, VOICE-01, MOB-04, MOB-06

**Success Criteria:**
1. Staging environment has OpenFGA server pods running on DOKS BLR1 and responding to health checks.
2. LiveKit server is reachable from mobile devices on the hospital network with <100 ms latency.
3. A test claim document can be uploaded to object storage in BLR1 and returns a signed URL.
4. WatermelonDB schema migrations run successfully on staff mobile app cold start.
5. `expo-document-picker` opens the native file selector on both Android and iOS builds.

---

## Phase 4: Backend API Surface

**Goal:** Un-stub backend services and expose complete API contracts for billing, voice, mobile sync, and authorization backfill.

**Requirements:** AUTH-02, BILL-01, BILL-05, BILL-06, VOICE-02, VOICE-05, VOICE-06, MOB-05

**Success Criteria:**
1. API returns a generated GST-compliant invoice PDF for a test billing record.
2. Encore endpoints `/api/ai/livekit/token` and `/api/ai/livekit/session/end` return 200 with valid payloads.
3. Scheduled report cron produces and emails an `.xlsx` export on a daily trigger.
4. Tuple backfill job completes for all existing tenants with zero authorization drift detected.
5. Server rejects a synced mobile mutation when the user's role has been revoked since last sync.

---

## Phase 5: Web Frontend & Admin Tools

**Goal:** Deliver billing and admin web experiences, and validate OpenFGA authorization in shadow mode on staging.

**Requirements:** AUTH-03, BILL-03, BILL-04

**Success Criteria:**
1. Provider can view a patient's billing summary with line items and GST breakdown in the web dashboard.
2. Admin can view an immutable payment ledger with audit trail for any transaction.
3. Staging OpenFGA shadow mode logs every authorization check without blocking requests.

---

## Phase 6: Mobile Clinical Workspace

**Goal:** Extend staff mobile app with core clinical workflows: vitals, notes, and medication administration.

**Requirements:** MOB-01, MOB-02, MOB-03

**Success Criteria:**
1. Nurse can record and save bedside vitals (BP, temperature, SpO2) in the staff mobile app.
2. Provider can create and edit a SOAP clinical note within the 24 h window from the mobile app.
3. Staff can view a patient's active diagnoses and mark medications as administered in the MAR view.

---

## Phase 7: Hardening & Enforcement

**Goal:** Promote OpenFGA to enforce mode, add emergency safeguards, validate voice escalation, and complete physical device certification.

**Requirements:** AUTH-04, AUTH-05, AUTH-06, VOICE-03, VOICE-04

**Success Criteria:**
1. A revoked user receives a 403 on every API request in production (OpenFGA enforce mode active).
2. Break-glass emergency access can be activated by an on-call admin within 60 seconds during an outage.
3. Voice agent detects a spoken P0 emergency keyword and immediately escalates to a human provider.
4. Physical device testing on Android and iOS confirms stable audio for a 5-minute LiveKit call.

---

*Roadmap created: 2026-04-14*
