# Phase 10: Mobile Error Boundaries — Context

> Synthesized from local codebase knowledge and external research.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Add error boundaries, crash reporting scaffolding, and offline error handling to both mobile apps (patient + staff). Do NOT send PHI to crash reporting service.

**Out of scope:**
- Full Sentry production setup (needs DSN and EAS build config — deferred to v0.9)
- Firebase Crashlytics integration
- Server-side error aggregation
- LogRocket or session replay

---

## Current State

### Mobile Patient App
- No error boundaries
- No crash reporting SDK
- No global error handler
- `OfflineBanner` component exists for network state detection
- API calls in `patient-self.ts` have basic try/catch with console.error
- `app.json` has no sentry configuration

### Mobile Staff App
- No error boundaries
- No crash reporting SDK
- tRPC errors handled implicitly by client
- `OfflineBanner` not present (only in patient app)
- `apps/mobile-staff/package.json` has no sentry dependencies

### Shared Patterns
- Both apps use Expo 55 / React Native 0.83.0
- Both use `react-native-svg` for charts
- Both use `expo-secure-store` for auth tokens
- No shared error handling utility

---

## Requirements (REQ-IDs)

### Wave 1: Error Boundaries + Global Handler
- **REQ-EB01**: Create `ErrorBoundary` component in `packages/ui/` (works in React Native)
- **REQ-EB02**: Wrap root layouts in both apps with ErrorBoundary
- **REQ-EB03**: Add global `ErrorUtils.setGlobalHandler` in both apps for uncaught JS errors
- **REQ-EB04**: Create `SafeAreaErrorFallback` component (patient-friendly error screen)
- **REQ-EB05**: Add `packages/ui/src/components/error-boundary.tsx` with `onError` callback prop

### Wave 2: Crash Reporting Scaffolding + Offline Error Handling
- **REQ-SENTRY01**: Add `@sentry/react-native` to both apps' package.json (dev dependency only for now)
- **REQ-SENTRY02**: Create `sentry.config.ts` in both apps with DSN placeholder + PHI scrubbing
- **REQ-SENTRY03**: Add `beforeSend` hook that strips all local variables, user emails, phone numbers
- **REQ-OFF01**: Create `apps/mobile-patient/src/lib/error/offline-queue.ts` — queue errors for retry
- **REQ-OFF02**: Integrate offline error queue with `patientFetch` error handler
- **REQ-OFF03**: Add `apps/mobile-staff/src/lib/error/offline-queue.ts` — staff version

### Wave 3: Tests + Documentation
- **REQ-TEST01**: Error boundary tests (simulate throw, assert fallback renders)
- **REQ-TEST02**: Offline queue tests (add, flush, deduplicate)
- **REQ-DOC01**: Document error handling patterns in `docs/mobile/error-handling.md`
- **REQ-DOC02**: Document PHI scrubbing requirements for crash reporting

---

## Architecture Decisions

1. **ErrorBoundary in packages/ui**: Shared component, works in both web and mobile
2. **No Sentry DSN yet**: Scaffolding only; production activation in v0.9
3. **PHI scrubbing is mandatory**: Any crash reporter must strip all patient data before send
4. **Offline error queue**: Simple in-memory array with AsyncStorage persistence, not WatermelonDB
5. **Fallback UI**: Show generic "Something went wrong" with retry button, never show stack traces

---

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Sentry captures PHI | HIGH | `beforeSend` strips all context; no user identifiers |
| Error boundaries swallow errors | MEDIUM | Log to console in development; `onError` callback |
| Bundle size increase | MEDIUM | Sentry is tree-shakeable; only core imported |
| Offline queue memory leak | LOW | Max 50 entries; flush on network recovery |

---

## Non-Goals

- Production Sentry activation
- Firebase Crashlytics
- Server-side error aggregation
- Real-time error dashboards
- Automated error classification

---

## Verification Gate

Before marking complete:
1. ErrorBoundary renders fallback on simulated crash
2. Global handler catches uncaught errors
3. Offline queue persists to AsyncStorage
4. Sentry config compiles (no DSN required)
5. Both apps typecheck (`tsc --noEmit`)
6. No PHI in mock crash payload
7. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
