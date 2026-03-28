# Phase 32: Mobile Data Alignment - Research

**Researched:** 2026-03-28
**Domain:** Expo mobile apps, shared TanStack Query data layer, mobile tRPC transport, WatermelonDB / AsyncStorage coexistence
**Confidence:** HIGH

---

<user_constraints>
## Locked Decisions

- Wire only the mobile-backed shared domains that actually exist today: `tenant`, `schedule`, `patients`, `billing.summary`, `compliance.summary`, `tasks`, `wards`, `alerts`
- Keep WatermelonDB / AsyncStorage for durable offline writes and TanStack Query for online read cache
- Add new contracts for `tasks`, `wards`, and `alerts`
- Extend shared patient, billing, and compliance contracts where the current mobile responses are richer than the web-first contract surface
- Migrate read paths domain-by-domain and keep device-specific / write-specific helpers isolated when needed
- Leave barcode scan, patient clinical summary, notifications, and storage-backend unification out of scope
</user_constraints>

<phase_requirements>
## Phase Requirement

| ID | Description | Research Support |
|----|-------------|------------------|
| ALIGN-01 | Shared data access aligns web and mobile clients | The mobile contract router and the existing `createMobileRuntime()` factory already provide the seam; the missing work is contract coverage, runtime wiring, and app-side adoption |
</phase_requirements>

---

## Summary

Phase 32 should be treated as a mobile-read alignment phase, not a full transport-parity phase. The repo already has the right structural seams: shared query keys and hooks live in `@khanect/data-layer`, both mobile apps already mount a shared query client, and the staff schedule screen already proves the pattern on mobile. The gaps are concrete:

- `createMobileRuntime()` still returns stubs for most namespaces
- the shared patient contract is too shallow for the staff chart screen
- billing and compliance only expose web-first list contracts, while mobile uses summary responses
- tasks, wards, and alerts have mobile endpoints but no shared contracts or hooks
- both mobile apps still keep broad read wrappers in `src/lib/api.ts`

The earlier draft also overstated scope. There is no `mobile.staff.list` endpoint in `packages/api-client/src/mobile-contract.ts`, so mobile cannot honestly wire the existing `DataLayerRuntime.staff` namespace. The plan should instead wire the real mobile-backed namespaces and leave unsupported ones as explicit stubs.

The clean execution split is:

1. foundation in `@khanect/data-layer`
2. runtime wiring and reusable mobile query-client access
3. patient app migration
4. staff app migration plus sync/query invalidation
5. verification and closeout

---

## Verified Findings

### 1. The Mobile Transport Surface Is Asymmetric

Confirmed in `packages/api-client/src/mobile-contract.ts`:
- present: `mobile.tasks`, `mobile.patients`, `mobile.wards`, `mobile.alerts`, `mobile.scan`, `mobile.compliance.summary`, `mobile.schedule.events`
- absent: `mobile.staff`

**Planning implication:** mobile can support patients, tasks, wards, alerts, billing summary, and compliance summary, but not `staff.list`.

### 2. Patient Detail Contract Is Under-Specified for Staff Mobile

Confirmed in:
- `packages/data-layer/src/contracts/patients.ts`
- `apps/mobile-staff/src/lib/api.ts`
- `apps/mobile-staff/src/app/patient/[id].tsx`

The shared `PatientDetailSchema` only covers `address` and `emergency_contact`, while the staff chart screen needs:
- `blood_group`
- `allergies`
- `appointments[]`
- `tasks[]`
- `currentBed`
- separate emergency contact fields from the mobile response

**Planning implication:** patient contracts must be extended in the foundation wave, not deferred.

### 3. Billing and Compliance Need Summary Variants

Confirmed in:
- `packages/data-layer/src/contracts/billing.ts`
- `packages/data-layer/src/contracts/compliance.ts`
- `apps/mobile-patient/src/lib/billing/service.ts`
- `apps/mobile-patient/src/lib/compliance/service.ts`

The shared contracts currently expose:
- `BillingRecord[]`
- `ComplianceItem[]`

Patient mobile actually consumes:
- billing summary with invoices, payments, balances, and narrative strings
- compliance summary with nested consent / DPDP / ABDM sections

**Planning implication:** add `summary()` methods and matching schemas/hooks instead of trying to force mobile onto the list contracts.

### 4. Shared Hooks Are Mixed Today

Confirmed in:
- `packages/data-layer/src/schedule/hooks.ts`
- `packages/data-layer/src/patients/hooks.ts`
- `packages/data-layer/src/billing/hooks.ts`
- `packages/data-layer/src/compliance/hooks.ts`

Schedule uses `useQuery`, while patients/billing/compliance already use `useSuspenseQuery`.

**Planning implication:** migrated patient/staff screens need route-local loading/error wrappers wherever they adopt suspense-based hooks.

### 5. Query Client Reuse Is Missing

Confirmed in both mobile `QueryProvider.tsx` files.

The current pattern is:
- `const [queryClient] = useState(() => createDataLayerQueryClient())`

That makes sync-worker invalidation awkward because the client is not exported outside React.

**Planning implication:** add a small module-level query-client singleton per app and make the providers consume it.

### 6. The Staff Recursive Cache Bug Lives in a Legacy Read Path

Confirmed in `apps/mobile-staff/src/lib/api.ts`.

`setCachedPatient()` currently calls itself recursively instead of mutating the map.

**Planning implication:** the bug should be closed during the staff patient-detail migration wave by deleting or rewriting that helper as part of the legacy read-path removal.

### 7. Test Tooling Is More Limited Than the Draft Assumed

Confirmed in:
- `apps/mobile-patient/package.json`
- `apps/mobile-staff/package.json`
- `apps/mobile-patient/vitest.config.ts`
- `apps/mobile-staff/vitest.config.ts`

Both mobile apps use `vitest`, not `jest`, and there is no installed React Native render-test package.

**Planning implication:** verification should lean on:
- shared contract/runtime unit tests
- app `typecheck`
- existing mobile `vitest` suites
- targeted manual smoke where UI rendering behavior matters

---

## Recommended Architecture

### Foundation Wave
- add `contracts/tasks.ts`, `contracts/wards.ts`, `contracts/alerts.ts`
- extend `contracts/patients.ts` for the mobile detail fields
- extend `contracts/billing.ts` and `contracts/compliance.ts` with summary schemas
- extend query keys, query options, hooks, and runtime types

### Runtime Wave
- make `createMobileRuntime()` accept optional deps for patients, billing summary, compliance summary, tasks, wards, alerts
- map transport responses into shared contract shapes
- keep unsupported namespaces as explicit stubs
- expose `queryClient` singleton modules for both mobile apps

### Patient App Wave
- migrate `billing.tsx` to `useBillingSummaryQuery`
- migrate `compliance.tsx` to `useComplianceSummaryQuery`
- remove the dedicated billing/compliance service wrappers
- leave patient schedule, clinical summary, notifications, and booking flow outside this phase

### Staff App Wave
- migrate rounds, tasks, alerts, and patient chart to shared hooks
- update WatermelonDB repositories to import shared contract types instead of `../../lib/api`
- keep task write helpers focused on the offline sync path
- invalidate shared query keys after sync completion and task write success

---

## Pitfalls To Avoid

- Do not plan around `mobile.staff.list`; it does not exist.
- Do not migrate the staff chart until the shared patient detail contract is extended.
- Do not replace WatermelonDB / AsyncStorage with TanStack Query persistence.
- Do not promise route-component render tests that the repo cannot currently run.
- Do not keep both new-hook and old-read-wrapper paths alive longer than necessary after a domain migrates.

---

## Validation Architecture

| Area | Command |
|------|---------|
| Data-layer unit/type checks | `pnpm --filter @khanect/data-layer run typecheck` and `pnpm --filter @khanect/data-layer exec vitest run` |
| Patient mobile | `pnpm --filter @khanect/mobile-patient run typecheck` and `pnpm --filter @khanect/mobile-patient run test:run` |
| Staff mobile | `pnpm --filter @khanect/mobile-staff run typecheck` and `pnpm --filter @khanect/mobile-staff run test:run` |

Manual smoke remains necessary for:
- suspense/loading shells on Expo routes
- pull-to-refresh behavior after hook migration
- task/alert refresh after optimistic write or sync replay

---

## Sources

### Primary
- `packages/api-client/src/mobile-contract.ts`
- `packages/data-layer/src/runtime/create-mobile-runtime.ts`
- `packages/data-layer/src/runtime/types.ts`
- `packages/data-layer/src/contracts/patients.ts`
- `packages/data-layer/src/contracts/billing.ts`
- `packages/data-layer/src/contracts/compliance.ts`
- `apps/mobile-patient/src/app/billing.tsx`
- `apps/mobile-patient/src/app/compliance.tsx`
- `apps/mobile-patient/src/lib/api.ts`
- `apps/mobile-patient/src/lib/billing/service.ts`
- `apps/mobile-patient/src/lib/compliance/service.ts`
- `apps/mobile-staff/src/app/(tabs)/index.tsx`
- `apps/mobile-staff/src/app/(tabs)/tasks.tsx`
- `apps/mobile-staff/src/app/(tabs)/alerts.tsx`
- `apps/mobile-staff/src/app/patient/[id].tsx`
- `apps/mobile-staff/src/lib/api.ts`
- `apps/mobile-staff/src/components/providers/QueryProvider.tsx`
- `apps/mobile-patient/src/components/providers/QueryProvider.tsx`

### Confidence Notes
- Transport/runtime facts: HIGH
- Contract mismatch assessment: HIGH
- Test tooling constraints: HIGH
- Manual-smoke requirements: MEDIUM

---

**Research date:** 2026-03-28
**Valid until:** 2026-04-28
