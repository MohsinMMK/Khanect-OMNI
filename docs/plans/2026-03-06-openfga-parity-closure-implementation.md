# OpenFGA Parity Closure Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Close the highest-risk OpenFGA caller-to-policy mismatches without changing production to `enforce`.

**Architecture:** Keep the active tRPC and service surfaces aligned by sharing schedule authorization helpers and role sets, extend booking semantics only where the patient app already depends on them, and narrow docs to the routes the code actually protects. Resolve parity gaps with the smallest repo-owned changes that reduce false denies rather than widening product scope blindly.

**Tech Stack:** Next.js 16, tRPC, Vitest, TypeScript, OpenFGA adapter, repo planning docs

---

### Task 1: Close schedule parity in code

**Files:**
- Create: `apps/web/src/lib/schedule/authorization.ts`
- Test: `apps/web/src/lib/schedule/authorization.test.ts`
- Modify: `apps/web/src/server/trpc/routers/mobile.ts`
- Modify: `apps/web/src/server/trpc/routers/schedule.ts`
- Modify: `apps/web/src/lib/mobile/schedule/service.ts`
- Modify: `apps/web/src/lib/schedule/handlers.ts`
- Modify: `apps/web/src/lib/schedule/mobile-handlers.ts`
- Modify: `apps/web/src/lib/auth/openfga.ts`
- Modify: `apps/web/src/lib/auth/openfga.test.ts`

**Step 1: Write the failing tests**

- Add a unit test proving mobile schedule mutation roles exclude fulfillment/facilities while view roles still include them.
- Add a unit test proving appointment authorization context loads `patientId`, `isPatientSelf`, and `isAssignedProvider`.
- Add a unit test proving patient self-booking uses a patient-scoped OpenFGA tuple instead of the tenant booking tuple.

**Step 2: Run the focused tests to verify they fail**

Run:

```bash
pnpm --dir apps/web run test:run src/lib/schedule/authorization.test.ts src/lib/auth/openfga.test.ts
```

Expected:
- failing assertions for the new role/context expectations
- or missing-module failures until the helper file exists

**Step 3: Write the minimal implementation**

- Add shared schedule authorization helpers:
  - `MOBILE_SCHEDULE_VIEW_ROLES`
  - `MOBILE_SCHEDULE_MUTATION_ROLES`
  - `getAppointmentAuthorizationContext(...)`
- Update active routers and secondary handlers to use those helpers.
- Update `authorizeAccess()` booking tuple selection so patient self-booking targets a patient-scoped booking relation.

**Step 4: Run focused verification**

Run:

```bash
pnpm --dir apps/web run test:run src/lib/schedule/authorization.test.ts src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts
pnpm --dir apps/web run typecheck
```

Expected:
- all targeted tests pass
- web typecheck passes

### Task 2: Close coverage drift and rollout docs

**Files:**
- Modify: `docs/security/openfga-rbac-abac-implementation.md`
- Modify: `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- Modify: `.planning/phases/02-openfga-enforce-rollout/02-1-AUTHORIZATION-MATRIX.md`
- Modify: `.planning/codebase/CONCERNS.md`
- Modify: `.planning/STATE.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-RESEARCH.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-1-PLAN.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-2-PLAN.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-3-PLAN.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-1-SUMMARY.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-2-SUMMARY.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-3-SUMMARY.md`
- Create: `.planning/phases/05-openfga-parity-closure/05-VERIFICATION.md`

**Step 1: Update the docs to match the final code**

- Make the security doc explicit about:
  - patient self-booking support
  - schedule mutation role narrowing
  - upload status remaining outside or inside OpenFGA, whichever the code actually does
  - scan lookup staying tenant-scoped if unchanged
- Update the Phase 2 matrix and checklist so resolved blockers are marked as resolved and remaining blockers are narrowed to actual business decisions.

**Step 2: Write the Phase 5 planning artifacts**

- Record the implementation research, plan stubs, execution summaries, and verification note.

**Step 3: Run final verification**

Run:

```bash
pnpm --dir apps/web run test:run src/lib/schedule/authorization.test.ts src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts
pnpm --dir apps/web run typecheck
git diff --check
```

Expected:
- all focused tests pass
- typecheck passes
- no diff check failures
