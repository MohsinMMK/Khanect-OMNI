# Requirements Archive: --dry-run --dry-run

**Archived:** 2026-04-15
**Status:** SHIPPED

For current requirements, see `.planning/REQUIREMENTS.md`.

---

# Milestone v0.2 Requirements

## Production & Platform Expansion

---

## Requirements

### Security & Authorization (AUTH)

- [x] **AUTH-01**: Deploy OpenFGA server on DOKS BLR1 with the existing authorization model
- [x] **AUTH-02**: Implement tuple backfill job for all existing tenants, users, and roles
- [x] **AUTH-03**: Enable OpenFGA shadow mode on staging for 1–2 weeks with observability and logging
- [ ] **AUTH-04**: Promote OpenFGA from shadow to enforce mode in production
- [ ] **AUTH-05**: Add break-glass emergency access mechanism for critical outages
- [ ] **AUTH-06**: Cache authorization decisions and add circuit breakers to prevent latency spikes

### Billing & Reports (BILL)

- [x] **BILL-01**: Implement GST-compliant invoice PDF generation (Gotenberg 8 or fpdf fallback)
- [x] **BILL-02**: Unstub claim document upload with quarantine scanning and tracking
- [x] **BILL-03**: Build patient billing summary UI in web dashboard
- [x] **BILL-04**: Implement payment ledger with immutable audit trail
- [x] **BILL-05**: Build scheduled reports with Encore cron and email delivery
- [x] **BILL-06**: Add `.xlsx` export capability for financial/operational reports

### Voice Pilot (VOICE)

- [x] **VOICE-01**: Provision LiveKit on DOKS BLR1 for DPDP-compliant voice infrastructure
- [x] **VOICE-02**: Expose missing Encore endpoints: `/api/ai/livekit/token` and `/api/ai/livekit/session/end`
- [ ] **VOICE-03**: Implement P0 emergency keyword detection with automatic human handoff
- [ ] **VOICE-04**: Conduct physical device testing on Android/iOS via `expo-dev-client`
- [x] **VOICE-05**: Add latency monitoring and circuit breakers for STT/LLM/TTS pipeline
- [x] **VOICE-06**: Collect explicit DPDP consent before voice recording begins

### Mobile Clinical Workspace (MOB)

- [x] **MOB-01**: Build bedside vitals charting in staff mobile app
- [x] **MOB-02**: Add clinical notes (SOAP) creation and editing with 24h server-side edit window
- [x] **MOB-03**: Implement diagnoses and medication administration record (MAR) views
- [x] **MOB-04**: Extend WatermelonDB schema and sync for offline clinical data
- [x] **MOB-05**: Add server-side permission re-validation for every synced mutation
- [x] **MOB-06**: Add `expo-document-picker` for secure in-app document/photo capture

---

## Future Requirements

- Payment portal integration (UPI/card) — deferred until payment gateway selection is complete
- AI voice diagnosis/prescription workflows — deferred indefinitely; require human handoff only
- Desktop parity on mobile — explicitly out of scope for mobile UX
- Custom scrollbar virtualization (`scroll-area` component) — low priority UI polish
- Sonner toast component — blocked on `next-themes` dependency conflict

---

## Out of Scope

| Item | Reason |
|------|--------|
| LiveKit Cloud as primary host | No India region; violates DPDP data residency |
| Big-bang OpenFGA cutover | Too risky; shadow mode required first |
| Editable historical invoices | Immutable audit trail required for compliance |
| Voice-only PHI collection | Must support text fallback for accessibility |
| Mobile desktop parity | Mobile UX should be role-adaptive, not 1:1 desktop |

---

## Traceability

| REQ-ID | Phase | Plan |
|--------|-------|------|
| AUTH-01 | 3 | Deploy OpenFGA server on DOKS BLR1 with the existing authorization model |
| AUTH-02 | 4 | Implement tuple backfill job for all existing tenants, users, and roles |
| AUTH-03 | 5 | Enable OpenFGA shadow mode on staging for 1–2 weeks with observability and logging |
| AUTH-04 | 7 | Promote OpenFGA from shadow to enforce mode in production |
| AUTH-05 | 7 | Add break-glass emergency access mechanism for critical outages |
| AUTH-06 | 7 | Cache authorization decisions and add circuit breakers to prevent latency spikes |
| BILL-01 | 4 | Implement GST-compliant invoice PDF generation (Gotenberg 8 or fpdf fallback) |
| BILL-02 | 3 | Unstub claim document upload with quarantine scanning and tracking |
| BILL-03 | 5 | Build patient billing summary UI in web dashboard |
| BILL-04 | 5 | Implement payment ledger with immutable audit trail |
| BILL-05 | 4 | Build scheduled reports with Encore cron and email delivery |
| BILL-06 | 4 | Add `.xlsx` export capability for financial/operational reports |
| VOICE-01 | 3 | Provision LiveKit on DOKS BLR1 for DPDP-compliant voice infrastructure |
| VOICE-02 | 4 | Expose missing Encore endpoints: `/api/ai/livekit/token` and `/api/ai/livekit/session/end` |
| VOICE-03 | 7 | Implement P0 emergency keyword detection with automatic human handoff |
| VOICE-04 | 7 | Conduct physical device testing on Android/iOS via `expo-dev-client` |
| VOICE-05 | 4 | Add latency monitoring and circuit breakers for STT/LLM/TTS pipeline |
| VOICE-06 | 4 | Collect explicit DPDP consent before voice recording begins |
| MOB-01 | 6 | Build bedside vitals charting in staff mobile app |
| MOB-02 | 6 | Add clinical notes (SOAP) creation and editing with 24h server-side edit window |
| MOB-03 | 6 | Implement diagnoses and medication administration record (MAR) views |
| MOB-04 | 3 | Extend WatermelonDB schema and sync for offline clinical data |
| MOB-05 | 4 | Add server-side permission re-validation for every synced mutation |
| MOB-06 | 3 | Add `expo-document-picker` for secure in-app document/photo capture |

---

*Requirements defined: 2026-04-14*
