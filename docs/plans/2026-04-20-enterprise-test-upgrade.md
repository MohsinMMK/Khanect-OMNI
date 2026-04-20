# Enterprise Test Upgrade Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix backend compilation, bootstrap E2E testing, and systematically close critical test gaps across 4 sprints.

**Architecture:** Parallel tracks within 2-week sprint gates. Backend fix is Sprint 1 hard dependency. E2E uses Playwright with Supabase-backed fixtures. Backend uses Encore co-located tests. Mobile uses Jest + Maestro (local-only).

**Tech Stack:** Playwright, Vitest (vite-plus/test), Encore.go, Maestro, @axe-core/playwright, Supabase JS client

---

## Sprint 1: Foundation + Security (Weeks 1–2)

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

### Task 2: Fix `referrals/types.go` — Replace `map[string]any`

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

### Task 3: Fix `reports/types.go` — Replace `map[string]any`

**Files:**
- Modify: `services/backend/reports/types.go`

**Step 1–4:** Same pattern as Task 2. Inspect field usage, choose replacement type (`json.RawMessage` or explicit struct), update all references, verify with `encore check --tests`.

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

Lines 153–155 currently run `encore check --tests` but the job is gated behind `needs.changes.outputs.backend == 'true'`. The compile check should ALWAYS run if backend files exist in the PR, but the `encore test ./...` step can remain gated on `ENCORE_AUTH_KEY`.

Actually, looking at the workflow more carefully:
- The `backend` job itself is gated on `needs.changes.outputs.backend == 'true'`
- Within the job, `encore check --tests` runs unconditionally
- `encore test ./...` is gated on `ENCORE_AUTH_KEY`

This is already correct. The issue is that if `ENCORE_AUTH_KEY` is missing, tests are skipped. We want the compile check to fail the PR if the backend doesn't compile.

The current workflow already does this — `encore check --tests` runs before the key check. So no change needed here.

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

Expected: Some tests pass (login flow, shell nav). Tenant isolation tests may fail until seed data is wired up — that's OK for Sprint 1.

**Step 2: Generate HTML report**

```bash
pnpm exec playwright show-report
```

**Step 3: Commit any fixes**

Fix any obvious failures (missing selectors, wrong URLs), then commit.

---

## Sprint 2: Coverage + Contracts + A11y (Weeks 3–4)

### Task 16–20: Component Test Gaps

| Task | File to Create | Coverage |
|------|---------------|----------|
| 16 | `components/patient/modals/DeletePatientDialog.test.tsx` | Confirm, cancel, audit log trigger |
| 17 | `components/billing/InvoiceDetail.test.tsx` | Line items, GST display, total |
| 18 | `components/schedule/CalendarView.test.tsx` | Render, slot click, conflict state |
| 19 | `components/voice/ActiveCall.test.tsx` | Mute, hold, end call buttons |
| 20 | `components/compliance/AlertBanner.test.tsx` | Dismiss, escalate link |

Each task: write failing test → implement minimal component fix if needed → verify pass → commit.

---

### Task 21–25: Backend Deep Coverage

| Task | Service | File | Tests |
|------|---------|------|-------|
| 21 | Billing | `billing/gst_calculation_test.go` | 5 GST rate tests (5%, 12%, 18%, 28%) |
| 22 | Inventory | `inventory/stock_adjust_test.go` | 4 tests (add, remove, alert threshold, reorder) |
| 23 | ABDM | `abdm/callback_error_test.go` | 4 tests (timeout, 500, malformed, retry) |
| 24 | Appointments | `appointments/double_booking_test.go` | 3 tests (same slot, diff doctor, cancellation) |
| 25 | Fulfillment | `fulfillment/queue_priority_test.go` | 3 tests (FIFO, priority bump, handoff) |

---

### Task 26–28: API Contract Tests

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

## Sprint 3: Mobile + Performance + RLS (Weeks 5–6)

### Task 30–35: Mobile Unit Tests

| Task | File | Tests |
|------|------|-------|
| 30 | `apps/mobile-patient/src/hooks/useBooking.test.ts` | Load, error, mutate |
| 31 | `apps/mobile-patient/src/hooks/useNotifications.test.ts` | Permission, badge, deep link |
| 32 | `apps/mobile-staff/src/screens/VitalsScreen.test.tsx` | Render, input, submit |
| 33 | `apps/mobile-staff/src/screens/TasksScreen.test.tsx` | List, complete, filter |
| 34 | `apps/mobile-staff/src/hooks/usePatientLookup.test.ts` | Search, select, cache |
| 35 | `apps/mobile-patient/src/screens/RecordsScreen.test.tsx` | List, detail, download |

---

### Task 36–39: Maestro Flows

| Task | File | Flow |
|------|------|------|
| 36 | `apps/mobile-patient/.maestro/onboarding.yaml` | Splash → login → OTP → home |
| 37 | `apps/mobile-patient/.maestro/book-appointment.yaml` | Home → book → doctor → confirm |
| 38 | `apps/mobile-staff/.maestro/login-shift.yaml` | Login → shift → patient list |
| 39 | `apps/mobile-staff/.maestro/vitals-workflow.yaml` | Lookup → vitals → save → sync |

---

### Task 40–43: Performance Benchmarks

| Task | File | Benchmark |
|------|------|-----------|
| 40 | `tests/performance/dashboard-load.bench.ts` | < 3s to interactive |
| 41 | `tests/performance/patient-search.bench.ts` | < 2s for 10k records |
| 42 | `tests/performance/appointment-booking.bench.ts` | < 500ms API latency |
| 43 | `tests/performance/report-export.bench.ts` | < 10s .xlsx download |

---

### Task 44–51: RLS Policy Verification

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

## Sprint 4: Compliance + CI Polish (Weeks 7–8)

### Task 52–57: Compliance Tests

| Task | File | Coverage |
|------|------|----------|
| 52 | `tests/integration/consent-create.test.ts` | Consent with purpose, expiry |
| 53 | `tests/integration/consent-withdraw.test.ts` | Withdrawal, audit trail |
| 54 | `tests/integration/data-principal-access.test.ts` | Right to access own data |
| 55 | `tests/integration/data-principal-correction.test.ts` | Right to correction |
| 56 | `tests/integration/audit-log-completeness.test.ts` | Every mutation logged |
| 57 | `tests/integration/audit-log-fields.test.ts` | tenant_id, user_id, action, timestamp present |

---

### Task 58–60: Observability Tests

| Task | File | Trigger |
|------|------|---------|
| 58 | `tests/integration/alert-error.test.ts` | Simulated error → webhook fired |
| 59 | `tests/integration/alert-circuit-breaker.test.ts` | Circuit open → alert fired |
| 60 | `tests/integration/alert-rate-limit.test.ts` | Rate limit exceeded → alert fired |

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

### Task 62–64: Test Documentation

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
