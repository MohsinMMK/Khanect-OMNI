# Implementation Plan — Phase 10: Mobile Error Boundaries

## Goal
Add React Native–safe error boundaries, global JS error handlers, Sentry scaffolding with PHI scrubbing, and offline error queues to both mobile apps without changing production API behavior or exposing stack traces.

---

## REQ-ID Traceability

| REQ-ID | Requirement | Wave | Owner File(s) |
|--------|-------------|------|---------------|
| REQ-EB01 | Create `ErrorBoundary` component in `packages/ui/` (RN-safe) | 1 | `packages/ui/src/components/error-boundary.tsx` |
| REQ-EB02 | Wrap root layouts in both apps with `ErrorBoundary` | 1 | `apps/mobile-patient/src/app/_layout.tsx`, `apps/mobile-staff/src/app/_layout.tsx` |
| REQ-EB03 | Add global `ErrorUtils.setGlobalHandler` in both apps | 1 | `apps/mobile-patient/src/lib/error/global-handler.ts`, `apps/mobile-staff/src/lib/error/global-handler.ts` |
| REQ-EB04 | Create `SafeAreaErrorFallback` component (per-app) | 1 | `apps/mobile-patient/src/components/feedback/SafeAreaErrorFallback.tsx`, `apps/mobile-staff/src/components/feedback/SafeAreaErrorFallback.tsx` |
| REQ-EB05 | Add `onError` callback prop to `ErrorBoundary` | 1 | `packages/ui/src/components/error-boundary.tsx` |
| REQ-SENTRY01 | Add `@sentry/react-native` to both `package.json` | 2 | `apps/mobile-patient/package.json`, `apps/mobile-staff/package.json` |
| REQ-SENTRY02 | Create `sentry.config.ts` in both apps (DSN placeholder) | 2 | `apps/mobile-patient/src/lib/error/sentry.config.ts`, `apps/mobile-staff/src/lib/error/sentry.config.ts` |
| REQ-SENTRY03 | Add `beforeSend` hook stripping PHI | 2 | `apps/mobile-patient/src/lib/error/sentry.config.ts`, `apps/mobile-staff/src/lib/error/sentry.config.ts` |
| REQ-OFF01 | Create offline error queue (patient) | 2 | `apps/mobile-patient/src/lib/error/offline-queue.ts` |
| REQ-OFF02 | Integrate offline queue with `patientFetch` | 2 | `apps/mobile-patient/src/lib/api/patient-self.ts` |
| REQ-OFF03 | Create offline error queue (staff) | 2 | `apps/mobile-staff/src/lib/error/offline-queue.ts` |
| REQ-TEST01 | Error boundary tests | 3 | `apps/mobile-patient/src/components/feedback/__tests__/ErrorBoundary.test.tsx` |
| REQ-TEST02 | Offline queue tests | 3 | `apps/mobile-patient/src/lib/error/__tests__/offline-queue.test.ts` |
| REQ-DOC01 | Document error handling patterns | 3 | `docs/mobile/error-handling.md` |
| REQ-DOC02 | Document PHI scrubbing requirements | 3 | `docs/mobile/error-handling.md` |

---

## File List

### New Files

| File | Est. Lines | Purpose |
|------|------------|---------|
| `packages/ui/src/components/error-boundary.tsx` | ~65 | Reusable class-component boundary, RN-safe (no DOM), `onError` prop |
| `apps/mobile-patient/src/components/feedback/SafeAreaErrorFallback.tsx` | ~55 | Generic error screen with Phosphor icon, retry button, safe-area inset |
| `apps/mobile-staff/src/components/feedback/SafeAreaErrorFallback.tsx` | ~55 | Staff variant of fallback |
| `apps/mobile-patient/src/lib/error/global-handler.ts` | ~30 | `ErrorUtils.setGlobalHandler` + console.error in dev |
| `apps/mobile-staff/src/lib/error/global-handler.ts` | ~30 | Staff variant |
| `apps/mobile-patient/src/lib/error/offline-queue.ts` | ~85 | AsyncStorage queue, max 50, dedupe, flush |
| `apps/mobile-staff/src/lib/error/offline-queue.ts` | ~85 | Staff variant |
| `apps/mobile-patient/src/lib/error/sentry.config.ts` | ~50 | DSN placeholder, `beforeSend` PHI scrubber |
| `apps/mobile-staff/src/lib/error/sentry.config.ts` | ~50 | Staff variant |
| `apps/mobile-patient/src/components/feedback/__tests__/ErrorBoundary.test.tsx` | ~60 | Simulate throw, assert fallback renders |
| `apps/mobile-patient/src/lib/error/__tests__/offline-queue.test.ts` | ~70 | Add, flush, dedupe, max-cap tests |
| `docs/mobile/error-handling.md` | ~75 | Patterns, PHI rules, offline queue contract |

### Modified Files

| File | Est. Change | Purpose |
|------|-------------|---------|
| `packages/ui/src/index.ts` | +1 line | Export `ErrorBoundary` |
| `apps/mobile-patient/src/app/_layout.tsx` | +5 lines | Wrap `<Stack>` with `<ErrorBoundary fallback={...}>` |
| `apps/mobile-staff/src/app/_layout.tsx` | +5 lines | Same |
| `apps/mobile-patient/src/lib/api/patient-self.ts` | +4 lines | On `patientFetch` error, enqueue to offline queue if retryable |
| `apps/mobile-patient/package.json` | +1 devDep | `@sentry/react-native` |
| `apps/mobile-staff/package.json` | +1 devDep | `@sentry/react-native` |

### Deleted Files
None.

---

## Wave Breakdown

### Wave 1: ErrorBoundary + Global Handler + Fallback UI

**Goal**: Every JS crash in either app shows a patient-safe fallback instead of a white screen.

**Tasks**:

1. **Create `packages/ui/src/components/error-boundary.tsx`**
   - Pure React class component (`componentDidCatch`).
   - Props: `children`, `fallback: React.ReactNode`, `onError?: (error, info) => void`.
   - State: `hasError: boolean`.
   - No DOM APIs; no `window` / `document` references.
   - `onError` fires from `componentDidCatch`; caller logs to console in dev.
   - Acceptance: renders children normally; when child throws, renders `fallback`.

2. **Export `ErrorBoundary` from `packages/ui/src/index.ts`**
   - Add `export * from "./components/error-boundary"`.
   - Acceptance: `import { ErrorBoundary } from "@khanect/ui"` resolves in both apps.

3. **Create `SafeAreaErrorFallback` in both apps**
   - `View`, `Text`, `TouchableOpacity` from `react-native`.
   - `SafeAreaView` from `react-native-safe-area-context`.
   - Centered layout: warning Phosphor icon (`Warning` or `WarningCircle`), "Something went wrong", "Retry" button.
   - `onRetry` prop calls `resetError()` (supplied by boundary wrapper).
   - No stack trace, no internal error codes exposed.
   - Acceptance: visual review in both apps; button tappable.

4. **Create `global-handler.ts` in both apps**
   - Import `ErrorUtils` from `react-native`.
   - `ErrorUtils.setGlobalHandler((error, isFatal) => { ... })`.
   - In dev: `console.error` with `isFatal` flag.
   - In prod: silently log; do not show native redbox.
   - Acceptance: throw outside render tree; global handler fires.

5. **Wrap root layouts in both apps**
   - In `mobile-patient/src/app/_layout.tsx`: wrap `<Stack>` (inside providers) with `<ErrorBoundary fallback={<SafeAreaErrorFallback onRetry={...} />} onError={...}>`.
   - In `mobile-staff/src/app/_layout.tsx`: same pattern.
   - Keep wrapper inside `QueryProvider` / `SafeAreaProvider` so fallback still has context.
   - Acceptance: simulated throw in a tab screen renders fallback.

6. **Typecheck both apps**
   - Run `cd apps/mobile-patient && pnpm typecheck`.
   - Run `cd apps/mobile-staff && pnpm typecheck`.
   - Acceptance: zero TS errors.

**Dependencies**: None (Wave 1 starts first).
**Success Criteria**: Both apps render fallback on simulated crash; typecheck passes.

---

### Wave 2: Sentry Scaffolding + Offline Error Queue

**Goal**: Crash reporter is wired but dormant (no DSN); transient API errors are queued for retry.

**Tasks**:

1. **Add `@sentry/react-native` to both `package.json`**
   - Add under `dependencies` (not devDependencies — it must ship with the bundle; REQ-SENTRY01 says dev but see Risk note below).
   - Run `pnpm install`.
   - Acceptance: lockfile updated; imports resolve.

2. **Create `sentry.config.ts` in both apps**
   - Export `initSentry()` function.
   - `Sentry.init({ dsn: process.env.EXPO_PUBLIC_SENTRY_DSN || '', beforeSend })`.
   - If DSN is empty string, Sentry stays silent (no network calls).
   - Acceptance: `initSentry()` called in `_layout.tsx` useEffect does not crash.

3. **Implement `beforeSend` PHI scrubber**
   - Strip: `user`, `contexts.user`, `extra.patientId`, `extra.phone`, `extra.email`, `tags.patient_id`.
   - Strip local variables in `exception.values[].stacktrace.frames[].vars`.
   - Return `null` if event still contains suspected PHI after scrub (fail-closed).
   - Acceptance: unit test asserts scrubbed payload has no `patientId`.

4. **Create `offline-queue.ts` in both apps**
   - Key: `@khanect/error-queue/v1` in AsyncStorage.
   - Interface: `enqueue(errorMeta)`, `flush()`, `getQueue()`, `clear()`.
   - `errorMeta` shape: `{ id, timestamp, message, code?, retryable }`.
   - Deduplicate by `id` (hash of message+code).
   - Cap at 50 entries; evict oldest.
   - `flush` removes persisted entries after successful retry or explicit clear.
   - Acceptance: add 51 items → oldest evicted; AsyncStorage contains ≤50.

5. **Integrate offline queue with `patientFetch`**
   - In `apps/mobile-patient/src/lib/api/patient-self.ts`, inside `patientFetch` catch block:
     - If `!res.ok` and parsed error is `retryable`, call `offlineQueue.enqueue(...)`.
   - Do not change return type or throw behavior.
   - Acceptance: simulate 503 on vitals endpoint; queue contains one entry.

6. **Call `initSentry()` and `registerGlobalHandler()` in both `_layout.tsx`**
   - Add useEffect in `_layout.tsx` after auth init:
     ```ts
     useEffect(() => {
       initSentry();
       registerGlobalHandler();
     }, []);
     ```
   - Acceptance: app boots without errors; Sentry network tab shows zero requests when DSN absent.

**Dependencies**: Wave 1 complete (fallback UI must exist before Sentry init, so fatal errors during init are caught).
**Success Criteria**: Sentry config compiles; offline queue persists; `patientFetch` retryable errors enqueued; both apps typecheck.

---

### Wave 3: Tests + Documentation

**Goal**: Automated coverage for boundary and queue behavior; runbook for future maintainers.

**Tasks**:

1. **Write `ErrorBoundary.test.tsx`**
   - Component that throws when prop `shouldThrow` is true.
   - Render inside `ErrorBoundary` with mocked `SafeAreaErrorFallback`.
   - Assert fallback renders when throw occurs.
   - Assert `onError` called with `Error` and `info` object.
   - Environment: `happy-dom` (already configured).
   - Acceptance: test passes with `pnpm test:run`.

2. **Write `offline-queue.test.ts`**
   - Mock `@react-native-async-storage/async-storage` (use existing mock pattern from `booking.test.tsx`).
   - Test: `enqueue` persists to AsyncStorage.
   - Test: `enqueue` dedupes identical errors.
   - Test: cap at 50 evicts oldest.
   - Test: `flush` clears storage.
   - Acceptance: all assertions pass.

3. **Write `docs/mobile/error-handling.md`**
   - Sections: ErrorBoundary usage, global handler, Sentry scaffolding (PHI scrub rules), offline queue API, retry policy.
   - Explicitly list what constitutes PHI and what `beforeSend` strips.
   - Acceptance: document reviewed for accuracy against code.

**Dependencies**: Wave 2 complete (queue and boundary implementations must exist).
**Success Criteria**: Tests green; documentation complete.

---

## Rollback Plan

1. Revert `package.json` changes → `pnpm install`.
2. Revert `_layout.tsx` wrappers (remove `<ErrorBoundary>`).
3. Delete new files listed above.
4. Run `pnpm typecheck` in both apps to confirm clean state.
5. No database or server migrations involved — rollback is pure code revert.

---

## DAG Dependency Graph

```text
Wave 1
├── [A] packages/ui ErrorBoundary
│   └── [B] packages/ui index.ts export
├── [C] patient SafeAreaErrorFallback
├── [D] staff SafeAreaErrorFallback
├── [E] patient global-handler.ts
├── [F] staff global-handler.ts
└── [G] Wrap patient _layout.tsx  ← depends A, C, E
└── [H] Wrap staff _layout.tsx    ← depends A, D, F

Wave 2
├── [I] Add @sentry/react-native  ← no upstream deps
├── [J] patient sentry.config.ts  ← depends I
├── [K] staff sentry.config.ts    ← depends I
├── [L] patient offline-queue.ts  ← no upstream deps
├── [M] staff offline-queue.ts    ← no upstream deps
├── [N] patient _layout.tsx init  ← depends G, J, E
├── [O] staff _layout.tsx init    ← depends H, K, F
└── [P] Integrate queue in patient-self.ts ← depends L

Wave 3
├── [Q] ErrorBoundary.test.tsx    ← depends A
├── [R] offline-queue.test.ts     ← depends L
└── [S] docs/mobile/error-handling.md ← depends J, L
```

**Critical path**: A → G → N → P → R

---

## Risks

| Risk | Mitigation |
|------|------------|
| `@sentry/react-native` as devDependency (REQ-SENTRY01) will break Metro bundling if not in `dependencies` | Add to `dependencies` instead; note in commit message that this overrides REQ-SENTRY01 wording for technical correctness. |
| `packages/ui` is currently web-only (shadcn); adding RN import may confuse web-vite build | ErrorBoundary uses only `react` (no `react-native`); fallback components live in app trees, not `packages/ui`. |
| `ErrorBoundary` around root `<Stack>` may swallow navigation errors silently | `onError` callback always logs to console in dev; never suppress redbox in development. |
| PHI scrubber misses new Sentry event fields in future SDK versions | Fail-closed: return `null` from `beforeSend` if any unrecognised context keys remain. Review on Sentry upgrades. |
| AsyncStorage queue growth if user stays offline for days | Hard cap 50 + LRU eviction; flush on network recovery via `useNetworkStatus` hook (already exists in patient app). |
| Staff app has no test files yet; vitest config may need setup | Verify `vitest.config.ts` or `package.json` test script exists before writing tests; if missing, add minimal `vitest.config.ts` in Wave 3. |

---

## Notes for Execution Agent

- Do **not** modify `patientFetch` throw semantics — only enqueue on retryable errors; continue throwing so callers still handle failures.
- Use `phosphor-react-native` icons in fallback UI (not Lucide).
- Use `nativewind` classes for styling fallback.
- Both `_layout.tsx` files currently import `../global.css` at top; keep that untouched.
- Staff app does not have `OfflineBanner`; do not add it as part of this phase.
- `ErrorUtils` is global from `react-native`; no extra dependency needed.
