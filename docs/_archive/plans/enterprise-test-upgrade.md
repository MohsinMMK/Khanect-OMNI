# Enterprise Test Upgrade

> Plan and design for upgrading the test suite to enterprise standards.


---

## Source: 2026-04-20-enterprise-test-upgrade.md

# Enterprise Test Upgrade Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix backend compilation, bootstrap E2E testing, and systematically close critical test gaps across 4 sprints.

**Architecture:** Parallel tracks within 2-week sprint gates. Backend fix is Sprint 1 hard dependency. E2E uses Playwright with Supabase-backed fixtures. Backend uses Encore co-located tests. Mobile uses Jest + Maestro (local-only).

**Tech Stack:** Playwright, Vitest (vite-plus/test), Encore.go, Maestro, @axe-core/playwright, Supabase JS client

---

## Sprint 1: Foundation + Security (Weeks 1â€“2)

### Task 1: Diagnose Backend Compile Error

**Files:**
- Read: `services/backend/referrals/types.go`
- Read: `services/backend/reports/types.go`

**Step 1: Inspect the failing types**

```bash
cd services/backend
go build ./...
```

Expected: FAIL with `unsupported schema type schema.InterfaceType` at `referrals/types.go:40` and `reports/types.go:56`.

**Step 2: Read the specific lines**

Read `services/backend/referrals/types.go` around line 40. Note the field using `map[string]any`.
Read `services/backend/reports/types.go` around line 56. Note the field using `map[string]any`.

**Step 3: Commit diagnostic notes**

```bash
git add -A
git commit -m "chore(tests): diagnose encore schema compile error in referrals/reports"
```

---

### Task 2: Fix `referrals/types.go` â€” Replace `map[string]any`

**Files:**
- Modify: `services/backend/referrals/types.go`

**Step 1: Understand the field usage**

Search for all references to the `map[string]any` field in the referrals service:

```bash
cd services/backend
grep -rn "MedicalSummary" referrals/ --include="*.go"
```

**Step 2: Define a replacement struct**

If `MedicalSummary` is used as a free-form JSON object, replace `map[string]any` with `json.RawMessage`:

```go
import "encoding/json"

type Referral struct {
    // ... existing fields ...
    MedicalSummary json.RawMessage `json:"medical_summary,omitempty"`
}
```

If it has a known structure, define the struct explicitly:

```go
type MedicalSummary struct {
    Diagnosis   string   `json:"diagnosis,omitempty"`
    Symptoms    []string `json:"symptoms,omitempty"`
    Notes       string   `json:"notes,omitempty"`
}

type Referral struct {
    // ... existing fields ...
    MedicalSummary *MedicalSummary `json:"medical_summary,omitempty"`
}
```

**Step 3: Update all usages**

Find every place that assigns to or reads from the old `map[string]any` field and update to use the new type.

**Step 4: Verify compile**

```bash
cd services/backend
encore check --tests
```

Expected: PASS (no schema errors)

**Step 5: Commit**

```bash
git add services/backend/referrals/
git commit -m "fix(referrals): replace map[string]any with json.RawMessage for Encore schema compat"
```

---

### Task 3: Fix `reports/types.go` â€” Replace `map[string]any`

**Files:**
- Modify: `services/backend/reports/types.go`

**Step 1â€“4:** Same pattern as Task 2. Inspect field usage, choose replacement type (`json.RawMessage` or explicit struct), update all references, verify with `encore check --tests`.

**Step 5: Commit**

```bash
git add services/backend/reports/
git commit -m "fix(reports): replace map[string]any with json.RawMessage for Encore schema compat"
```

---

### Task 4: Verify Full Backend Test Suite

**Files:**
- All `services/backend/*_test.go`

**Step 1: Run all backend tests**

```bash
cd services/backend
encore test ./...
```

Expected: All 65+ test files compile and run. Some tests may fail (pre-existing issues) but NONE should fail with schema/compile errors.

**Step 2: Document any remaining failures**

If tests fail for non-schema reasons, log them in a comment block below this task for Sprint 4 cleanup.

**Step 3: Commit**

```bash
git add -A
git commit -m "test(backend): verify encore test suite compiles and runs after schema fix"
```

---

### Task 5: Update CI to Run `encore check --tests` Unconditionally

**Files:**
- Modify: `.github/workflows/ci.yaml`

**Step 1: Read current backend job**

Lines 153â€“155 currently run `encore check --tests` but the job is gated behind `needs.changes.outputs.backend == 'true'`. The compile check should ALWAYS run if backend files exist in the PR, but the `encore test ./...` step can remain gated on `ENCORE_AUTH_KEY`.

Actually, looking at the workflow more carefully:
- The `backend` job itself is gated on `needs.changes.outputs.backend == 'true'`
- Within the job, `encore check --tests` runs unconditionally
- `encore test ./...` is gated on `ENCORE_AUTH_KEY`

This is already correct. The issue is that if `ENCORE_AUTH_KEY` is missing, tests are skipped. We want the compile check to fail the PR if the backend doesn't compile.

The current workflow already does this â€” `encore check --tests` runs before the key check. So no change needed here.

**Step 2: Verify by reading the workflow**

```bash
cat .github/workflows/ci.yaml | grep -A5 -B5 "encore check"
```

**Step 3: If no change needed, skip commit. If change needed, apply and commit.**

---

### Task 6: Bootstrap Playwright E2E

**Files:**
- Read: `apps/web-vite/playwright.config.ts`
- Verify: `apps/web-vite/e2e/` exists

**Step 1: Verify Playwright is installed**

```bash
cd apps/web-vite
pnpm exec playwright --version
```

Expected: Version output (e.g., `1.49.0`)

**Step 2: Verify config exists**

```bash
cat playwright.config.ts
```

If missing or broken, create a minimal working config:

```typescript
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "pnpm exec vp dev --host 127.0.0.1 --port 3000",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
  },
});
```

**Step 3: Create E2E directory structure**

```bash
cd apps/web-vite
mkdir -p e2e/fixtures e2e/utils e2e/auth e2e/patient e2e/staff e2e/tenant e2e/security
```

**Step 4: Commit**

```bash
git add apps/web-vite/playwright.config.ts apps/web-vite/e2e/
git commit -m "test(e2e): bootstrap Playwright directory structure and config"
```

---

### Task 7: Create E2E Auth Fixtures

**Files:**
- Create: `apps/web-vite/e2e/fixtures/auth.ts`

**Step 1: Write the auth fixture**

```typescript
import { Page } from "@playwright/test";

/**
 * Directly injects a Supabase session into browser storage.
 * Faster than UI login for every test.
 */
export async function loginAs(
  page: Page,
  role: "admin" | "provider" | "staff" | "patient",
  tenantId: string
): Promise<void> {
  // This will be implemented once we understand the Supabase session shape
  // For now, stub with UI-based login fallback
  await page.goto("/login");
  await page.getByTestId("login-email").fill(`test-${role}@example.com`);
  await page.getByTestId("login-password").fill("test-password-123");
  await page.getByTestId("login-submit").click();
  await page.waitForURL("**/dashboard");
}

export async function logout(page: Page): Promise<void> {
  await page.getByTestId("logout-button").click();
  await page.waitForURL("/login");
}
```

**Step 2: Commit**

```bash
git add apps/web-vite/e2e/fixtures/auth.ts
git commit -m "test(e2e): add auth fixture with loginAs/logout helpers"
```

---

### Task 8: Create Tenant Factory

**Files:**
- Create: `apps/web-vite/e2e/utils/tenant-factory.ts`

**Step 1: Write the tenant factory**

```typescript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "http://localhost:54321";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const adminClient = createClient(supabaseUrl, supabaseServiceKey);

export function generateTestTenantId(): string {
  return `test-tenant-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function createTestTenant(tenantId: string, name: string): Promise<void> {
  await adminClient.from("tenants").insert({ id: tenantId, name }).throwOnError();
}

export async function cleanupTestTenant(tenantId: string): Promise<void> {
  // Delete in dependency order
  await adminClient.from("audit_logs").delete().eq("tenant_id", tenantId);
  await adminClient.from("appointments").delete().eq("tenant_id", tenantId);
  await adminClient.from("patients").delete().eq("tenant_id", tenantId);
  await adminClient.from("profiles").delete().eq("tenant_id", tenantId);
  await adminClient.from("tenants").delete().eq("id", tenantId);
}
```

**Step 2: Commit**

```bash
git add apps/web-vite/e2e/utils/tenant-factory.ts
git commit -m "test(e2e): add tenant factory for isolated test data"
```

---

### Task 9: Write E2E Tenant Isolation Spec

**Files:**
- Create: `apps/web-vite/e2e/tenant/isolation.spec.ts`

**Step 1: Write the test**

```typescript
import { test, expect } from "@playwright/test";
import { loginAs } from "../fixtures/auth";
import { generateTestTenantId, createTestTenant, cleanupTestTenant } from "../utils/tenant-factory";

test.describe("Tenant Isolation", () => {
  const tenantA = generateTestTenantId();
  const tenantB = generateTestTenantId();

  test.beforeAll(async () => {
    await createTestTenant(tenantA, "Hospital A");
    await createTestTenant(tenantB, "Hospital B");
  });

  test.afterAll(async () => {
    await cleanupTestTenant(tenantA);
    await cleanupTestTenant(tenantB);
  });

  test("admin from tenant A cannot see patients from tenant B", async ({ page }) => {
    await loginAs(page, "admin", tenantA);
    await page.goto("/patients");
    // TODO: Seed patient in tenantB, assert not visible
  });

  test("URL manipulation with cross-tenant ID returns 403", async ({ page }) => {
    await loginAs(page, "admin", tenantA);
    // TODO: Navigate to patient URL with tenantB patient ID
    // await page.goto(`/patients/${tenantBPatientId}`);
    // await expect(page.getByText("Forbidden")).toBeVisible();
  });
});
```

**Step 2: Commit**

```bash
git add apps/web-vite/e2e/tenant/isolation.spec.ts
git commit -m "test(e2e): add tenant isolation spec (WIP - needs seed data)"
```

---

### Task 10: Write E2E Login Flow Spec

**Files:**
- Create: `apps/web-vite/e2e/auth/login-flow.spec.ts`

**Step 1: Write the test**

```typescript
import { test, expect } from "@playwright/test";

test.describe("Login Flow", () => {
  test("successful login redirects to dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByTestId("login-email").fill("test-admin@example.com");
    await page.getByTestId("login-password").fill("test-password-123");
    await page.getByTestId("login-submit").click();
    await expect(page).toHaveURL(/.*dashboard.*/);
  });

  test("invalid credentials show error", async ({ page }) => {
    await page.goto("/login");
    await page.getByTestId("login-email").fill("wrong@example.com");
    await page.getByTestId("login-password").fill("wrong");
    await page.getByTestId("login-submit").click();
    await expect(page.getByText("Invalid credentials")).toBeVisible();
  });
});
```

**Step 2: Commit**

```bash
git add apps/web-vite/e2e/auth/login-flow.spec.ts
git commit -m "test(e2e): add login flow spec"
```

---

### Task 11: Write E2E Patient List Spec

**Files:**
- Create: `apps/web-vite/e2e/patient/patient-list.spec.ts`

**Step 1: Write the test**

```typescript
import { test, expect } from "@playwright/test";
import { loginAs } from "../fixtures/auth";

test.describe("Patient List", () => {
  test("displays patient table after login", async ({ page }) => {
    await loginAs(page, "admin", "test-tenant-default");
    await page.goto("/patients");
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByText("Patients")).toBeVisible();
  });

  test("search filters patients", async ({ page }) => {
    await loginAs(page, "admin", "test-tenant-default");
    await page.goto("/patients");
    await page.getByPlaceholder("Search patients...").fill("NonExistentName");
    await expect(page.getByText("No patients found")).toBeVisible();
  });
});
```

**Step 2: Commit**

```bash
git add apps/web-vite/e2e/patient/patient-list.spec.ts
git commit -m "test(e2e): add patient list spec"
```

---

### Task 12: Write E2E Admin Shell Spec

**Files:**
- Create: `apps/web-vite/e2e/dashboard/admin-shell.spec.ts`

**Step 1: Write the test**

```typescript
import { test, expect } from "@playwright/test";
import { loginAs } from "../fixtures/auth";

test.describe("Admin Shell", () => {
  test("renders sidebar with admin navigation", async ({ page }) => {
    await loginAs(page, "admin", "test-tenant-default");
    await page.goto("/dashboard");
    await expect(page.getByTestId("sidebar-admin")).toBeVisible();
    await expect(page.getByText("Dashboard")).toBeVisible();
    await expect(page.getByText("Patients")).toBeVisible();
    await expect(page.getByText("Billing")).toBeVisible();
  });

  test("provider sees provider-specific sidebar", async ({ page }) => {
    await loginAs(page, "provider", "test-tenant-default");
    await page.goto("/dashboard");
    await expect(page.getByTestId("sidebar-provider")).toBeVisible();
    await expect(page.getByText("My Patients")).toBeVisible();
  });
});
```

**Step 2: Commit**

```bash
git add apps/web-vite/e2e/dashboard/admin-shell.spec.ts
git commit -m "test(e2e): add admin shell navigation spec"
```

---

### Task 13: Write Security Tenant Boundary Spec

**Files:**
- Create: `apps/web-vite/e2e/security/tenant-boundary.spec.ts`

**Step 1: Write the test skeleton**

```typescript
import { test, expect } from "@playwright/test";
import { loginAs } from "../fixtures/auth";
import { generateTestTenantId, createTestTenant, cleanupTestTenant } from "../utils/tenant-factory";

test.describe("Tenant Boundary Security", () => {
  const tenantX = generateTestTenantId();
  const tenantY = generateTestTenantId();

  test.beforeAll(async () => {
    await createTestTenant(tenantX, "Hospital X");
    await createTestTenant(tenantY, "Hospital Y");
  });

  test.afterAll(async () => {
    await cleanupTestTenant(tenantX);
    await cleanupTestTenant(tenantY);
  });

  test("user cannot access patient from different tenant via URL", async ({ page }) => {
    await loginAs(page, "admin", tenantX);
    // TODO: create patient in tenantY, attempt access
  });

  test("API returns 403 for cross-tenant patient read", async ({ page }) => {
    // TODO: intercept API call, assert 403
  });

  test("admin break-glass access is audit-logged", async ({ page }) => {
    // TODO: trigger break-glass, verify audit log entry
  });

  test("RLS prevents direct Supabase query across tenants", async () => {
    // TODO: use supabase-client.ts to query cross-tenant, assert empty
  });

  test("patient self-access works within same tenant", async ({ page }) => {
    // TODO: patient user accesses own record
  });

  test("staff cannot escalate to admin routes", async ({ page }) => {
    await loginAs(page, "staff", tenantX);
    await page.goto("/admin/settings");
    await expect(page.getByText("Unauthorized")).toBeVisible();
  });

  test("provider cannot access billing admin", async ({ page }) => {
    await loginAs(page, "provider", tenantX);
    await page.goto("/admin/billing");
    await expect(page.getByText("Unauthorized")).toBeVisible();
  });

  test("unauthenticated user redirected to login", async ({ page }) => {
    await page.goto("/patients");
    await expect(page).toHaveURL(/.*login.*/);
  });

  test("expired session redirects to login", async ({ page }) => {
    // TODO: simulate expired token
  });

  test("tenant_id parameter manipulation is rejected", async ({ page }) => {
    await loginAs(page, "admin", tenantX);
    await page.goto("/patients?tenant_id=" + tenantY);
    // TODO: assert no cross-tenant data leak
  });
});
```

**Step 2: Commit**

```bash
git add apps/web-vite/e2e/security/tenant-boundary.spec.ts
git commit -m "test(e2e): add tenant boundary security spec (10 cases)"
```

---

### Task 14: Add data-testid Attributes to Key UI Elements

**Files:**
- Modify: `apps/web-vite/app/routes/_auth.login.tsx` (or equivalent login route)
- Modify: `apps/web-vite/app/components/shell/AdminSidebar.tsx` (or equivalent)
- Modify: `apps/web-vite/app/components/shell/LogoutButton.tsx`

**Step 1: Find login form elements and add test IDs**

Search for login form inputs and submit button. Add `data-testid` attributes.

**Step 2: Find sidebar navigation and add test IDs**

Add `data-testid="sidebar-admin"`, `data-testid="sidebar-provider"`, etc.

**Step 3: Find logout button and add test ID**

Add `data-testid="logout-button"`.

**Step 4: Commit**

```bash
git add apps/web-vite/app/
git commit -m "test(a11y): add data-testid attributes for E2E selectors"
```

---

### Task 15: Run E2E Tests Locally and Verify

**Step 1: Run the E2E suite**

```bash
cd apps/web-vite
pnpm exec playwright test
```

Expected: Some tests pass (login flow, shell nav). Tenant isolation tests may fail until seed data is wired up â€” that's OK for Sprint 1.

**Step 2: Generate HTML report**

```bash
pnpm exec playwright show-report
```

**Step 3: Commit any fixes**

Fix any obvious failures (missing selectors, wrong URLs), then commit.

---

## Sprint 2: Coverage + Contracts + A11y (Weeks 3â€“4)

### Task 16â€“20: Component Test Gaps

| Task | File to Create | Coverage |
|------|---------------|----------|
| 16 | `components/patient/modals/DeletePatientDialog.test.tsx` | Confirm, cancel, audit log trigger |
| 17 | `components/billing/InvoiceDetail.test.tsx` | Line items, GST display, total |
| 18 | `components/schedule/CalendarView.test.tsx` | Render, slot click, conflict state |
| 19 | `components/voice/ActiveCall.test.tsx` | Mute, hold, end call buttons |
| 20 | `components/compliance/AlertBanner.test.tsx` | Dismiss, escalate link |

Each task: write failing test â†’ implement minimal component fix if needed â†’ verify pass â†’ commit.

---

### Task 21â€“25: Backend Deep Coverage

| Task | Service | File | Tests |
|------|---------|------|-------|
| 21 | Billing | `billing/gst_calculation_test.go` | 5 GST rate tests (5%, 12%, 18%, 28%) |
| 22 | Inventory | `inventory/stock_adjust_test.go` | 4 tests (add, remove, alert threshold, reorder) |
| 23 | ABDM | `abdm/callback_error_test.go` | 4 tests (timeout, 500, malformed, retry) |
| 24 | Appointments | `appointments/double_booking_test.go` | 3 tests (same slot, diff doctor, cancellation) |
| 25 | Fulfillment | `fulfillment/queue_priority_test.go` | 3 tests (FIFO, priority bump, handoff) |

---

### Task 26â€“28: API Contract Tests

| Task | File | Validates |
|------|------|-----------|
| 26 | `packages/api-client/src/__tests__/contract/patient-schema.test.ts` | Zod schema round-trip with Go JSON |
| 27 | `packages/api-client/src/__tests__/contract/appointment-schema.test.ts` | Slot schema, status enum parity |
| 28 | `packages/api-client/src/__tests__/contract/billing-schema.test.ts` | GST rate enum, invoice line item |

---

### Task 29: A11y Baseline Scan

**Files:**
- Create: `apps/web-vite/e2e/a11y/critical-pages.spec.ts`
- Install: `@axe-core/playwright`

**Step 1: Install dependency**

```bash
cd apps/web-vite
pnpm add -D @axe-core/playwright
```

**Step 2: Write scan test**

```typescript
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const criticalPages = [
  { path: "/login", name: "Login" },
  { path: "/dashboard", name: "Dashboard" },
  { path: "/patients", name: "Patient List" },
  { path: "/settings", name: "Settings" },
];

for (const pageInfo of criticalPages) {
  test(`a11y scan: ${pageInfo.name}`, async ({ page }) => {
    await page.goto(pageInfo.path);
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });
}
```

**Step 3: Commit**

```bash
git add apps/web-vite/e2e/a11y/ apps/web-vite/package.json pnpm-lock.yaml
git commit -m "test(a11y): add @axe-core/playwright baseline scan for 4 critical pages"
```

---

## Sprint 3: Mobile + Performance + RLS (Weeks 5â€“6)

### Task 30â€“35: Mobile Unit Tests

| Task | File | Tests |
|------|------|-------|
| 30 | `apps/mobile-patient/src/hooks/useBooking.test.ts` | Load, error, mutate |
| 31 | `apps/mobile-patient/src/hooks/useNotifications.test.ts` | Permission, badge, deep link |
| 32 | `apps/mobile-staff/src/screens/VitalsScreen.test.tsx` | Render, input, submit |
| 33 | `apps/mobile-staff/src/screens/TasksScreen.test.tsx` | List, complete, filter |
| 34 | `apps/mobile-staff/src/hooks/usePatientLookup.test.ts` | Search, select, cache |
| 35 | `apps/mobile-patient/src/screens/RecordsScreen.test.tsx` | List, detail, download |

---

### Task 36â€“39: Maestro Flows

| Task | File | Flow |
|------|------|------|
| 36 | `apps/mobile-patient/.maestro/onboarding.yaml` | Splash â†’ login â†’ OTP â†’ home |
| 37 | `apps/mobile-patient/.maestro/book-appointment.yaml` | Home â†’ book â†’ doctor â†’ confirm |
| 38 | `apps/mobile-staff/.maestro/login-shift.yaml` | Login â†’ shift â†’ patient list |
| 39 | `apps/mobile-staff/.maestro/vitals-workflow.yaml` | Lookup â†’ vitals â†’ save â†’ sync |

---

### Task 40â€“43: Performance Benchmarks

| Task | File | Benchmark |
|------|------|-----------|
| 40 | `tests/performance/dashboard-load.bench.ts` | < 3s to interactive |
| 41 | `tests/performance/patient-search.bench.ts` | < 2s for 10k records |
| 42 | `tests/performance/appointment-booking.bench.ts` | < 500ms API latency |
| 43 | `tests/performance/report-export.bench.ts` | < 10s .xlsx download |

---

### Task 44â€“51: RLS Policy Verification

| Task | Test | Assertion |
|------|------|-----------|
| 44 | `tests/integration/rls-patients.test.ts` | Cross-tenant patient SELECT returns empty |
| 45 | `tests/integration/rls-appointments.test.ts` | Cross-tenant appointment SELECT returns empty |
| 46 | `tests/integration/rls-audit-logs.test.ts` | Audit logs append-only (UPDATE rejected) |
| 47 | `tests/integration/rls-profiles.test.ts` | Self-read OK, cross-tenant empty |
| 48 | `tests/integration/rls-billing.test.ts` | Billing records isolated by tenant |
| 49 | `tests/integration/rls-documents.test.ts` | Patient documents isolated by tenant |
| 50 | `tests/integration/rls-inventory.test.ts` | Inventory items isolated by tenant |
| 51 | `tests/integration/rls-service-role.test.ts` | Service role bypasses RLS for admin ops |

---

## Sprint 4: Compliance + CI Polish (Weeks 7â€“8)

### Task 52â€“57: Compliance Tests

| Task | File | Coverage |
|------|------|----------|
| 52 | `tests/integration/consent-create.test.ts` | Consent with purpose, expiry |
| 53 | `tests/integration/consent-withdraw.test.ts` | Withdrawal, audit trail |
| 54 | `tests/integration/data-principal-access.test.ts` | Right to access own data |
| 55 | `tests/integration/data-principal-correction.test.ts` | Right to correction |
| 56 | `tests/integration/audit-log-completeness.test.ts` | Every mutation logged |
| 57 | `tests/integration/audit-log-fields.test.ts` | tenant_id, user_id, action, timestamp present |

---

### Task 58â€“60: Observability Tests

| Task | File | Trigger |
|------|------|---------|
| 58 | `tests/integration/alert-error.test.ts` | Simulated error â†’ webhook fired |
| 59 | `tests/integration/alert-circuit-breaker.test.ts` | Circuit open â†’ alert fired |
| 60 | `tests/integration/alert-rate-limit.test.ts` | Rate limit exceeded â†’ alert fired |

---

### Task 61: CI Hardening

**Files:**
- Modify: `.github/workflows/ci.yaml`

**Changes:**
1. Add Playwright test sharding (4 shards)
2. Add screenshot/video artifacts on failure
3. Add coverage gate step (block PR if web-vite < 60%, backend < 50%)
4. Add flaky test detection alert

---

### Task 62â€“64: Test Documentation

| Task | File | Content |
|------|------|---------|
| 62 | `docs/testing/TESTING.md` | How to run each suite (unit, component, E2E, backend) |
| 63 | `docs/testing/writing-tests.md` | Patterns, fixtures, mocks, naming conventions |
| 64 | `docs/testing/troubleshooting.md` | Common failures, debug tips, FAQ |

---

## Verification Commands

After each sprint, run:

```bash
# Full TypeScript verification
pnpm nx run-many -t lint,typecheck,test,build --all --exclude=backend

# Backend verification
cd services/backend && encore check --tests && encore test ./...

# E2E verification
cd apps/web-vite && pnpm exec playwright test

# Coverage report
pnpm exec nx run-many -t test --all --exclude=backend --coverage
```


---

## Source: 2026-04-20-enterprise-test-upgrade-design.md

# Enterprise Test Upgrade â€” Design Document

**Date:** 2026-04-20  
**Status:** Approved  
**Approach:** Parallel Tracks + Sprint Gates (Hybrid B+C)  
**Baseline:** ~168 test files, ~570+ tests, backend compile blocked, E2E = 1 stub

---

## 1. Sprint Structure & Workstreams

### Sprint 1 (Weeks 1â€“2): Foundation + Security

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Backend Compile | Senior Dev | Fix `referrals`/`reports` `map[string]any`, `encore check --tests` green, all 65 Go tests pass |
| E2E Bootstrap | Frontend Dev | Playwright config verified, 4 specs (login, patient-list, admin-shell, tenant-isolation) |
| Security Hard Tests | QA | `e2e/security/tenant-boundary.spec.ts` with 10 cross-tenant denial cases |

**Gate:** All tests pass, no lint/typecheck failures, E2E runs in CI with artifacts.

### Sprint 2 (Weeks 3â€“4): Coverage + Contracts + A11y

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Component Fill | Frontend Dev | 5 missing component tests |
| Backend Deep | Senior Dev | 25+ new tests across billing, inventory, ABDM, appointments, fulfillment |
| API Contracts | Senior Dev | 3 contract tests (patient, appointment, billing schema parity) |
| A11y Baseline | QA | `@axe-core/playwright` scan, 4 critical pages, 0 serious violations |

### Sprint 3 (Weeks 5â€“6): Mobile + Performance + RLS

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Mobile Unit | Frontend Dev | 6 mobile unit test files |
| Mobile E2E | QA | 4 Maestro flows |
| Performance | Senior Dev | 4 Playwright-based benchmarks |
| RLS Verification | QA | 8 RLS policy tests |

### Sprint 4 (Weeks 7â€“8): Compliance + CI Polish

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Compliance | QA | 6 DPDP tests |
| Observability | Senior Dev | 3 alert tests |
| CI Hardening | DevOps | Sharding, artifacts, flaky detection, coverage gates |
| Documentation | QA + Dev | `docs/testing/*.md` |

---

## 2. Architecture & Test Infrastructure

### 2.1 Playwright E2E Architecture

```
apps/web-vite/e2e/
â”œâ”€â”€ fixtures/
â”‚   â”œâ”€â”€ auth.ts              # Login/logout helpers
â”‚   â”œâ”€â”€ hospital-context.ts  # Test tenant + admin user
â”‚   â””â”€â”€ test-data.ts         # Patient/appointment factories
â”œâ”€â”€ utils/
â”‚   â”œâ”€â”€ tenant-factory.ts    # UUID-based test-tenant IDs
â”‚   â”œâ”€â”€ supabase-client.ts   # Direct Supabase for assertions
â”‚   â””â”€â”€ selectors.ts         # data-testid map
â”œâ”€â”€ auth/
â”‚   â””â”€â”€ login-flow.spec.ts
â”œâ”€â”€ patient/
â”‚   â””â”€â”€ patient-list.spec.ts
â”œâ”€â”€ staff/
â”‚   â””â”€â”€ vitals-entry.spec.ts
â”œâ”€â”€ tenant/
â”‚   â””â”€â”€ isolation.spec.ts
â”œâ”€â”€ security/
â”‚   â””â”€â”€ tenant-boundary.spec.ts
â”œâ”€â”€ a11y/
â”‚   â””â”€â”€ critical-pages.spec.ts
â”œâ”€â”€ abdm/
â”‚   â””â”€â”€ health-id-linking.spec.ts
â””â”€â”€ performance/
    â””â”€â”€ dashboard-load.bench.ts
```

**Auth Fixture Pattern:**
- `loginAs(role, tenantId)` uses Supabase auth API directly, injects session into browser storage.
- UI-based login tested once in `auth/login-flow.spec.ts` only.

**Tenant Factory:**
- Every run generates `test-tenant-{uuid}`.
- `afterAll` scrubs all rows matching `tenant_id`. Nightly cron handles orphan cleanup.

### 2.2 Backend Test Architecture (Encore)

- Tests co-located with services (`billing/billing_test.go`).
- Use `encore.dev/et` for test utilities.
- Mock external APIs via Go interfaces + `httptest`.
- Encore spins up per-test Postgres automatically.

### 2.3 Mobile Test Architecture

- Unit: Jest (Expo default), co-located.
- E2E: Maestro YAML in `apps/mobile-*/.maestro/`.
- Maestro runs locally only; CI runs unit tests only.

### 2.4 Shared Test Utilities

New: `packages/shared/src/test-utils/`
- `mock-patient.ts`
- `mock-appointment.ts`
- `tenant-helpers.ts`

---

## 3. Data Flow, Error Handling & Test Lifecycle

### 3.1 E2E Data Flow

```
Playwright Browser â†’ TanStack Start â†’ Server Functions â†’ Supabase (RLS) + Encore API
                              â†“
                        Test Fixtures (auth.ts)
                              â†“
                    Supabase Admin Client (setup/teardown)
```

### 3.2 Error Handling Patterns

| Failure | Handling |
|---------|----------|
| E2E fail | Screenshot + video â†’ `test-results/`. Trace in CI artifacts. |
| Backend fail | Encore logs + DB state dump. `t.Logf` per setup step. |
| Flaky test | Retry once. 3 flakes/week â†’ quarantine to `e2e/flaky/`. |
| Auth expiry | Auto-refresh in fixture. Never fail on session timeout. |
| Cleanup fail | Warning only. Nightly cron scrubs `test-tenant-*`. |

### 3.3 Lifecycle Rules

- No shared state between tests.
- No real external APIs in E2E (all stubbed).
- No production data. All synthetic with `test-` prefix.
- No secrets in test code. Use `.env.test` + GitHub Secrets.

---

## 4. Testing Strategy & Coverage Model

### 4.1 Test Pyramid (Target)

```
        â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”  E2E (~40 specs) â€” 5%
        â”‚  ~40    â”‚
       â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
       â”‚ Component â”‚  ~100 files â€” 15%
       â”‚  ~100     â”‚
      â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
      â”‚  Integration â”‚  ~60 files â€” 20%
      â”‚    ~60      â”‚
     â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
     â”‚     Unit      â”‚  ~180 files â€” 60%
     â”‚    ~180       â”‚
     â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### 4.2 Coverage Gates

| Surface | Week 4 | Week 8 |
|---------|--------|--------|
| Web-vite unit + component | 50% | 65% |
| Web-vite integration | 40% | 60% |
| Backend Go | 50% | 70% |
| E2E critical paths | 4 specs | 20 specs |
| A11y critical violations | 0 | 0 |

Gates are ratcheting â€” coverage only increases. No gate in Weeks 1â€“2 (baseline).

### 4.3 Flakiness Mitigation

- `data-testid` on every interactive element.
- `waitForLoadState('networkidle')` before assertions.
- `retries: 2` in Playwright config.
- Isolated tenants per test.
- `vi.useFakeTimers()` for time-dependent logic.
- Quarantine after 3 flakes/week.

---

## 5. Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Encore schema fix harder than expected | Time-box 3 days; escalate to Encore community. |
| Playwright flakiness | data-testid, networkidle wait, retries. |
| Maestro emulator unavailable in CI | Local-only; unit tests cover logic in CI. |
| Test data pollution | Unique tenant prefix + cleanup + nightly cron. |
| Coverage gate blocks delivery | Start at 50%, ratchet 5%/week. |

---

## 6. Immediate Next Steps (Sprint 1, Day 1â€“3)

1. Fix Backend Compile: Replace `map[string]any` in `referrals/types.go` and `reports/types.go`.
2. Bootstrap E2E: Verify Playwright runs, commit `e2e/tenant/isolation.spec.ts`.
3. Update CI: Unblock `encore check --tests` from `ENCORE_AUTH_KEY` gate.


---

## Source: enterprise-test-upgrade-plan.md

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
â”œâ”€â”€ playwright.config.ts
â”œâ”€â”€ e2e/
â”‚   â”œâ”€â”€ setup/auth.setup.ts
â”‚   â”œâ”€â”€ fixtures/hospital-context.ts
â”‚   â”œâ”€â”€ utils/test-data.ts
â”‚   â”œâ”€â”€ patient-journey/
â”‚   â”‚   â”œâ”€â”€ patient-registration.spec.ts (2 tests)
â”‚   â”‚   â”œâ”€â”€ appointment-booking.spec.ts (2 tests)
â”‚   â”‚   â”œâ”€â”€ medical-record-update.spec.ts (2 tests)
â”‚   â”‚   â””â”€â”€ billing-checkout.spec.ts (2 tests)
â”‚   â”œâ”€â”€ staff-workflow/
â”‚   â”‚   â”œâ”€â”€ doctor-rounds.spec.ts (2 tests)
â”‚   â”‚   â”œâ”€â”€ nurse-handover.spec.ts (2 tests)
â”‚   â”‚   â””â”€â”€ admin-tasks.spec.ts (2 tests)
â”‚   â””â”€â”€ security/
â”‚       â””â”€â”€ tenant-boundary.spec.ts (10 tests)
```

**Test Scenarios:**
1. Complete patient registration with ABDM linking
2. Appointment booking with doctor selection
3. Walk-in patient emergency flow
4. Medical record update with odontogram
5. Billing generation and payment
6. Doctor rounds workflow (login â†’ patient â†’ vitals â†’ prescribe)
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
apps/web-vite/app/components/patient/
â”œâ”€â”€ PatientCard.test.tsx (3 tests)
â”œâ”€â”€ PatientDataTable.test.tsx (5 tests)
â”œâ”€â”€ PatientDetailHeader.test.tsx (2 tests)
â”œâ”€â”€ PatientEditSheet.test.tsx (5 tests)
â”œâ”€â”€ PatientViewSheet.test.tsx (3 tests)
â”œâ”€â”€ PatientStatusTabs.test.tsx (3 tests)
â”œâ”€â”€ PatientToolbar.test.tsx (4 tests)
â”œâ”€â”€ tabs/
â”‚   â”œâ”€â”€ MedicalRecordTab.test.tsx (5 tests)
â”‚   â”œâ”€â”€ PatientInformationTab.test.tsx (4 tests)
â”‚   â”œâ”€â”€ AppointmentHistoryTab.test.tsx (3 tests)
â”‚   â””â”€â”€ NextTreatmentTab.test.tsx (3 tests)
â””â”€â”€ odontogram/
    â””â”€â”€ DentalChart.test.tsx (10 tests)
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
apps/web-vite/app/components/billing/
â”œâ”€â”€ BillingTable.test.tsx (5 tests)
â”œâ”€â”€ ExpandableInvoiceRow.test.tsx (3 tests)
â”œâ”€â”€ PaymentSheet.test.tsx (7 tests)
â”œâ”€â”€ PaymentSuccessDialog.test.tsx (3 tests)
â””â”€â”€ StatsCards.test.tsx (2 tests)

services/backend/billing/
â”œâ”€â”€ gst_calculation_test.go (5 tests)
â”œâ”€â”€ invoice_generation_test.go (5 tests)
â””â”€â”€ payment_processing_test.go (5 tests)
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
â”œâ”€â”€ health-id-linking.spec.ts (4 tests)
â”œâ”€â”€ consent-management.spec.ts (3 tests)
â””â”€â”€ data-exchange.spec.ts (3 tests)

services/backend/abdm/
â”œâ”€â”€ health_id_test.go (4 tests)
â”œâ”€â”€ consent_flow_test.go (4 tests)
â””â”€â”€ care_context_test.go (4 tests)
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
â”œâ”€â”€ wcag-compliance.spec.ts (15 tests)
â”œâ”€â”€ keyboard-navigation.spec.ts (10 tests)
â””â”€â”€ screen-reader.spec.ts (5 tests)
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
â”œâ”€â”€ load-test.yml
â”œâ”€â”€ scenarios/
â”‚   â”œâ”€â”€ patient-registration.js
â”‚   â””â”€â”€ appointment-booking.js
â””â”€â”€ benchmarks/
    â””â”€â”€ query-performance.yml

services/backend/test/performance/
â””â”€â”€ query_performance_test.go (4 tests)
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
â”œâ”€â”€ onboarding.yaml
â”œâ”€â”€ login-otp.yaml
â”œâ”€â”€ book-appointment.yaml
â”œâ”€â”€ view-records.yaml
â”œâ”€â”€ view-prescriptions.yaml
â”œâ”€â”€ pay-bill.yaml
â”œâ”€â”€ chat-doctor.yaml
â””â”€â”€ emergency-sos.yaml

apps/mobile-staff/.maestro/flows/
â”œâ”€â”€ staff-login.yaml
â”œâ”€â”€ patient-lookup.yaml
â”œâ”€â”€ update-vitals.yaml
â”œâ”€â”€ patient-history.yaml
â”œâ”€â”€ add-notes.yaml
â”œâ”€â”€ schedule-surgery.yaml
â”œâ”€â”€ shift-handover.yaml
â””â”€â”€ logout.yaml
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
â”œâ”€â”€ patient_api_test.go (5 tests)
â”œâ”€â”€ appointment_api_test.go (5 tests)
â””â”€â”€ billing_api_test.go (5 tests)

packages/api-client/src/__tests__/
â””â”€â”€ schema-validation.test.ts (5 tests)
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

| Resource | Hours | Cost (â‚¹) |
|----------|-------|----------|
| Senior QA Engineer | 320 | â‚¹4,80,000 |
| DevOps Engineer | 40 | â‚¹60,000 |
| Test Infrastructure | - | â‚¹20,000 |
| **Total** | **360** | **â‚¹5,60,000** |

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
