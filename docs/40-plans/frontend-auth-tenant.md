# Frontend Auth Tenant Context Consolidation

> **Status: Partial** (2026-06-19) — TanStack Start path: shared `resolveTenantProfile()` extracted (`apps/web-vite/app/lib/auth/resolve-tenant-profile.ts`). Remaining: consolidate tRPC context + route layouts if duplicate fetches remain.

> Consolidates duplicated tenant/profile resolution across server-fn middleware, tRPC context, tenant access helpers, and client bootstrap.


---

## Source: 2026-03-23-frontend-auth-tenant-context-consolidation.md

# Frontend Auth/Tenant Context Consolidation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove duplicated tenant/profile resolution paths in the web frontend so routing, tRPC, and persona UI all derive auth context from one normalized request model.

**Architecture:** Introduce a shared server-side auth context resolver that reads the Supabase session and normalized profile once per request. Reuse that resolver in `proxy.ts`, `server/trpc/context.ts`, and `require-tenant-access.ts`, then hydrate `TenantProvider` from route-group layouts so persona UIs stop doing a redundant bootstrap fetch on first paint.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.9, `@supabase/ssr`, tRPC, Vitest, Testing Library

---

### Task 1: Add a shared server auth context resolver

**Files:**
- Create: `apps/web-vite/app/lib/auth/server-session-context.ts`
- Create: `apps/web-vite/app/lib/auth/server-session-context.test.ts`
- Modify: `apps/web-vite/app/lib/auth/role-capabilities.ts`

**Step 1: Write the failing tests**

Create `apps/web-vite/app/lib/auth/server-session-context.test.ts` with coverage for:
- unauthenticated requests return `user: null` and `profile: null`
- authenticated users return normalized `role`, `tenantId`, and `isSuperAdmin`
- `role_override` wins over `role` if present
- missing `profiles` row returns a user-only auth state without crashing

```ts
it('normalizes a profile row into a shared server auth context', async () => {
  mockSupabaseUser('user-1')
  mockProfileRow({
    tenant_id: 'tenant-1',
    role: 'Front Desk',
    role_override: null,
    is_super_admin: false,
  })

  const { resolveServerSessionContext } = await import('./server-session-context')

  await expect(resolveServerSessionContext()).resolves.toMatchObject({
    user: { id: 'user-1' },
    profile: {
      tenantId: 'tenant-1',
      role: 'front_desk',
      isSuperAdmin: false,
    },
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @khanect/web-vite exec vp test --run app/lib/auth/server-session-context.test.ts`

Expected: FAIL because `server-session-context.ts` does not exist yet.

**Step 3: Write the minimal implementation**

Create `apps/web-vite/app/lib/auth/server-session-context.ts` around a single exported helper and shared types:

```ts
export type ServerSessionContext = {
  user: { id: string } | null
  profile: {
    tenantId: string | null
    role: string | null
    isSuperAdmin: boolean
  } | null
  supabase: Awaited<ReturnType<typeof createClient>>
}

export async function resolveServerSessionContext(): Promise<ServerSessionContext> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, profile: null, supabase }

  const { data } = await supabase
    .from('profiles')
    .select('tenant_id, role, role_override, is_super_admin')
    .eq('id', user.id)
    .single()

  return {
    user: { id: user.id },
    profile: data
      ? {
          tenantId: data.tenant_id ?? null,
          role: resolveEffectiveRole(data),
          isSuperAdmin: data.is_super_admin === true || resolveEffectiveRole(data) === 'super_admin',
        }
      : null,
    supabase,
  }
}
```

Extend `RoleSource` in `apps/web-vite/app/lib/auth/role-capabilities.ts` to include `role_override?: string | null`.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @khanect/web-vite exec vp test --run app/lib/auth/server-session-context.test.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web-vite/app/lib/auth/server-session-context.ts apps/web-vite/app/lib/auth/server-session-context.test.ts apps/web-vite/app/lib/auth/role-capabilities.ts
git commit -m "refactor(auth): add shared server session resolver"
```

### Task 2: Refactor server auth boundaries to use the shared resolver

**Files:**
- Modify: `apps/web-vite/app/proxy.ts`
- Modify: `apps/web-vite/app/server/trpc/context.ts`
- Modify: `apps/web-vite/app/lib/auth/require-tenant-access.ts`
- Modify: `apps/web-vite/app/proxy.test.ts`
- Create: `apps/web-vite/app/lib/auth/require-tenant-access.test.ts`

**Step 1: Write the failing tests**

Add regression coverage for:
- `proxy.ts` redirecting/403ing based on the normalized shared auth context
- `requireTenantAccess()` using the same role normalization as tRPC
- super admin behavior staying consistent across both paths

```ts
it('uses the shared normalized role when checking tenant access', async () => {
  mockServerSessionContext({
    user: { id: 'user-1' },
    profile: { tenantId: 'tenant-1', role: 'front_desk', isSuperAdmin: false },
  })

  const { requireTenantAccess } = await import('./require-tenant-access')

  const result = await requireTenantAccess(['front_desk'])
  expect(result.error).toBeNull()
  expect(result.context?.role).toBe('front_desk')
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @khanect/web-vite exec vp test --run app/proxy.test.ts app/lib/auth/require-tenant-access.test.ts`

Expected: FAIL because the new resolver is not wired into both boundaries yet.

**Step 3: Write the minimal implementation**

Refactor:
- `proxy.ts` to call `resolveServerSessionContext()` instead of duplicating the `profiles` lookup
- `server/trpc/context.ts` to populate `TrpcContext` from the same resolver
- `requireTenantAccess.ts` to rely on the shared resolver rather than re-reading `profiles`

Target pattern:

```ts
const sessionContext = await resolveServerSessionContext()

if (!sessionContext.user) {
  return unauthenticatedResult()
}

const tenantId = sessionContext.profile?.tenantId ?? null
const role = sessionContext.profile?.role ?? null
const isSuperAdmin = sessionContext.profile?.isSuperAdmin ?? false
```

Keep request-specific concerns local:
- `proxy.ts` still owns rate limiting and path redirects
- `server/trpc/context.ts` still owns `headers` and `origin`
- `requireTenantAccess.ts` still owns allowed-role validation

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @khanect/web-vite exec vp test --run app/proxy.test.ts app/lib/auth/require-tenant-access.test.ts src/server/trpc/routers/abdm.test.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web-vite/app/proxy.ts apps/web-vite/app/server/trpc/context.ts apps/web-vite/app/lib/auth/require-tenant-access.ts apps/web-vite/app/proxy.test.ts apps/web-vite/app/lib/auth/require-tenant-access.test.ts
git commit -m "refactor(auth): unify tenant resolution across server boundaries"
```

### Task 3: Hydrate TenantProvider from server layouts

**Files:**
- Modify: `apps/web-vite/app/features/auth/context/TenantContext.tsx`
- Modify: `apps/web-vite/app/features/auth/services/clientTenantService.ts`
- Modify: `apps/web-vite/app/features/auth/types/auth.ts`
- Create: `apps/web-vite/app/features/auth/lib/get-initial-tenant-context.ts`
- Modify: `apps/web-vite/app/components/shared/layout/UniversalLayout.tsx`
- Modify: `apps/web-vite/app/app/(dashboard)/layout.tsx`
- Modify: `apps/web-vite/app/app/(provider)/layout.tsx`
- Modify: `apps/web-vite/app/app/(facilities)/layout.tsx`
- Modify: `apps/web-vite/app/app/(fulfillment)/layout.tsx`
- Create: `apps/web-vite/app/features/auth/context/TenantContext.test.tsx`

**Step 1: Write the failing tests**

Add coverage for:
- `TenantProvider` accepting an initial snapshot and skipping the first client bootstrap fetch
- `reload()` still forcing a fresh client fetch
- layouts passing initial tenant context into `UniversalLayout`

```tsx
it('uses initial tenant context without fetching again on mount', async () => {
  const fetchTenantContext = vi.fn()
  const initialValue = {
    profile: { id: 'user-1', tenant_id: 'tenant-1', full_name: 'Dr. Rao', role: 'provider', is_super_admin: false },
    tenant: { id: 'tenant-1', name: 'Omni', slug: 'omni', settings: null, plan_type: 'pro', is_active: true, is_verified: true },
  }

  render(
    <TenantProvider initialValue={initialValue}>
      <TestConsumer />
    </TenantProvider>
  )

  expect(screen.getByText('Dr. Rao')).toBeInTheDocument()
  expect(fetchTenantContext).not.toHaveBeenCalled()
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @khanect/web-vite exec vp test --run src/features/auth/context/TenantContext.test.tsx`

Expected: FAIL because `TenantProvider` does not accept `initialValue` yet.

**Step 3: Write the minimal implementation**

Update `TenantContext.tsx` to accept an optional bootstrap payload:

```ts
interface TenantProviderProps {
  children: ReactNode
  initialValue?: TenantContextRecord | null
}

const [tenant, setTenant] = useState(initialValue?.tenant ?? null)
const [profile, setProfile] = useState(initialValue?.profile ?? null)
const [isLoading, setIsLoading] = useState(initialValue === undefined)

useEffect(() => {
  if (initialValue !== undefined) return
  void loadTenantData()
}, [initialValue, loadTenantData])
```

Create `apps/web-vite/app/features/auth/lib/get-initial-tenant-context.ts` to map the shared server session resolver into the client-facing tenant snapshot shape, then update `UniversalLayout` to accept and forward `initialTenantContext`:

```ts
export async function getInitialTenantContext(): Promise<TenantContextRecord | null> {
  const sessionContext = await resolveServerSessionContext()
  if (!sessionContext.user || !sessionContext.profile?.tenantId) return null

  const { data: tenant } = await sessionContext.supabase
    .from('tenants')
    .select('*')
    .eq('id', sessionContext.profile.tenantId)
    .single()

  if (!tenant) return null

  return {
    profile: {
      id: sessionContext.user.id,
      tenant_id: sessionContext.profile.tenantId,
      full_name: null,
      role: sessionContext.profile.role ?? 'staff',
      is_super_admin: sessionContext.profile.isSuperAdmin,
    },
    tenant,
  }
}
```

Have each persona layout resolve that snapshot server-side before rendering:

```tsx
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const initialTenantContext = await getInitialTenantContext()
  return (
    <UniversalLayout persona="admin" initialTenantContext={initialTenantContext}>
      {children}
    </UniversalLayout>
  )
}
```

Keep `clientTenantService.ts` for explicit reloads and browser-only fallback, but make the initial mount path hydration-first.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @khanect/web-vite exec vp test --run src/features/auth/context/TenantContext.test.tsx src/components/shared/layout/__tests__/layout-spacing.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web-vite/app/features/auth/context/TenantContext.tsx apps/web-vite/app/features/auth/services/clientTenantService.ts apps/web-vite/app/features/auth/types/auth.ts apps/web-vite/app/features/auth/lib/get-initial-tenant-context.ts apps/web-vite/app/components/shared/layout/UniversalLayout.tsx apps/web-vite/app/app/(dashboard)/layout.tsx apps/web-vite/app/app/(provider)/layout.tsx apps/web-vite/app/app/(facilities)/layout.tsx apps/web-vite/app/app/(fulfillment)/layout.tsx apps/web-vite/app/features/auth/context/TenantContext.test.tsx
git commit -m "refactor(auth): hydrate tenant context from server layouts"
```

### Task 4: Remove the dormant middleware path and add a source guard

**Files:**
- Delete: `apps/web-vite/app/middleware/index.ts`
- Create: `apps/web-vite/app/test/auth-request-boundary.test.ts`
- Modify: `apps/web-vite/app/test/web-package-scripts.test.ts`

**Step 1: Write the failing test**

Create a small guard test that makes the active request-auth boundary explicit:

```ts
import { existsSync } from 'node:fs'
import path from 'node:path'

it('keeps proxy.ts as the only web request auth boundary', () => {
  expect(existsSync(path.resolve(process.cwd(), 'src/proxy.ts'))).toBe(true)
  expect(existsSync(path.resolve(process.cwd(), 'src/middleware/index.ts'))).toBe(false)
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @khanect/web-vite exec vp test --run src/test/auth-request-boundary.test.ts`

Expected: FAIL because `src/middleware/index.ts` still exists.

**Step 3: Write the minimal implementation**

- Remove `apps/web-vite/app/middleware/index.ts`
- If any useful helpers are still needed, move them into a clearly named utility under `apps/web-vite/app/lib/auth/`
- Update package or source-guard tests if they enumerate entrypoints

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @khanect/web-vite exec vp test --run src/test/auth-request-boundary.test.ts app/proxy.test.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add apps/web-vite/app/test/auth-request-boundary.test.ts apps/web-vite/app/test/web-package-scripts.test.ts
git rm apps/web-vite/app/middleware/index.ts
git commit -m "refactor(auth): remove dormant middleware entrypoint"
```

### Task 5: Final verification and documentation

**Files:**
- Modify: `docs/10-system/architecture.md`
- Modify: `docs/10-system/auth-and-security.md`
- Modify: `docs/30-runbooks/troubleshooting.md`

**Step 1: Re-read the implementation diff against the goal**

Confirm the change set actually delivers:
- one normalized server auth resolver
- one active web request boundary
- server-hydrated tenant bootstrap for persona layouts
- no duplicated `profiles` fetch on first paint for `UniversalLayout` consumers

**Step 2: Run the full web verification suite**

Run:

```bash
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite exec vp test --run
pnpm --filter @khanect/web-vite run build
```

Expected:
- `typecheck` exits `0`
- Vitest shows `0 failed`
- build exits `0`

**Step 3: Update codebase docs**

Refresh the frontend sections of:
- `docs/10-system/architecture.md`
- `docs/10-system/auth-and-security.md`
- `docs/30-runbooks/troubleshooting.md`

Document:
- the new shared auth resolver
- server-hydrated tenant bootstrap
- removal of the dormant `src/middleware/index.ts` path

**Step 4: Verify docs and working tree**

Run:

```bash
git diff --check
git status --short
```

Expected:
- no diff formatting issues
- only the intended frontend auth/tenant files changed

**Step 5: Commit**

```bash
git add docs/10-system/architecture.md docs/10-system/auth-and-security.md docs/30-runbooks/troubleshooting.md
git add apps/web-vite
git commit -m "refactor(auth): consolidate frontend tenant context"
```
