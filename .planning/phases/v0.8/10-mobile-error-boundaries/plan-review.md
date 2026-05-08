# Plan Review — Phase 10: Mobile Error Boundaries

> Reviewer: Discipline Review Subagent  
> Date: 2026-05-09  
> Scope: `plan.md` completeness, feasibility, REQ-ID coverage, edge-case gaps

---

## Review

### Correct — what is already good (with evidence)

1. **All 14 REQ-IDs from CONTEXT.md are covered.**
   - CONTEXT.md lists REQ-EB01–05, REQ-SENTRY01–03, REQ-OFF01–03, REQ-TEST01–02, REQ-DOC01–02.
   - Plan.md maps every REQ-ID to at least one owner file and wave. No orphan requirements.

2. **ErrorBoundary is genuinely RN-safe.**
   - Class component using only `react` APIs (`componentDidCatch`, `setState`). No `window`/`document` refs. Confirmed safe for Metro bundler since `packages/ui` currently imports only `react` + `react-dom` for web components; adding a pure-React boundary will not pull RN into web-vite.

3. **PHI scrubbing design is fail-closed.**
   - `beforeSend` returns `null` if suspected PHI remains after stripping. This satisfies the project security rule: *"Never expose internal errors"* and the DPDP Act 2023 compliance stated in AGENTS.md.

4. **Sentry dependency placement risk is identified and mitigated.**
   - Plan correctly flags REQ-SENTRY01 wording ("dev dependency") as Metro-breaking and proposes `dependencies` instead. Evidence: `@sentry/react-native` must ship native modules to the bundle; Metro does not traverse `devDependencies` for release builds.

5. **Rollback plan is clean and complete.**
   - No DB migrations, no infra changes. Pure code revert. Matches AGENTS.md guideline: *"Commits: Conventional commits with scope"* — a single `feat(mobile): ...` revert will work.

6. **Offline queue cap + dedupe design is sound.**
   - 50-entry LRU + hash dedup by `message+code` prevents unbounded growth. Addresses the CONTEXT.md risk: *"Offline queue memory leak"*.

---

### Fixed — issue, location, and resolution (if applied)

*(No fixes applied; this is a review-only pass.)*

---

### Blocker — critical issue that must be resolved before proceeding

#### B1: Staff app offline queue has no integration point
- **Location:** Wave 2, task list — REQ-OFF03 exists but no corresponding integration task.
- **Issue:** Patient app queue integrates with `patient-self.ts` (task P). Staff app gets `offline-queue.ts` (task M) but no file is identified to wire it into API calls. Staff app uses tRPC (per CONTEXT.md: *"tRPC errors handled implicitly by client"*). The plan does not state where staff retryable errors are enqueued.
- **Impact:** Staff offline queue will be dead code — created but never called.
- **Resolution:** Add task to integrate staff offline queue with tRPC client error handler or identify the staff API wrapper file (e.g., `apps/mobile-staff/lib/api/...`) before execution.

#### B2: Root ErrorBoundary has no outer fallback — recursive crash = white screen
- **Location:** Wave 1, tasks 5 (wrap root layouts).
- **Issue:** If `SafeAreaErrorFallback` itself throws (e.g., `phosphor-react-native` import failure, native module crash), the root `ErrorBoundary` cannot recover because there is no boundary outside it.
- **Impact:** App shows white screen of death — worst-case on boot when LiveKit init fails inside `VoiceProviderWrapper` and fallback also fails.
- **Resolution:** Either (a) wrap the root boundary in a second ultra-minimal boundary with a `<View style={{flex:1, backgroundColor:'white'}}>` raw fallback, or (b) document this as accepted risk with a mitigation note in `docs/mobile/error-handling.md`.

#### B3: `ErrorUtils.setGlobalHandler` conflicts with Expo LogBox / Reanimated worklet errors
- **Location:** Wave 1, tasks 4 (global handler).
- **Issue:** On RN 0.83 + Expo 55, `ErrorUtils.setGlobalHandler` overrides the framework's global handler. Expo uses this for LogBox (dev) and fatal-error reporting. Reanimated worklets that throw may bypass JS `ErrorUtils` entirely. The plan says *"do not show native redbox in prod"* but does not mention preserving Expo's fatal-error logging or Hermes crash pipeline.
- **Impact:** Native crashes (Java NPE / ObjC exceptions) will not be caught by `ErrorUtils` at all — the plan only covers JS crashes. When Sentry is later enabled, its native SDK integration is required for these.
- **Resolution:** Add note that global handler is JS-only. Document that native crash reporting requires Sentry native SDK initialization (deferred to v0.9). In dev, chain to original handler instead of replacing:
  ```ts
  const originalHandler = ErrorUtils.getGlobalHandler();
  ErrorUtils.setGlobalHandler((error, isFatal) => {
    // custom logic
    originalHandler?.(error, isFatal);
  });
  ```

---

### Note — observation, risk, or follow-up item

#### N1: PHI scrubber list is incomplete for Sentry SDK v6+ fields
- **Location:** Wave 2, task 3 (beforeSend).
- **Details:** Plan strips `user`, `contexts.user`, `extra.patientId`, `extra.phone`, `extra.email`, `tags.patient_id`, and stack frame `vars`. Missing:
  - `request` object (may contain URL query params like `?patient_id=...`)
  - `breadcrumbs` (may contain navigation paths with patient IDs)
  - `attachments` (if any)
  - `contexts.device` / `contexts.os` (not PHI but fingerprintable)
  - `transaction` name (may be `/patient/123/vitals`)
- **Recommendation:** Expand scrubber to iterate over `event.request`, `event.breadcrumbs`, and `event.transaction`. Strip any value matching `/patient[_-]?id|phone|email|aadhaar|mrn/i`. Document regex in `docs/mobile/error-handling.md`.

#### N2: Offline queue AsyncStorage read is not resilient to corruption
- **Location:** Wave 2, task 4 (offline-queue.ts).
- **Details:** `AsyncStorage.getItem` can return malformed JSON if storage was corrupted by OS-level eviction or RN upgrade. `JSON.parse` will throw synchronously and crash the `getQueue()` call.
- **Recommendation:** Wrap `JSON.parse` in `try/catch`; on parse failure, call `clear()` and return empty array. Add test case: "returns empty queue when AsyncStorage contains invalid JSON".

#### N3: Queue flush on network recovery is mentioned but not scheduled
- **Location:** Risks table ("flush on network recovery via `useNetworkStatus` hook").
- **Details:** The risk table says queue flushes via `useNetworkStatus`, but no wave task actually implements this. Without a scheduled task, the queue will grow to 50 and stay there until app restart.
- **Recommendation:** Add task in Wave 2 or 3 to call `offlineQueue.flush()` inside the existing `useNetworkStatus` effect when `isOffline` transitions `true → false`.

#### N4: Test environment mismatch — `happy-dom` vs RN native modules
- **Location:** Wave 3, task 1 (ErrorBoundary.test.tsx).
- **Details:** Plan says environment is `happy-dom` (already configured). However, both `vitest.config.ts` files use `environment: 'node'` with `react-native-web` alias. `happy-dom` is listed in `devDependencies` but not referenced in the config. `SafeAreaErrorFallback` imports `react-native-safe-area-context` which may need mocking.
- **Recommendation:** Verify `vitest.config.ts` before writing tests. If `environment` stays `'node'`, `@testing-library/react-native` may fail. Either update config to `environment: 'happy-dom'` or ensure mocks for `SafeAreaView` are provided.

#### N5: `resetError()` API is undocumented
- **Location:** Wave 1, task 3 (SafeAreaErrorFallback).
- **Details:** Fallback receives `onRetry` which "calls `resetError()` (supplied by boundary wrapper)". The plan does not specify how `ErrorBoundary` exposes `resetError` to its fallback. Typical pattern is `fallback={(props) => <Fallback onRetry={props.resetErrorBoundary} />}`.
- **Recommendation:** Define the render-prop or prop-drilling contract explicitly in `packages/ui/src/components/error-boundary.tsx` spec before coding. Example:
  ```tsx
  fallback?: React.ReactNode | ((props: { reset: () => void }) => React.ReactNode)
  ```

#### N6: `beforeSendTransaction` not mentioned for performance events
- **Location:** Wave 2, task 3.
- **Details:** Sentry sends performance transactions (`@sentry/react-native` auto-instrumented navigations). These can contain URL paths with patient IDs in `transaction` and `contexts.trace`.
- **Recommendation:** Add `beforeSendTransaction` hook alongside `beforeSend` to scrub transaction names and trace contexts. This is a one-line addition:
  ```ts
  beforeSendTransaction(event) { /* same scrub logic */ return event; }
  ```

#### N7: `patientFetch` enqueue integration subtly changes observable behavior
- **Location:** Wave 2, task 5 (patient-self.ts).
- **Details:** Plan says "Do not change return type or throw behavior" and "continue throwing so callers still handle failures". However, adding `offlineQueue.enqueue(...)` inside the catch block means the queue write is fire-and-forget. If `AsyncStorage` throws during `setItem`, that unhandled rejection will surface as a global error.
- **Recommendation:** Wrap `offlineQueue.enqueue` in `try/catch` or ensure `enqueue` swallows its own persistence errors. Document this in the offline queue contract.

#### N8: Missing `expo-constants` / build metadata in Sentry context
- **Location:** Wave 2, task 2 (sentry.config.ts).
- **Details:** When Sentry is eventually enabled in v0.9, knowing the Expo update channel / runtime version is critical for symbolication. The plan does not set `release` or `dist`.
- **Recommendation:** Add `release: Constants.expoConfig?.version` and `dist: Constants.platform?.android?.versionCode ?? Constants.platform?.ios?.buildNumber` to the `Sentry.init` config. No extra dependency — `expo-constants` is already in both `package.json`.

---

## Summary

| Category | Count |
|----------|-------|
| Correct | 6 |
| Fixed | 0 |
| Blocker | 3 |
| Note | 8 |

**Verdict:** Plan is structurally sound and covers all requirements, but **do not execute Wave 1 or 2 until B1–B3 are resolved**. B1 (staff queue integration) and B2 (nested boundary / recursive crash) are the most impactful. Notes N1 (PHI completeness) and N3 (flush scheduling) should be addressed during execution to avoid shipping incomplete features.
