# Phase 22 - Subagent 03 Task: Error Handling

**Subagent:** 03 - Error Handling  
**Phase:** 22 - Web Shell Refactor And Client Contract Pivot  
**Owner:** Subagent 03 (Frontend Developer)  
**Status:** Complete

---

## Objective
Normalize retry and error handling behavior across the web shell.

---

## Input Context

### Current State
- Inconsistent error handling across components
- No standardized retry logic
- Missing correlation IDs for debugging

### Target State
- Unified error boundary behavior
- Consistent retry logic with exponential backoff
- Request correlation IDs for traceability

---

## Tasks

### Task 1: Error Boundaries ✅
1. ✅ Standardized error boundary components (`AppErrorBoundary`, `ApiErrorBoundary`, `SectionErrorBoundary`)
2. ✅ Created consistent error UI patterns (`ErrorDisplay`, `InlineError`)
3. ✅ API errors vs. client errors handled with different categories and retry logic

### Task 2: Retry Logic ✅
1. ✅ Implemented exponential backoff with jitter (`calculateRetryDelay`)
2. ✅ Defined retryable vs. non-retryable error classification (`isRetryableError`)
3. ✅ Added circuit breaker pattern with open/half-open/closed states

### Task 3: Correlation IDs ✅
1. ✅ Generate correlation IDs (`corr_<timestamp>_<random>` format)
2. ✅ Pass through request chain via headers (`X-Correlation-Id`)
3. ✅ Included in error logs and displayed in error UI for support

### Task 4: Error Normalization ✅
1. ✅ Standardized error response format (`AppError` interface)
2. ✅ Mapped backend error codes to user-friendly messages (`ERROR_CODE_MESSAGES`)
3. ✅ Added error logging with comprehensive PII masking (`maskPII`, `maskSensitiveData`)

---

## Output Deliverables

### Files Created
1. ✅ `apps/web/src/lib/errors/types.ts` - TypeScript types and constants
2. ✅ `apps/web/src/lib/errors/boundary.tsx` - Error boundary components
3. ✅ `apps/web/src/lib/errors/retry.ts` - Retry logic with circuit breaker
4. ✅ `apps/web/src/lib/errors/correlation.ts` - Correlation ID handling
5. ✅ `apps/web/src/lib/errors/messages.ts` - Error message mapping and PII masking
6. ✅ `apps/web/src/lib/errors/index.ts` - Module exports

### Evidence File
Create: `projects/feature-stack-migration/evidence/phase-22/EVID-P22-error-handling-20260228.md`

---

## Evidence Requirements

Include in evidence file:
1. Error handling architecture diagram
2. Retry logic configuration
3. Error boundary test results
4. Correlation ID examples in logs

---

## Success Criteria
- [x] Error boundaries standardized
- [x] Retry logic implemented with backoff
- [x] Correlation IDs generated and passed
- [x] PII masked in error logs
- [x] Evidence file created
- [x] Task file updated

---

## Validation Commands
```bash
# Type check
bun run typecheck

# Error boundary tests
bun run test:run -- --grep "error"

# Build verification
bun run build:web
```

---

## Dependencies
- Subagent 01 API client (for error types)
- Subagent 02 auth integration (for auth errors)

---

## Time Estimate
2 days

---

*Subagent 03 Task - Phase 22*
