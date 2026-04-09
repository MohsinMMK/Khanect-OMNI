# Enterprise Test Upgrade Plan

**Project:** Khanect OMNI - Healthcare Management Platform  
**Date:** 2026-04-09  
**Status:** Planning Phase

---

## Executive Summary

Current test coverage (~15%, 126 tests) is insufficient for enterprise healthcare deployment with 5-10 hospitals under DPDP Act 2023 compliance. This plan outlines an 8-week initiative to achieve 75%+ coverage with 400+ tests covering critical paths, security, accessibility, and compliance.

---

## Current State Assessment

### Test Inventory

| Module | Test Files | Source Files | Coverage | Risk Level |
|--------|-----------|--------------|----------|------------|
| Backend - Agent | 32 | 41 | 78% | Low |
| Backend - Auth | 3 | 8 | 38% | Medium |
| Backend - Patients | 2 | 4 | 50% | High |
| Backend - Billing | 1 | 7 | 14% | Critical |
| Backend - Appointments | 2 | 4 | 50% | High |
| Backend - ABDM | 3 | 13 | 23% | Critical |
| Backend - Inventory | 1 | 5 | 20% | High |
| Backend - Reports | 1 | 5 | 20% | High |
| Web - Components | 7 | 79 | 9% | Critical |
| Web - Routes | 11 | 50 | 22% | High |
| Mobile Patient | 8 | 40 | 20% | High |
| Mobile Staff | 10 | 40 | 25% | High |
| Integration/E2E | 1 | - | <1% | Critical |

### Critical Gaps Identified

**Patient Safety (Life-Critical)**
- Patient data validation: 0 tests
- Clinical record editing: 0 tests
- Odontogram (dental chart): 0 tests
- Medication tracking: 0 tests
- Allergy alerts: 0 tests

**Compliance & Legal (DPDP Act 2023)**
- RLS policy verification: 0 tests
- Cross-tenant isolation: 0 tests
- Audit log completeness: 2 tests
- Consent management: 0 tests
- PHI encryption: 0 tests

**Financial Integrity**
- Billing calculation: 1 test
- GST computation: 0 tests
- Payment processing: 0 tests
- Insurance claims: 0 tests

---

## 8-Week Implementation Plan

### Phase 1: Critical Path E2E (Weeks 1-2)

**Goal:** Establish E2E foundation with Playwright

**Deliverables:**
- Playwright configuration and CI integration
- 14 E2E tests covering patient journey and staff workflows
- 10 tenant isolation security tests
- Test data factories and fixtures

**Key Files:**
```
apps/web-vite/
├── playwright.config.ts
├── e2e/
│   ├── setup/auth.setup.ts
│   ├── fixtures/hospital-context.ts
│   ├── utils/test-data.ts
│   ├── patient-journey/
│   │   ├── patient-registration.spec.ts (2 tests)
│   │   ├── appointment-booking.spec.ts (2 tests)
│   │   ├── medical-record-update.spec.ts (2 tests)
│   │   └── billing-checkout.spec.ts (2 tests)
│   ├── staff-workflow/
│   │   ├── doctor-rounds.spec.ts (2 tests)
│   │   ├── nurse-handover.spec.ts (2 tests)
│   │   └── admin-tasks.spec.ts (2 tests)
│   └── security/
│       └── tenant-boundary.spec.ts (10 tests)
```

**Test Scenarios:**
1. Complete patient registration with ABDM linking
2. Appointment booking with doctor selection
3. Walk-in patient emergency flow
4. Medical record update with odontogram
5. Billing generation and payment
6. Doctor rounds workflow (login → patient → vitals → prescribe)
7. Nurse shift handover
8. Cross-tenant access prevention
9. URL manipulation protection
10. RLS policy enforcement verification

---

### Phase 2: Patient Data Components (Weeks 3-4)

**Goal:** Comprehensive patient management test coverage

**Deliverables:**
- 50 component tests for patient management
- Medical records tab testing
- Odontogram functionality tests

**Key Files:**
```
apps/web-vite/src/components/patient/
├── PatientCard.test.tsx (3 tests)
├── PatientDataTable.test.tsx (5 tests)
├── PatientDetailHeader.test.tsx (2 tests)
├── PatientEditSheet.test.tsx (5 tests)
├── PatientViewSheet.test.tsx (3 tests)
├── PatientStatusTabs.test.tsx (3 tests)
├── PatientToolbar.test.tsx (4 tests)
├── tabs/
│   ├── MedicalRecordTab.test.tsx (5 tests)
│   ├── PatientInformationTab.test.tsx (4 tests)
│   ├── AppointmentHistoryTab.test.tsx (3 tests)
│   └── NextTreatmentTab.test.tsx (3 tests)
└── odontogram/
    └── DentalChart.test.tsx (10 tests)
```

---

### Phase 3: Billing Workflow (Week 5)

**Goal:** Financial integrity and GST compliance testing

**Deliverables:**
- 20 frontend billing component tests
- 15 backend billing calculation tests
- GST rate validation (5%, 12%, 18%, 28%)

**Key Files:**
```
apps/web-vite/src/components/billing/
├── BillingTable.test.tsx (5 tests)
├── ExpandableInvoiceRow.test.tsx (3 tests)
├── PaymentSheet.test.tsx (7 tests)
├── PaymentSuccessDialog.test.tsx (3 tests)
└── StatsCards.test.tsx (2 tests)

services/backend/billing/
├── gst_calculation_test.go (5 tests)
├── invoice_generation_test.go (5 tests)
└── payment_processing_test.go (5 tests)
```

**GST Test Matrix:**
| Category | GST Rate | Tests |
|----------|----------|-------|
| Medicines | 5% | 2 |
| Room Rent | 12% | 2 |
| Procedures | 18% | 2 |
| Equipment | 28% | 2 |

---

### Phase 4: ABDM Integration (Week 5)

**Goal:** Ayushman Bharat Digital Mission compliance

**Deliverables:**
- 10 E2E ABDM flow tests
- 10 backend ABDM API tests
- Health ID linking verification

**Key Files:**
```
apps/web-vite/e2e/abdm/
├── health-id-linking.spec.ts (4 tests)
├── consent-management.spec.ts (3 tests)
└── data-exchange.spec.ts (3 tests)

services/backend/abdm/
├── health_id_test.go (4 tests)
├── consent_flow_test.go (4 tests)
└── care_context_test.go (4 tests)
```

---

### Phase 5: Accessibility (Week 6)

**Goal:** WCAG 2.1 AA compliance for healthcare accessibility

**Deliverables:**
- 15 automated WCAG compliance tests
- 10 keyboard navigation tests
- 5 screen reader compatibility tests

**Key Files:**
```
apps/web-vite/e2e/accessibility/
├── wcag-compliance.spec.ts (15 tests)
├── keyboard-navigation.spec.ts (10 tests)
└── screen-reader.spec.ts (5 tests)
```

**Pages Tested:**
- Login page
- Patient dashboard
- Patient detail view
- Appointment booking
- Billing page
- Staff management
- Settings page
- Statistics/reports

---

### Phase 6: Performance & Load (Week 6)

**Goal:** Ensure system handles hospital-scale load

**Deliverables:**
- Load test suite for 100+ concurrent users
- Database query performance benchmarks
- Dashboard load time verification

**Key Files:**
```
tests/performance/
├── load-test.yml
├── scenarios/
│   ├── patient-registration.js
│   └── appointment-booking.js
└── benchmarks/
    └── query-performance.yml

services/backend/test/performance/
└── query_performance_test.go (4 tests)
```

**Performance Targets:**
| Operation | Target | Load |
|-----------|--------|------|
| Patient search | < 2s | 10k records |
| Appointment booking | < 500ms | 500 req/min |
| Dashboard load | < 3s | 100 concurrent |
| Report generation | < 10s | Monthly data |

---

### Phase 7: Mobile E2E (Week 7)

**Goal:** End-to-end mobile app testing with Maestro

**Deliverables:**
- 8 patient app E2E flows
- 8 staff app E2E flows
- Critical mobile workflows coverage

**Key Files:**
```
apps/mobile-patient/.maestro/flows/
├── onboarding.yaml
├── login-otp.yaml
├── book-appointment.yaml
├── view-records.yaml
├── view-prescriptions.yaml
├── pay-bill.yaml
├── chat-doctor.yaml
└── emergency-sos.yaml

apps/mobile-staff/.maestro/flows/
├── staff-login.yaml
├── patient-lookup.yaml
├── update-vitals.yaml
├── patient-history.yaml
├── add-notes.yaml
├── schedule-surgery.yaml
├── shift-handover.yaml
└── logout.yaml
```

---

### Phase 8: API Contracts (Week 8)

**Goal:** Frontend-backend schema alignment verification

**Deliverables:**
- 15 API contract tests
- Schema validation tests
- TypeScript-Go type parity checks

**Key Files:**
```
services/backend/test/contracts/
├── patient_api_test.go (5 tests)
├── appointment_api_test.go (5 tests)
└── billing_api_test.go (5 tests)

packages/api-client/src/__tests__/
└── schema-validation.test.ts (5 tests)
```

---

## Success Metrics

| Metric | Before | After 8 Weeks | Target |
|--------|--------|---------------|--------|
| Total Test Files | 126 | 400+ | 400+ |
| E2E Tests | 0 | 50+ | 50+ |
| Component Tests | 20 | 150+ | 150+ |
| Security Tests | 3 | 40+ | 40+ |
| API Contract Tests | 0 | 15+ | 15+ |
| Accessibility Tests | 0 | 30+ | 30+ |
| Code Coverage | ~15% | 75%+ | 75%+ |
| Critical Path Coverage | 5% | 95%+ | 95%+ |

---

## CI/CD Integration

### Updated Pipeline Jobs

```yaml
# .github/workflows/ci.yaml
jobs:
  e2e-tests:
    strategy:
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - name: Run Playwright E2E
        run: pnpm exec playwright test --shard=${{ matrix.shard }}/4
      
      - name: Upload Report
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report-${{ matrix.shard }}
          path: apps/web-vite/playwright-report/

  accessibility:
    steps:
      - name: Run Axe Accessibility Tests
        run: pnpm --filter @khanect/web-vite exec playwright test e2e/accessibility/

  security-tests:
    steps:
      - name: Run Tenant Isolation Tests
        run: cd services/backend && go test ./test/security/... -v

  mobile-e2e:
    steps:
      - name: Run Maestro Tests
        run: maestro test apps/mobile-patient/.maestro/flows/
```

---

## Dependencies

### NPM Packages
```bash
# Core testing
pnpm add -D @playwright/test
pnpm add -D @axe-core/playwright

# Mobile testing
npm install -g @maestrohq/cli

# Performance testing
pnpm add -D artillery
```

### Go Test Tools
```bash
# Standard library - no additional deps needed
go test -v ./...
```

---

## Budget Estimate

| Resource | Hours | Cost (₹) |
|----------|-------|----------|
| Senior QA Engineer | 320 | ₹4,80,000 |
| DevOps Engineer | 40 | ₹60,000 |
| Test Infrastructure | - | ₹20,000 |
| **Total** | **360** | **₹5,60,000** |

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| E2E test flakiness | High | Use data-testid, avoid xpath, implement retries |
| Test data inconsistency | High | Isolated test database with seed scripts |
| CI runtime increase | Medium | Parallel execution, test sharding |
| Maintenance burden | Medium | Co-locate tests with source |
| Resource availability | Medium | Phased approach allows flexibility |

---

## Compliance Mapping

### DPDP Act 2023 Requirements

| Requirement | Test Coverage |
|-------------|---------------|
| Data minimization | Patient form validation tests |
| Purpose limitation | API contract tests |
| Storage limitation | Audit log retention tests |
| Security safeguards | Tenant isolation, RLS tests |
| Data principal rights | Consent management tests |

### ABDM Compliance

| Requirement | Test Coverage |
|-------------|---------------|
| ABHA ID linking | Health ID generation tests |
| Consent management | Consent flow E2E tests |
| Health record exchange | Data exchange API tests |
| Care context linking | Care context discovery tests |

---

## Implementation Checklist

### Week 1-2: Foundation
- [ ] Install Playwright and dependencies
- [ ] Configure playwright.config.ts
- [ ] Create authentication fixtures
- [ ] Implement patient journey tests
- [ ] Implement staff workflow tests
- [ ] Add tenant isolation security tests

### Week 3-4: Patient Components
- [ ] PatientCard tests
- [ ] PatientDataTable tests
- [ ] PatientEditSheet tests
- [ ] MedicalRecordTab tests
- [ ] DentalChart tests
- [ ] Patient workflow integration

### Week 5: Billing & ABDM
- [ ] Billing component tests
- [ ] GST calculation tests
- [ ] Payment processing tests
- [ ] ABDM health ID tests
- [ ] Consent management tests

### Week 6: Accessibility & Performance
- [ ] WCAG compliance tests
- [ ] Keyboard navigation tests
- [ ] Screen reader tests
- [ ] Load test configuration
- [ ] Query performance benchmarks

### Week 7: Mobile
- [ ] Maestro setup
- [ ] Patient app flows
- [ ] Staff app flows
- [ ] Mobile CI integration

### Week 8: Contracts & Polish
- [ ] API contract tests
- [ ] Schema validation tests
- [ ] Final coverage report
- [ ] Documentation update

---

## Maintenance Guidelines

### Test Ownership
- **Unit tests:** Developer who wrote the code
- **Component tests:** Frontend team
- **E2E tests:** QA team
- **Security tests:** Security team
- **Performance tests:** DevOps team

### Review Requirements
- All new features require accompanying tests
- E2E tests must pass before merge to main
- Accessibility tests required for UI changes
- Security tests required for auth/data changes

### Monitoring
- Weekly test failure analysis
- Monthly coverage reports
- Quarterly test suite audit

---

## Appendix: Test File Naming Convention

| Type | Pattern | Example |
|------|---------|---------|
| Unit | `*.test.ts` | `patient-utils.test.ts` |
| Component | `*.test.tsx` | `PatientCard.test.tsx` |
| E2E | `*.spec.ts` | `patient-registration.spec.ts` |
| Go | `*_test.go` | `billing_test.go` |
| Mobile | `*.yaml` | `book-appointment.yaml` |

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-04-09 | Initial plan |

---

**Next Steps:**
1. Secure budget approval
2. Assign QA engineer
3. Begin Phase 1 implementation
4. Weekly progress reviews
