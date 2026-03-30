# Requirements: Khanect Omni Health

**Defined:** 2026-03-26
**Core Value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows

## Carryover Visibility

The unfinished pre-v3.0 carryover work remains tracked in `ROADMAP.md` under milestone `v2.17`. It is not part of `v3.0` milestone closure.

Current carryover requirement groups:

- Authorization enforcement: `ENFORCE-05`, `ENFORCE-06`
- Voice production evidence: `VOICE-01`, `VOICE-04`, `VOICE-05`
- ABDM external verification: `ABDM-03`
- Nurse clinical tools: `NURSE-01` through `NURSE-06`

## v3.0 Requirements

Requirements for the TanStack Start migration + Mobile v2 milestone. These are the requirements that must be satisfied for `v3.0` archival.

### Migration Foundation

- [x] **MIGRATE-01**: TanStack Start foundation is initialized for the new web surface
- [x] **MIGRATE-02**: Vite+ CLI and `vp` workflow are the working dev/build/test/check baseline for `apps/web-vite`
- [x] **MIGRATE-03**: Public and protected auth route groups are established in the migrated app

### Data Layer

- [x] **DATA-01**: Server functions use tenant-safe `createServerFn` patterns
- [x] **DATA-02**: Shared TanStack Query hooks work in web and mobile contexts
- [x] **DATA-03**: Valibot validators replace new Zod usage in the migrated stack
- [x] **DATA-04**: Audit logging and tenant isolation are preserved through the new data layer

### Migration Completion

- [x] **ROUTE-01**: Core web routes are migrated to file-based TanStack routing
- [x] **AUTHZ-01**: OpenFGA and route-level authorization are integrated into the migrated app
- [x] **AI-01**: AI agent interactions stream through the migrated web surface
- [x] **REALTIME-01**: Real-time sync and LiveKit experiences work in the migrated stack
- [x] **TABLE-01**: Data tables support virtualization for large hospital datasets
- [x] **FORM-01**: Forms use type-safe Valibot validation in the migrated stack
- [x] **ALIGN-01**: Shared data access aligns web and mobile clients
- [x] **EDGE-01**: Migrated web deployment runs on India-resident production infrastructure (adjusted from the earlier edge-runtime wording during Phase 34)
- [x] **OBS-01**: Migration work is covered by verification and observability
- [x] **DEPLOY-01**: The migrated web surface can be deployed to production safely
- [x] **NAV-01**: Mobile navigation v2 unifies shared patterns across apps
- [x] **UI-01**: Mobile UI aligns with the shared design system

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
| MIGRATE-01 | 24 | Complete |
| MIGRATE-02 | 24 | Complete |
| MIGRATE-03 | 24 | Complete |
| DATA-01 | 25 | Complete |
| DATA-02 | 25 | Complete |
| DATA-03 | 25 | Complete |
| DATA-04 | 25 | Complete |
| ROUTE-01 | 26 | Complete |
| AUTHZ-01 | 27 | Complete |
| AI-01 | 28 | Complete |
| REALTIME-01 | 29 | Complete |
| TABLE-01 | 30 | Complete |
| FORM-01 | 31 | Complete |
| ALIGN-01 | 32 | Complete |
| OBS-01 | 33 | Complete |
| DEPLOY-01 | 34 | Complete |
| EDGE-01 | 34 | Complete |
| NAV-01 | 35 | Complete |
| UI-01 | 36 | Complete |

**Coverage:**
- Active v3.0 requirements: 19 total
- Mapped to phases: 19
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-26*
*Last updated: 2026-03-30 after v3.0 gap reconciliation*
