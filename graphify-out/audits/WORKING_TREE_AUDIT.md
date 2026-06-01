# Working Tree Audit

## Source Changes

### Tenant/Auth Refactor

Canonical helpers added under:

- `services/backend/internal/requestctx/tenant_auth.go`
- `services/backend/internal/requestctx/tenant_auth_test.go`

Service wrappers now delegate to `requestctx`:

- `services/backend/abdm/service.go`
- `services/backend/appointments/service.go`
- `services/backend/billing/service.go`
- `services/backend/compliance/service.go`
- `services/backend/engagement/service.go`
- `services/backend/fulfillment/service.go`
- `services/backend/inpatient/service.go`
- `services/backend/inventory/service.go`
- `services/backend/jobs/api.go`
- `services/backend/mobile/api.go`
- `services/backend/patients/service.go`
- `services/backend/referrals/service.go`
- `services/backend/reports/service.go`

Regression tests added:

- `services/backend/mobile/tenant_auth_helpers_test.go`
- `services/backend/inpatient/tenant_auth_helpers_test.go`
- `services/backend/referrals/tenant_auth_helpers_test.go`

### Agent/LiveKit Tests

- `services/backend/agent/voice_gateway_test.go`
- `services/backend/agent/genkit_voice_pipeline_test.go`

### Package Tests / UI Typecheck

- `packages/api-client/src/trpc.test.ts`
- `packages/data-layer/src/__tests__/query-options-stability.test.ts`
- `packages/ui/src/components/button.test.tsx`
- `packages/ui/src/components/calendar.tsx`
- `packages/ui/src/components/spinner.tsx`

### Graphify Setup / Outputs

- `.graphifyignore`
- `.pi/prompts/graphify.md`
- `.pi/skills/graphify/SKILL.md`
- `.pi/skills/graphify/.graphify_version`
- `graphify-out/` root output tree

`.gitignore` updated so only intended Graphify Pi skill/prompt files are unignored under `.pi/`.

## Verification Status

Final verification passed:

```bash
cd services/backend && encore test ./...
pnpm --filter @khanect/api-client test
pnpm --filter @khanect/ui test
pnpm --filter @khanect/data-layer test
pnpm --filter @khanect/api-client typecheck
pnpm --filter @khanect/ui typecheck
pnpm --filter @khanect/data-layer typecheck
```

## Commit Recommendation

Split into 3 commits:

1. `chore(graphify): add repo graph outputs and audit reports`
2. `refactor(backend): centralize tenant context helpers`
3. `test(packages): add package and voice safety coverage`

Optional: keep `graphify-out/` uncommitted if repo does not want generated graph artifacts.
