# Requirements: Khanect Omni Health

**Defined:** 2026-03-20
**Core Value:** Unified, compliant hospital operations across multiple tenants with strict data residency, ABDM interoperability, fine-grained authorization, and AI agents that adapt access by role

## v2.17 Requirements

Requirements for milestone v2.17 Production Auth, Voice & ABDM. Each maps to roadmap phases.

### Authorization Enforcement

- [x] **ENFORCE-01**: OpenFGA server deployed on DOKS with postgres backend on CloudNativePG
- [x] **ENFORCE-02**: Relationship tuples seeded for all existing tenants and role memberships
- [x] **ENFORCE-03**: Shadow mode connected to real OpenFGA server with structured observability
- [x] **ENFORCE-04**: Preflight script validates tuple coverage before enforce cutover
- [ ] **ENFORCE-05**: OpenFGA enforce mode enabled in staging with rollback tested
- [ ] **ENFORCE-06**: OpenFGA enforce mode enabled in production after shadow validation period

### Voice Production

- [ ] **VOICE-01**: DPDP region compliance resolved (LiveKit Cloud India region or self-hosted on DOKS)
- [ ] **VOICE-02**: LiveKit production credentials configured in K8s secrets and GitHub Secrets
- [ ] **VOICE-03**: Docker build updated with livekit_audio tag and native audio dependencies
- [ ] **VOICE-04**: LiveKit Prometheus metrics integrated in Grafana dashboard
- [ ] **VOICE-05**: Physical device voice test passing on development Expo build

### ABDM Integration

- [x] **ABDM-01**: ABHA ID linking UI with OTP verification flow
- [x] **ABDM-02**: Consent artifact management (create, poll, list, revoke) via tRPC endpoints
- [ ] **ABDM-03**: ABDM gateway callback handler verified publicly reachable
- [ ] **ABDM-04**: FHIR R4 bundle construction for HIP data push
- [ ] **ABDM-05**: ECDH Curve25519 encryption for ABDM health data transmission
- [x] **ABDM-06**: ABDM tools integrated in Clinical Agent ToolCatalog

### Nurse Clinical Tools

- [ ] **NURSE-01**: Vitals entry form with database migration and validation
- [ ] **NURSE-02**: Medication administration record (MAR) with database migration
- [ ] **NURSE-03**: Shift handoff summary with database migration and agent-generated content
- [ ] **NURSE-04**: OpenFGA model updated with nurse relation and role mapping
- [ ] **NURSE-05**: Nurse web UI panels (VitalsEntry, MAR, Handoff) in provider feature module
- [ ] **NURSE-06**: Nurse mobile-staff screens for vitals and MAR entry

## Future Requirements

Deferred to v2.18+. Tracked but not in current roadmap.

### Authorization
- **ENFORCE-F01**: Nurse-specific OpenFGA model split (separate nurse type vs relation)
- **ENFORCE-F02**: OpenFGA audit trail dashboard

### ABDM
- **ABDM-F01**: ABHA creation from Aadhaar (linking existing ABHA sufficient for v2.17)
- **ABDM-F02**: Pharmacy-MAR reconciliation via ABDM

### Nurse Tools
- **NURSE-F01**: Nursing assessment templates (tenant-configurable)
- **NURSE-F02**: IoT/bedside monitor integration for vitals
- **NURSE-F03**: Vitals trend charts (Recharts)

### Voice
- **VOICE-F01**: Exotel SMS/WhatsApp/phone escalation (AGENT-08)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Phone-based voice (PSTN/SIP) | In-app voice only, simpler and DPDP compliant |
| Exotel integration | SMS/WhatsApp/phone escalation deferred |
| Model evaluation and quality gates | Future milestone |
| ABHA creation from Aadhaar | Linking existing ABHA is sufficient for v2.17 |
| ICU continuous vitals monitoring | v2.17 targets ward-level manual entry only |
| Pharmacy-MAR reconciliation | Requires pharmacy module not yet built |
| Nursing assessment templates | High design effort, tenant-configurable — future |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| ENFORCE-01 | Phase 19 | Complete |
| ENFORCE-02 | Phase 19 | Complete |
| ENFORCE-03 | Phase 19 | Complete |
| ENFORCE-04 | Phase 19 | Complete |
| ENFORCE-05 | Phase 23 | Pending |
| ENFORCE-06 | Phase 23 | Pending |
| VOICE-01 | Phase 20 | Pending |
| VOICE-02 | Phase 20 | Pending |
| VOICE-03 | Phase 20 | Pending |
| VOICE-04 | Phase 20 | Pending |
| VOICE-05 | Phase 20 | Pending |
| ABDM-01 | Phase 21 | Complete |
| ABDM-02 | Phase 21 | Complete |
| ABDM-03 | Phase 21 | Pending |
| ABDM-04 | Phase 21 | Pending |
| ABDM-05 | Phase 21 | Pending |
| ABDM-06 | Phase 21 | Complete |
| NURSE-01 | Phase 22 | Pending |
| NURSE-02 | Phase 22 | Pending |
| NURSE-03 | Phase 22 | Pending |
| NURSE-04 | Phase 22 | Pending |
| NURSE-05 | Phase 22 | Pending |
| NURSE-06 | Phase 22 | Pending |

**Coverage:**
- v2.17 requirements: 23 total
- Mapped to phases: 23
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-20*
*Last updated: 2026-03-22 after Phase 19 verification*
