# Plan Review — Phase 07: API Contract Hardening

**Reviewer:** Subagent review  
**Sources inspected:** `plan.md`, `CONTEXT.md`, `services/backend/mobile/types.go`, `services/backend/mobile/api.go`, `services/backend/mobile/api_shifts.go`, `services/backend/mobile/middleware.go`, `services/backend/mobile/api_patient_self.go`, `services/backend/mobile/service.go`, `services/backend/go.mod`, `apps/mobile-patient/src/lib/api/patient-self.ts`, `apps/mobile-staff/src/lib/api.ts`, `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts`, `packages/api-client/src/schemas.ts`, `packages/api-client/src/mobile-contract.ts`, `packages/api-client/src/trpc.ts`, `.github/workflows/`

---

## Review

### Correct

- **REQ-ID coverage complete.** All 19 REQ-IDs from `CONTEXT.md` are mapped in the traceability table with owner files and wave assignments.
- **HIGH severity risks in Wave 1.** Missing backend validation (REQ-VAL01–04), inconsistent errors (REQ-ERR01–02), and contract drift backend aliases (REQ-ALIGN01) are all in Wave 1 or Wave 2. Mobile crash hardening (REQ-MOB01–03) correctly waits until Wave 2 when backend contracts are stable.
- **Vital naming fix is backward-compatible.** Backend aliases in `RecordVitalRequest` (`temperature` → `temperature_c`, `blood_pressure` string → `systolic_bp`/`diastolic_bp`) preserve legacy `/mobile/*` endpoint behavior. Old mobile staff apps sending composite BP strings continue to work.
- **API versioning approach is correct for Encore.** Dual-registration (`/mobile/v1/*` wrappers delegating to `/mobile/*` handlers) is the only practical path in Encore.go. HTTP redirects are not supported in typed endpoints. N-1 support is preserved.
- **Rollback plan is sound.** All 5 rollback scenarios have sub-10-minute recovery paths and clear revert targets.

### Fixed

_None applied — review-only instruction._

### Blocker

#### 1. Error parser is orphaned — not wired into mobile error handling paths
**Location:** Task 2.7 (`error-parser.ts`), `apps/mobile-patient/src/lib/api/patient-self.ts`, `apps/mobile-staff/src/lib/api.ts`  
**Issue:** `patient-self.ts` currently throws raw `Error` strings on `!res.ok`:
```ts
throw new Error(`Patient API error ${res.status}: ${body}`);
```
The staff app's tRPC error handling is implicit (tRPC client throws `TRPCClientError`). Neither codebase currently parses JSON error envelopes. Creating `error-parser.ts` without integrating it into `patientFetch`, staff API wrappers, or tRPC error interceptors leaves the parser unused.  
**Resolution:** Add explicit integration tasks:
- Wrap `patientFetch` error branch with `parseMobileError` and throw a structured `MobileApiError` (extends Error) containing `retryable`.
- Add tRPC `httpBatchLink` error transformer in `packages/api-client/src/trpc.ts` or staff/patient TRPC clients to normalize tRPC errors through the same parser.

#### 2. Staff app clinical mutations bypass Go REST validation
**Location:** `apps/mobile-staff/src/lib/api.ts` (`recordPatientVital`, `addClinicalNote`, etc.), `services/backend/mobile/api.go`  
**Issue:** The staff app calls `mobileStaffTrpcClient.mobile.patients.recordVital.mutate(...)` — these are **tRPC** calls to `/api/trpc`, not REST calls to `/mobile/patients/:id/vitals`. No tRPC server implementation exists in this repo (only a type-only contract in `packages/api-client`). The plan adds `go-playground/validator` to Go REST handlers in `api.go`, but staff vitals/notes/medications/tasks never hit those REST endpoints. If the tRPC layer proxies to REST, validation applies; if it writes to DB directly (or via server functions), validation is bypassed.  
**Resolution:** Clarify in the plan whether the web-vite tRPC routers proxy to Go REST endpoints. If not, add a task to validate tRPC inputs in the web-vite layer (Zod schema enforcement is already present in `mobile-contract.ts`, but runtime enforcement on the server is unverified). Alternatively, document that staff app tRPC routes MUST proxy to the hardened REST endpoints for v0.8.

#### 3. `mobile-contract.ts` not updated for canonical vital schema names
**Location:** Task 2.2 (`packages/api-client/src/schemas.ts`), `packages/api-client/src/mobile-contract.ts`  
**Issue:** `mobile-contract.ts` imports `mobileRecordVitalInputSchema` and `mobileVitalResponseSchema` from `schemas.ts` and wires them into the type-only tRPC router. Task 2.2 says to "export new `mobileRecordVitalInputV1Schema` with canonical names (old schema kept as deprecated alias for transition)". If the old schema is preserved under its original name, `mobile-contract.ts` continues to reference the legacy shape, and the staff app's tRPC types remain on `temperature`, `blood_pressure`, etc.  
**Resolution:** Explicitly state that `mobile-contract.ts` must be updated to import the canonical-named schema for `recordVital`/`addClinicalNote` endpoints, or rename the canonical schema to the original export name and move the legacy schema to a `_legacy` suffix.

#### 4. Backend validation tests are in Wave 3 but TDD is claimed
**Location:** Test Strategy section, Task 3.4  
**Issue:** The plan states "Write validation tests *before* wiring validation (TDD)" but places `api_validation_test.go` in Wave 3, while validation wiring happens in Wave 1 (Task 1.5–1.6). This is not TDD.  
**Resolution:** Move `api_validation_test.go` to Wave 1 (write after Task 1.4, before Task 1.5) or remove the TDD claim.

### Note

#### A. `go-playground/validator` is feasible but not in `go.mod`
**Evidence:** `services/backend/go.mod` has no `github.com/go-playground/validator/v10` dependency.  
**Impact:** Low — `go get` is trivial, but the plan omits this step. Custom validators (`vital_temp`, `vital_pulse`, etc.) and cross-field duration validation are standard patterns for this library.

#### B. Encore middleware error body rewriting risk is real but lacks fallback
**Evidence:** Encore's `middleware.Response` allows inspecting `Err`, but the framework may serialize `*errs.Error` into its native JSON shape before or after middleware runs. The plan acknowledges this as Risk #1 but only mitigates with "document Encore-native shape as transitional".  
**Impact:** Medium — if Encore overrides the custom body, mobile apps will see the native shape instead of RFC 9457. Task 1.2 should include a concrete fallback: test the middleware early in Wave 1; if Encore overrides, switch to returning `ProblemDetails` as a normal JSON response from a wrapper handler instead of middleware.

#### C. `UpdateClinicalNoteRequest` lacks validation
**Evidence:** `services/backend/mobile/types.go` defines `UpdateClinicalNoteRequest` with `Title string` and `Body string` (no pointers, no limits). `api.go` `UpdateClinicalNote` accepts any string length. CONTEXT.md only mandates `AddClinicalNoteRequest` validation (REQ-VAL04).  
**Impact:** Medium — a PATCH with empty strings or 1MB bodies is accepted. Consider adding `UpdateClinicalNoteRequest` to the validation scope or explicitly documenting the omission.

#### D. `RecordVitalRequest` alias precedence undefined
**Evidence:** Task 2.1 proposes adding `Temperature *float64 json:"temperature,omitempty"` alongside existing `TemperatureC *float64 json:"temperature_c,omitempty"`. If a client sends both fields, both pointers are populated. The plan does not specify which takes precedence in `RecordVital`.  
**Impact:** Low — add alias resolution rule: canonical field wins if both present; if canonical is nil but alias is set, map alias to canonical.

#### E. `encore gen client --lang=openapi ./mobile` syntax needs verification
**Evidence:** Encore's `gen client` command typically operates on the app level, not a specific package path. The plan scopes to `./mobile` but this may not be valid CLI syntax in Encore v1.52.1.  
**Impact:** Low — verify with `encore gen client --help` before committing to CI path.

#### F. OpenAPI CI requires Encore CLI in runner
**Evidence:** `.github/workflows/ci.yaml` exists but does not install Encore CLI. The new `openapi-check.yml` assumes Encore is available.  
**Impact:** Low — add Encore CLI installation step (e.g., `curl -L "https://encore.dev/install.sh" | bash`) to the workflow.

#### G. Feature-flag for validation strictness is advisable
**Evidence:** Clinical workflows blocked by false-positive validation rejects are high-stakes. The rollback plan mentions reverting validation tags if "too strict".  
**Impact:** Low — consider an env var `MOBILE_VALIDATION_STRICT` (default `true`) that skips `validate.Struct()` when `false`, allowing hot-fix without code deploy.

#### H. `patient-self.ts` currently has no runtime response validation
**Evidence:** `patientFetch<T>` uses `res.json() as Promise<T>`. Task 2.5 adds `safeParse` with fallback to `[]`. This correctly prevents crashes but silently swallows data shape mismatches.  
**Impact:** Low — acceptable per CONTEXT.md defensive-fallback requirement, but ensure structured logging includes the full Zod error so backend contract drift is detectable in production.

#### I. `BloodPressure` alias parsing regex is brittle for edge cases
**Evidence:** Task 2.1 proposes regex `^(\d{1,3})/(\d{1,3})$`. Values like `"120/80 mmHg"` or `"120/80"` with extra whitespace would fail.  
**Impact:** Low — trim whitespace before regex match; document that only `NNN/NNN` format is accepted.

---

## Summary

| Category | Count |
|----------|-------|
| Correct | 7 |
| Fixed | 0 |
| Blocker | 4 |
| Note | 9 |

**Verdict:** The plan is architecturally sound and covers all REQ-IDs, but **4 blockers** must be resolved before execution:
1. Wire the error parser into actual mobile error handling paths.
2. Clarify how staff app tRPC calls reach Go REST endpoints (or add tRPC-layer validation).
3. Update `mobile-contract.ts` to use canonical vital schema names.
4. Either move backend validation tests to Wave 1 or drop the TDD claim.
