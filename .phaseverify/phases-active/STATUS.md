# Active Phases Status

> Verification status for active phases (15-21)

## Overview

**Location:** `phases-active/`  
**Detail Level:** Detailed  
**Verification Priority:** High

## Status Summary

| Phase | Name | Status | Score | Production Ready |
|-------|------|--------|-------|------------------|
| 15 | Security Hardening | Mostly Complete | 90% | Yes |
| 16 | Observability | Mostly Complete | 90% | Yes |
| 17 | Mobile Monorepo | Complete | 100% | Yes |
| 18 | Patient Mobile | Mostly Complete | 95% | Yes |
| 19 | Staff Mobile | Mostly Complete | 88% | No |
| 20 | Mobile API | Mostly Complete | 93% | Yes |
| 21 | ABDM Compliance | Mostly Complete | 88% | No |

## Critical Issues

| Priority | Issue | Phase | Fix Required |
|----------|-------|-------|--------------|
| High | Mobile typecheck baseline fails (React/Expo type mismatch) | 18, 19 | Align React type packages and Expo workspace TS compatibility, then re-run mobile typechecks |
| High | New service-role policy hardening can block audit writes from user context | 21 | Route audit/consent/data-access inserts through service-role context or RPC |
| Medium | Rate limiting is process-local (in-memory) | 20 | Move limiter backend to distributed Redis/Upstash for multi-instance enforcement |

## Quick Stats

- **Total:** 7 phases
- **Complete:** 1 (14.3%)
- **Mostly Complete:** 6 (85.7%)
- **Partial:** 0 (0%)
- **Incomplete:** 0 (0%)
- **Production Ready:** 5 (71.4%)
- **Report Coverage:** 7/7 phase reports generated (2026-02-24)

## Production Readiness Checklist

Before production, ensure:

- [ ] Mobile app typechecks pass on patient and staff workspaces
- [ ] Service-role audit path validated post-migration
- [ ] Distributed rate limiting enabled for `/api/v1/mobile/*`
- [x] Active phase summary and per-phase reports generated (15-21)

## Recent Reports

- [2026-02-24-all-phases-summary.md](../reports/2026-02-24-all-phases-summary.md)
- [2026-02-24-phase-15-report.md](../reports/2026-02-24-phase-15-report.md)
- [2026-02-24-phase-16-report.md](../reports/2026-02-24-phase-16-report.md)
- [2026-02-24-phase-17-report.md](../reports/2026-02-24-phase-17-report.md)
- [2026-02-24-phase-18-report.md](../reports/2026-02-24-phase-18-report.md)
- [2026-02-24-phase-19-report.md](../reports/2026-02-24-phase-19-report.md)
- [2026-02-24-phase-20-report.md](../reports/2026-02-24-phase-20-report.md)
- [2026-02-24-phase-21-report.md](../reports/2026-02-24-phase-21-report.md)

## Next Actions

### Before Production (Required)
1. Fix mobile type mismatch and pass `@khanect/mobile-patient` and `@khanect/mobile-staff` typechecks.
2. Validate service-role write path for `audit_log`, `consent_audit_log`, and `data_access_log` after migration.
3. Replace in-memory mobile API limiter with distributed store.

### After Production (Recommended)
1. Expand additional FHIR R4 resources beyond current Consent/Condition/Observation/DocumentReference coverage.

## Related

- Main index: [../INDEX.md](../INDEX.md)
- Foundation phases: [../phases-foundation/STATUS.md](../phases-foundation/STATUS.md)

---

**Last Updated:** 2026-02-24  
**Next Review:** Before production deployment

