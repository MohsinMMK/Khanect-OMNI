# Requirements: Khanect Omni Health

**Defined:** 2026-03-26
**Core Value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows

## Carryover Requirements

Open requirements still visible from the pre-v3.0 closeout work. These remain mapped until they are completed or explicitly descoped.

### Authorization Enforcement

- [ ] **ENFORCE-05**: OpenFGA enforce mode enabled in staging with rollback tested
- [ ] **ENFORCE-06**: OpenFGA enforce mode enabled in production after shadow validation period

### Voice Production

- [ ] **VOICE-01**: DPDP region compliance is fully evidenced for the production voice path
- [x] **VOICE-02**: LiveKit production credentials are configured through secrets only
- [x] **VOICE-03**: Voice backend build path includes `livekit_audio` and native audio dependencies
- [ ] **VOICE-04**: LiveKit and backend voice metrics are proven visible together in Grafana
- [ ] **VOICE-05**: Physical-device voice flow passes on the Android development build

### ABDM Completion

- [x] **ABDM-01**: Patient ABHA linking works through OTP verification
- [x] **ABDM-02**: Consent artifacts can be created, polled, listed, and revoked through typed APIs
- [ ] **ABDM-03**: ABDM callback handler is publicly reachable and verified from outside the cluster
- [x] **ABDM-04**: FHIR R4 document bundles are constructed for HIP data push
- [x] **ABDM-05**: Curve25519-based encryption is used for ABDM health-data transmission
- [x] **ABDM-06**: ABDM tools are integrated into the Clinical Agent catalog

### Nurse Clinical Tools

- [ ] **NURSE-01**: Vitals entry exists with persistence and validation
- [ ] **NURSE-02**: Medication administration records exist with persistence and validation
- [ ] **NURSE-03**: Shift handoff summaries exist with agent-generated content
- [ ] **NURSE-04**: OpenFGA model covers nurse relations and actions
- [ ] **NURSE-05**: Nurse web panels exist for vitals, MAR, and handoff workflows
- [ ] **NURSE-06**: Nurse mobile-staff screens exist for vitals and MAR entry

## v3.0 Requirements

Requirements for the active TanStack Start migration milestone. Each maps to the current roadmap phases.

### Migration Foundation

- [x] **MIGRATE-01**: TanStack Start foundation is initialized for the new web surface
- [x] **MIGRATE-02**: Vite+ CLI and `vp` workflow are the working dev/build/test/check baseline for `apps/web-vite`
- [x] **MIGRATE-03**: Public and protected auth route groups are established in the migrated app

### Data Layer

- [x] **DATA-01**: Server functions use tenant-safe `createServerFn` patterns
- [x] **DATA-02**: Shared TanStack Query hooks work in web and mobile contexts
- [x] **DATA-03**: Valibot validators replace new Zod usage in the migrated stack
- [x] **DATA-04**: Audit logging and tenant isolation are preserved through the new data layer

### Remaining Migration Scope

- [x] **ROUTE-01**: Core web routes are migrated to file-based TanStack routing
- [ ] **AUTHZ-01**: OpenFGA and route-level authorization are integrated into the migrated app
- [ ] **AI-01**: AI agent interactions stream through the migrated web surface
- [ ] **REALTIME-01**: Real-time sync and LiveKit experiences work in the migrated stack
- [ ] **TABLE-01**: Data tables support virtualization for large hospital datasets
- [x] **FORM-01**: Forms use type-safe Valibot validation in the migrated stack
- [x] **ALIGN-01**: Shared data access aligns web and mobile clients
- [ ] **EDGE-01**: Migrated web deployment targets an India-resident edge runtime
- [ ] **OBS-01**: Migration work is covered by verification and observability
- [x] **DEPLOY-01**: The migrated web surface can be deployed to production safely
- [x] **NAV-01**: Mobile navigation v2 unifies shared patterns across apps
- [ ] **UI-01**: Mobile UI aligns with the shared design system

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Phone-based voice (PSTN/SIP) | In-app voice only |
| Exotel integration | Deferred beyond the current active work |
| Model evaluation and quality gates | Deferred until the migration milestone stabilizes |
| ABHA creation from Aadhaar | Linking existing ABHA is sufficient for current scope |
| ICU continuous vitals monitoring | Current nurse tooling scope is ward-level manual entry |
| Pharmacy-MAR reconciliation | Depends on pharmacy workflows not yet built |
| Nursing assessment templates | Deferred to a later workflow-specific milestone |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| ENFORCE-05 | 23 | Pending |
| ENFORCE-06 | 23 | Pending |
| VOICE-01 | 20 | Blocked |
| VOICE-02 | 20 | Complete |
| VOICE-03 | 20 | Complete |
| VOICE-04 | 20 | Pending |
| VOICE-05 | 20 | Blocked |
| ABDM-01 | 21 | Complete |
| ABDM-02 | 21 | Complete |
| ABDM-03 | 21 | Blocked |
| ABDM-04 | 21 | Complete |
| ABDM-05 | 21 | Complete |
| ABDM-06 | 21 | Complete |
| NURSE-01 | 22 | Pending |
| NURSE-02 | 22 | Pending |
| NURSE-03 | 22 | Pending |
| NURSE-04 | 22 | Pending |
| NURSE-05 | 22 | Pending |
| NURSE-06 | 22 | Pending |
| MIGRATE-01 | 24 | Complete |
| MIGRATE-02 | 24 | Complete |
| MIGRATE-03 | 24 | Complete |
| DATA-01 | 25 | Complete |
| DATA-02 | 25 | Complete |
| DATA-03 | 25 | Complete |
| DATA-04 | 25 | Complete |
| ROUTE-01 | 26 | Complete |
| AUTHZ-01 | 27 | Pending |
| AI-01 | 28 | Pending |
| REALTIME-01 | 29 | Pending |
| TABLE-01 | 30 | Pending |
| FORM-01 | 31 | Complete |
| ALIGN-01 | 32 | Complete |
| EDGE-01 | 33 | Pending |
| OBS-01 | 34 | Pending |
| DEPLOY-01 | 34 | Complete |
| NAV-01 | 35 | Complete |
| UI-01 | 36 | Pending |

**Coverage:**
- Open/current requirements: 38 total
- Mapped to phases: 38
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-26*
*Last updated: 2026-03-27 after Phase 24 Vite+ foundation realignment*
