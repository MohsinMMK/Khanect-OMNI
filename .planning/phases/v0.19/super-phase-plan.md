# Super-Phase: v0.19 Supply Chain & Inventory Deep

## Context
Full inventory control: reorder automation, vendor contracts, GRN, stock valuation, expiry alerts, asset tracking. 12 domains.

## Plan

### Wave 1 (Parallel — 5 workers)
| Worker | Task | Output Files |
|--------|------|-------------|
| W1 | Backend schema: 12 supply chain tables migration | `migrations/018_supply_chain.{up,down}.sql` |
| W2 | Backend types: structs + response wrappers | `types_supply_chain.go` |
| W3 | Backend API: 12 list endpoints with tenant scoping + RBAC | `api_supply_chain.go` |
| W4 | Web routes: 12 lazy route shells | `routes/_authenticated._provider.supply-chain.*.lazy.tsx` |
| W5 | Auth types: `supply_chain.read`, `supply_chain.write` | `apps/web-vite/app/lib/auth/types.ts`, `tuples.ts` |

### Wave 2 (Serial — 1 worker)
- Integration: verify all files compile, fix any issues

### Wave 3 (Verify)
- `go build ./...`
- `encore check --tests`
- `tsc --noEmit`
- `vp lint`
- `pnpm test:run`

## Success Criteria
- All 12 supply chain domains have backend list endpoints
- All 12 supply chain domains have web route shells
- Auth types updated with `supply_chain.read` / `supply_chain.write`
- All verification gates pass
