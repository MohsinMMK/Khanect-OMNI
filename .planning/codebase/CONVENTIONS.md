# Coding Conventions

**Analysis Date:** 2026-04-25

## Style Guide

Formatting and linting are encapsulated in the **VP CLI** (`vite-plus`) toolchain. No project-level `.prettierrc`, `.eslintrc*`, `eslint.config.*`, `biome.json`, or `.editorconfig` files are committed at the root or in `apps/` / `packages/` directories. All style enforcement runs through `vp fmt`, `vp lint`, and `vp check`.

Key observed settings:
- 2-space indentation
- Semicolons used
- Single quotes preferred in TS/JS
- TypeScript `strict` mode enabled
- `noUnusedLocals` and `noUnusedParameters` are `true`

## Language-Specific Conventions

### TypeScript / React
| Convention | Rule | Enforcement |
|---|---|---|
| Strictness | `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true` | `tsconfig.json` |
| Module system | ESNext, Bundler resolution | `tsconfig.json` |
| JSX transform | `react-jsx` | `tsconfig.json` |
| Component definitions | Named exports, PascalCase function name | Code review |
| Hook definitions | Named exports, camelCase with `use` prefix | Code review |
| Server functions | Named exports, camelCase, created with `createServerFn` | Code review |
| Runtime validation | Valibot schemas in `packages/data-layer` | Code review |
| Barrel exports | Used in `packages/ui/src/index.ts`, `packages/data-layer/src/index.ts` | Code review |
| Import source | Web tests import from `vite-plus/test`; mobile tests import from `vitest` | Observed in files |

### Go
| Convention | Rule | Enforcement |
|---|---|---|
| Go version | 1.26 | `services/backend/go.mod` |
| Framework | Encore.dev | `go.mod` |
| Formatting | `gofmt` / `go vet` | Encore conventions / CI |
| Error types | Custom `AuthError` struct and `encore.dev/beta/errs.Error` | Code review |
| Package comments | Every exported function/type has a comment | Code review |
| Context | `ctx context.Context` as first parameter | Code review |

### CSS / Tailwind
| Convention | Rule | Enforcement |
|---|---|---|
| Framework | Tailwind CSS v4 with `@tailwindcss/postcss` | `package.json` |
| Colors | Semantic OKLCH variables (`bg-card`, `text-foreground`, `border-input`) | Code review |
| Spacing | Use `gap-*` ONLY; **never** `space-y-*` or `space-x-*` | Code review |
| Padding | 16px (`p-4`) enforced by layout components | Code review |
| Icons | Phosphor only via `@phosphor-icons/react` | `package.json` / lint |
| Hardcoded values | Prohibited; use Tailwind tokens or semantic CSS variables | Code review |

## Naming Conventions

| Type | Pattern | Example |
|---|---|---|
| React component files | PascalCase matching exported component | `ClaimsTable.tsx`, `PatientWorkspace.tsx` |
| Hook files | camelCase with `use` prefix | `useDashboardLayout.ts`, `useLiveKit.ts` |
| Server function / utility files | camelCase or kebab-case | `jwt-interceptor.ts`, `schedule-data.ts` |
| Route files | kebab-case with route-group prefix | `_authenticated.dashboard.tsx`, `statistics-pages.test.tsx` |
| Go source files | snake_case describing domain | `service.go`, `api.go`, `patient_test.go` |
| Contract files | kebab-case domain name | `clinical-workspace-contracts.ts` |
| Config files | kebab-case | `vite.config.ts`, `playwright.config.ts` |
| TypeScript functions | camelCase | `fetchTenantScheduleWindow()`, `isSessionRevoked()` |
| Go exported functions / types | PascalCase | `RefreshToken()`, `NewTokenService()`, `TokenService` |
| Go unexported functions | camelCase | `validateRefreshToken()`, `generateTokenPair()` |
| TypeScript types | PascalCase | `ClaimsTableProps`, `InsuranceClaim`, `ActorType` |
| Go types | PascalCase | `TokenService`, `RefreshTokenRecord`, `AuthError` |
| Schema types | Suffixed with `Schema` | `InsuranceClaimSchema`, `CreatePatientInputSchema` |
| Variables (TS) | camelCase | `mockClaims`, `tenantId`, `isLoading` |
| Variables (Go unexported) | camelCase | `refreshTokens` |
| Variables (Go exported) | PascalCase | `TokenHash`, `UserID` |
| Constants (env) | UPPER_SNAKE_CASE | `VITE_SUPABASE_URL` |
| Constants (Go exported) | PascalCase | — |

## File Organization

| Pattern | Description | Example |
|---|---|---|
| Co-located tests | `*.test.ts(x)` sits next to the file under test | `ClaimsTable.tsx` + `ClaimsTable.test.tsx` |
| `__tests__/` groups | Some directories group related tests | `app/routes/__tests__/`, `app/lib/auth/__tests__/` |
| Go tests | `*_test.go` in the same package directory | `auth/service.go` + `auth/service_test.go` |
| Barrel exports | Package index files re-export public API | `packages/ui/src/index.ts`, `packages/data-layer/src/index.ts` |
| Sub-path exports | `package.json` `exports` field for tree-shaking | `@khanect/ui/components/button` |
| Server functions | Co-located in `app/lib/server-fns/` by domain | `app/lib/server-fns/schedule.ts` |
| Middleware | Co-located in `app/lib/server-fns/middleware/` | `jwt-interceptor.ts`, `tenant-context.ts`, `audit.ts` |

## Code Patterns

| Pattern | Usage | Example |
|---|---|---|
| Server function | `createServerFn({ method: "GET" })` with middleware chain | `apps/web-vite/app/lib/server-fns/schedule.ts` |
| Middleware ordering | `jwtInterceptorMiddleware` must be **first** in chain | `apps/web-vite/app/lib/server-fns/middleware/` |
| Tenant derivation | Resolved from middleware context, never trusted from client input | `tenantFunctionMiddleware` |
| React component props | Object destructuring | `export function Button({ className, ...props }: ButtonProps)` |
| `cn()` utility | Merges Tailwind classes via `clsx` + `tailwind-merge` | `import { cn } from "@khanect/ui"` |
| Phosphor icons | `createIcon()` factory in `app/components/icons/phosphor.tsx` | `@phosphor-icons/react` |
| Valibot schemas | Runtime validation in data-layer contracts | `packages/data-layer/src/contracts/patients.ts` |
| Go context injection | `bauth.WithUserContext`, `tenant.WithTenantContext` | `services/backend/appointments/service_test.go` |
| Go table-driven tests | `[]struct{ name string; ... }` with `t.Run` | `services/backend/appointments/service_test.go` |

## Error Handling

| Layer | Pattern | Example |
|---|---|---|
| Go backend | `AuthError` struct with `Err`, `StatusCode`, `SafeMessage`, `CorrelationID` | `services/backend/auth/errors.go` |
| Go backend | `encore.dev/beta/errs.Error` with code constants (`errs.NotFound`, `errs.InvalidArgument`) | `services/backend/appointments/service_test.go` |
| TypeScript server | Generic safe messages; never expose internal details | `throw new Error("Failed to load patient")` |
| Audit logging | Fail-safe: catch and log, never rethrow or change operation outcome | `apps/web-vite/app/lib/server-fns/middleware/audit.ts` |
| Correlation IDs | Every request carries a correlation ID for tracing | `AuthError.CorrelationID`, JWT claims `jti` |

## Documentation Conventions

| Type | Format | Location |
|---|---|---|
| Go package comments | `// Package auth provides...` | Top of Go source files |
| Middleware JSDoc | Block comments explaining usage and ordering requirements | `apps/web-vite/app/lib/server-fns/middleware/*.ts` |
| Section dividers | `// ---------------------------------------------------------------------------` | Long files (mocks, fixtures, test suites) |
| shadcn components | `components.json` in `apps/web-vite/` and `packages/ui/` | Project root of each surface |

## Prohibited Patterns

| Pattern | Reason | Alternative |
|---|---|---|
| Bypassing tenant isolation | Security / DPDP Act 2023 compliance | RLS policies + middleware context |
| Exposing internal errors to clients | Security / information leakage | SafeMessage pattern |
| Storing secrets in code | Security | Environment variables only |
| Skipping JWT validation | Security | `jwtInterceptorMiddleware` first in chain |
| `lucide-react` or `@radix-ui/react-icons` | Deprecated in favor of Phosphor | `@phosphor-icons/react` |
| `space-y-*` / `space-x-*` | Layout consistency | `gap-*` |
| Hardcoded color/spacing values | Design system consistency | Tailwind tokens / semantic CSS variables |
| Client-supplied tenant IDs | Tenant isolation breach | Derive from middleware / JWT context |

---

*Convention analysis: 2026-04-25*
