# Coding Conventions

**Analysis Date:** 2026-03-03

## Repository-Level Conventions

- **Package manager:** pnpm workspaces (`apps/*`, `packages/*`)
- **Task runner:** Nx with `project.json` per workspace (7 projects total)
- **Strict gate:** `pnpm nx run-many -t lint,typecheck,test,build --all`
- **Path aliases:** `@khanect/shared`, `@khanect/api-client` (defined in `tsconfig.base.json`)
- Keep docs and status files updated with each major batch

## TypeScript and React

- **Strict mode** enabled in all `tsconfig.json`
- **Components:** PascalCase files (`PatientCard.tsx`)
- **Utilities/hooks:** camelCase (`useAuth.ts`, `tokenManager.ts`, `getWebTrpcClient`)
- **Constants:** UPPER_SNAKE_CASE (`TOKEN_REFRESH_BUFFER_MS`)
- **Imports ordered:** external -> internal (`@/`) -> relative (`./`)
- **Path alias:** `@/` maps to `apps/web/src/`
- **Formatting:** 2 spaces, single quotes, Prettier via ESLint
- **Error handling:** `ApiResponse<T>` with typed errors, guard clauses
- Prefer shared contracts from `@khanect/api-client` (Zod schemas) and `@khanect/shared` (types, validators)

## API Conventions

- **Public endpoint:** `/api/trpc` only — do not introduce new public `/api/v1/*` routes
- **Procedure naming:** domain grouping — `schedule.*`, `mobile.*`, `abdm.*`
- **Procedure hierarchy:** `publicProcedure` -> `authedProcedure` -> `tenantProcedure` -> `roleProcedure(roles[])`
- **Role source of truth:** Resolve role via `resolveEffectiveRole({ role, role_override })` from `src/lib/auth/role-capabilities.ts`
- **Policy constants:** Reuse exported role sets (`PATIENT_READ_ROLES`, `APPOINTMENT_BOOKING_ROLES`, etc.) instead of inline role arrays
- **Input validation:** Zod schemas defined in `packages/api-client/src/schemas.ts`
- **Service modules:** Business logic in `src/lib/mobile/*`, `src/lib/schedule/*`, `src/lib/abdm/*`, `src/lib/compliance/*` — tRPC routers call these directly with context (supabase, tenantId, userId, role, patientId)
- **Fine-grained auth:** Use `authorizeAccess()` (OpenFGA adapter) for action-level checks in service modules after coarse role gate
- **OpenFGA modes:** `disabled`, `shadow`, `enforce` (`enforce` fails closed when OpenFGA is not configured)

## Go Conventions

- **Exported:** PascalCase (`CreatePatient`, `TokenPair`)
- **Unexported:** camelCase (`validateToken`, `generatePair`)
- **Constructors:** `New*` pattern (`NewTokenService()`)
- **Errors:** `Err*` variables (`ErrMissingToken`, `ErrExpiredToken`)
- **Custom errors:** `AuthError` struct with `StatusCode`, `SafeMessage`, `CorrelationID`
- **Tests:** Table-driven with `[]struct{}` pattern
- **Routing:** `//encore:api method=POST path=/resource auth`
- **Service boundaries:** Explicit by package (`auth`, `tenant`, `rbac`, etc.)
- **Middleware chain:** Auth -> Tenant -> RBAC -> Handler (never skip steps)

## Python Conventions

- **Files:** snake_case (`triage.py`, `booking.py`)
- **Classes:** PascalCase (`TriageAgent`, `BookingAgent`)
- **Functions:** snake_case (`process_request`)
- **Framework:** FastAPI with Pydantic v2 models, async handlers
- **Logging:** structlog for structured output
- **Testing:** pytest with `asyncio_mode = auto`, markers: `unit`, `integration`, `slow`, `auth`, `safety`

## Feature Module Structure (Web)

```text
features/{domain}/
├── components/     # UI components
├── services/       # Side-effect functions (API calls)
├── hooks/          # React hooks
├── types/          # TypeScript types
├── lib/            # Domain utilities
└── pages/          # Page-level components
```
