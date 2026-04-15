# Roadmap: v0.3 Pilot Readiness & Clinical Depth

Milestone v0.3 prepares the platform for a 2-hospital pilot in Hyderabad by delivering inpatient management, real document storage, video calling in the provider workspace, closing critical test debt, completing the OpenFGA enforcement rollout, and extending into pharmacy, diagnostics, AI operations, and multi-hospital networking.

---

## Phase 1: Inpatient Management (IPD)

**Goal:** Move beyond outpatient workflows to support bed management, admissions, and discharges.

**Requirements:** IPD-01, IPD-02, IPD-03, IPD-04

**Success Criteria:**
1. Admin can view real-time bed occupancy for all wards.
2. Provider can admit a patient to a specific bed in under 60 seconds.
3. Discharge releases the bed and generates a summary snapshot.

---

## Phase 2: Document Storage & Provider Video

**Goal:** Unstub the two highest-value "active" requirements from `PROJECT.md`.

**Requirements:** DOC-01, DOC-02, DOC-03, VOICE-04

**Success Criteria:**
1. A PDF can be uploaded to a patient record and retrieved via signed URL.
2. Provider can initiate a LiveKit video call from the patient workspace.
3. Call logs and recordings (if consented) are auditable.

---

## Phase 3: Enforcement & Test Debt

**Goal:** Close security gaps and eliminate false-negative tests before pilot.

**Requirements:** AUTH-07, TEST-01, TEST-02, TEST-03

**Success Criteria:**
1. Production returns 403 for revoked users on all protected routes.
2. Zero stale/failing tests in CI.
3. Full web test suite runs in under 90 seconds.

---

## Phase 4: Pilot Hardening

**Goal:** Production readiness for real hospital traffic.

**Requirements:** PILOT-01, PILOT-02, PILOT-03, PILOT-04, PILOT-05

**Success Criteria:**
1. Platform survives a simulated node failure with <2 min downtime.
2. ABDM callback HMAC verification passes against live sandbox.
3. 5-minute LiveKit call is stable on physical Android and iOS devices.

---

## Phase 5: Pharmacy & Inventory Management

**Goal:** Enable end-to-end medication and supply tracking across wards and pharmacies.

**Requirements:** FUL-01, FUL-02, FUL-03

**Success Criteria:**
1. Pharmacy can view real-time stock levels with expiry warnings.
2. Nurse can request medications for a ward; pharmacy sees the request in under 10 seconds.
3. System alerts when any critical medicine drops below a configurable safety stock threshold.

---

## Phase 6: Laboratory & Diagnostics Integration

**Goal:** Connect clinical workflows to diagnostic orders, results, and digital report delivery.

**Requirements:** LAB-01, LAB-02, LAB-03

**Success Criteria:**
1. Provider can order a CBC + RFT panel for a patient in 3 clicks.
2. Lab technician can enter results; abnormal values are visually flagged.
3. Patient can view their latest lab report in the mobile app within 1 hour of approval.

---

## Phase 7: AI-Powered Operations & Predictive Analytics

**Goal:** Turn accumulated data into actionable operational intelligence for hospital administrators.

**Requirements:** AI-01, AI-02, AI-03

**Success Criteria:**
1. Admin dashboard shows a 7-day bed occupancy forecast with ≥80% accuracy.
2. System surfaces at least 3 revenue leakage patterns per week per hospital.
3. Voice agent report shows average time-to-human-escalation for P0 cases.

---

## Phase 8: Multi-Hospital Network & Referrals

**Goal:** Scale the platform from a single-hospital instance to a true multi-hospital network.

**Requirements:** NET-01, NET-02, NET-03

**Success Criteria:**
1. Provider at Hospital A can refer a patient to Hospital B; the receiving hospital gets the referral with full medical summary.
2. Platform admin can view a consolidated dashboard comparing occupancy, revenue, and patient satisfaction across all 5–10 hospitals.
3. Patient can book a teleconsultation with a specialist at any network hospital from the mobile app.

---

## Phase 9: Patient Engagement & Health Records

**Goal:** Empower patients with self-service access to their health journey, appointments, and education.

**Requirements:** ENG-01, ENG-02, ENG-03

**Success Criteria:**
1. Patient mobile app shows a unified health timeline (visits, prescriptions, lab results, vitals).
2. Automated appointment reminders via SMS/push with one-tap reschedule.
3. Health education content localized for Indian languages (Telugu, Hindi, English) is surfaced post-consultation.

---

## Phase 10: Regulatory Compliance & Audit Automation

**Goal:** Make DPDP 2023 compliance demonstrable and auditable with minimal manual effort.

**Requirements:** COMP-01, COMP-02, COMP-03

**Success Criteria:**
1. Consent management dashboard shows granular patient consents with full audit trail.
2. Automated DPDP compliance report can be exported quarterly (data localization, retention, access logs).
3. Data anonymization pipeline can produce research-safe datasets on request.

---

*Roadmap created: 2026-04-15*
