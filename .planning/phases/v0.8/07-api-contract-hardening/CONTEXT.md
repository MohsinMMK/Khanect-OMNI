# Phase 07: API Contract Hardening — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Harden API contracts between backend and mobile apps with:
- Unified error envelope for all mobile-facing endpoints
- Backend input validation on critical endpoints (vitals, shifts, tasks)
- Fix critical field naming mismatches (vitals)
- Mobile response validation (Zod safeParse)
- OpenAPI spec generation from Encore
- API versioning (/v1/ prefix) for mobile endpoints

**Out of scope for this phase:** full contract generation from single source of truth, Pact contract testing, validation on all non-critical endpoints, force-update gate, complete type narrowing across all mobile files.

---

## Current State

### Contract Systems
| System | Location | Tech | Issues |
|--------|----------|------|--------|
| Mobile tRPC | `packages/api-client/src/` | Zod | No runtime response validation |
| Data-layer | `packages/data-layer/src/contracts/` | Valibot | Weak validation (no uuid/datetime pipes) |
| Backend | `services/backend/*/types.go` | Go structs | Zero validation tags |

### Critical Field Naming Drift
| Backend Go | Frontend Zod | Impact |
|------------|-------------|--------|
| `temperature_c` | `temperature` | Vitals silently ignored |
| `systolic_bp` + `diastolic_bp` | `blood_pressure` (string) | Composite vs split |
| `pulse_bpm` | `pulse` | Naming mismatch |
| `oxygen_saturation_pct` | `spo2` | Naming mismatch |

### Error Shape Inconsistency
| Service | Shape |
|---------|-------|
| Mobile (Encore) | `{"code":"PermissionDenied","message":"..."}` |
| Agent (raw) | `{"error":"...","code":"...","message":"..."}` |
| Auth | `{"error":"Bad Request","message":"..."}` |
| RBAC | `{"error":{"code":"Forbidden","message":"..."}}` |

### Validation Gaps
- No min/max on vital signs (temperature could be -999)
- No enum validation on `NoteType`, `ShiftType` in Go
- No string length limits on `Title`, `Body`, `Notes`
- Mobile patient app uses raw fetch with `as Promise<T>` (no runtime validation)

---

## Requirements (REQ-IDs)

### Error Standardization
- **REQ-ERR01**: Create unified error envelope: `{"error":{"code":"INVALID_ARGUMENT","message":"...","correlation_id":"...","retryable":false}}`
- **REQ-ERR02**: Add Encore middleware to normalize all mobile endpoint errors to unified envelope
- **REQ-ERR03**: Mobile error parser that handles unified envelope + legacy shapes during transition

### Backend Validation
- **REQ-VAL01**: Add `go-playground/validator` to `RecordVitalRequest` (temp range 30-45°C, pulse 30-250, BP 0-300, SpO2 0-100)
- **REQ-VAL02**: Add validation to `CreateShiftRequest` (shift_type enum, starts_at < ends_at, max 24h duration)
- **REQ-VAL03**: Add validation to `UpdateTaskRequest` (status enum, priority enum)
- **REQ-VAL04**: Add validation to `AddClinicalNoteRequest` (note_type enum, title max 200, body max 10000)

### Contract Alignment
- **REQ-ALIGN01**: Fix vital field naming: backend accepts both `temperature_c` and `temperature` (backward compatible), or add transformation layer
- **REQ-ALIGN02**: Standardize on `systolic_bp` + `diastolic_bp` in Zod schemas (remove composite `blood_pressure`)
- **REQ-ALIGN03**: Update mobile staff vital form to send correct field names

### Mobile Response Validation
- **REQ-MOB01**: Add Zod `.safeParse()` to all `patientFetch` calls in `patient-self.ts`
- **REQ-MOB02**: Add Zod `.safeParse()` to critical tRPC responses in mobile staff app
- **REQ-MOB03**: Add fallback error handling for validation failures (log to console, show generic error)

### OpenAPI + Versioning
- **REQ-OAPI01**: Generate OpenAPI spec via `encore gen client --lang=openapi`
- **REQ-OAPI02**: Add CI check that fails if OpenAPI spec drifts from committed version
- **REQ-VER01**: Add `/v1/` prefix to all mobile endpoints with backward compatibility redirects

### Tests
- **REQ-TEST01**: Backend validation tests (invalid vitals rejected)
- **REQ-TEST02**: Error envelope middleware tests
- **REQ-TEST03**: Mobile response validation tests
- **REQ-TEST04**: OpenAPI generation test

---

## Architecture Decisions

1. **Error envelope**: Standard RFC 9457 Problem Details shape with custom `retryable` field.
2. **Validation library**: `go-playground/validator/v10` with singleton instance and JSON tag name mapping.
3. **Field naming**: Add backward-compatible aliases in backend (`temperature` → `temperature_c`) during transition; deprecate old names in v0.9.
4. **Mobile response validation**: Zod `safeParse()` with defensive fallbacks — never crash app on unexpected response.
5. **OpenAPI**: Encore native generation, checked into `docs/openapi/`, diff-checked in CI.
6. **Versioning**: URL path `/mobile/v1/*` for new endpoints; keep `/mobile/*` as legacy redirects for N-1 support.

---

## External Research Highlights

- Encore `encore gen client` generates TS/Go/OpenAPI clients natively
- `go-playground/validator` supports struct tags, cross-field validation, custom validators
- RFC 9457 Problem Details is modern error standard
- Mobile APIs: URL path versioning for majors, additive-only changes, N-1 support
- Zod 4 is faster and smaller; safeParse prevents crashes

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation in Plan |
|---|------|----------|-------------------|
| 1 | Contract drift (field naming) | HIGH | Fix vital field naming, add backward-compatible aliases |
| 2 | Missing backend validation | HIGH | Add validator to critical endpoints |
| 3 | Inconsistent error shapes | HIGH | Unified error envelope middleware |
| 4 | Mobile crashes from bad responses | HIGH | Zod safeParse on all REST calls |
| 5 | Breaking API changes | MEDIUM | /v1/ prefix with legacy redirects |
| 6 | OpenAPI accuracy | MEDIUM | Encore native generation + CI diff check |
| 7 | Type safety gaps | MEDIUM | Focus on critical endpoints only |
| 8 | Validation bypass security | MEDIUM | Input validation on all write endpoints |

---

## Non-Goals

- Full contract generation from single source of truth
- Pact contract testing (needs broker)
- Validation on all non-critical endpoints (read-only, internal)
- Force-update gate for mobile apps
- Complete type narrowing across all mobile files
- Replacing valibot with Zod in data-layer
- DB-level CHECK constraints

---

## Verification Gate

Before marking complete:
1. All mobile endpoints return unified error envelope
2. Backend rejects invalid vitals (temp -999 → 422)
3. Backend rejects invalid shift type ("malicious" → 422)
4. Mobile patient app validates REST responses with Zod
5. OpenAPI spec generated and checked into docs/openapi/
6. /mobile/v1/* endpoints work; /mobile/* redirects preserved
7. Mobile typecheck passes
8. Mobile lint passes (0 errors)
9. New tests pass
10. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
