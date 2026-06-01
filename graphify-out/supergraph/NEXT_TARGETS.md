# Graphify Next Targets

## Priority 1 — Backend tenant/auth hotspots

Why:
- `requireTenant()` degree 625
- `getRole()` degree 508
- `backend-rbac` densest batch: 2.81 edges/node
- `backend-tenant` densest batch: 2.50 edges/node

Actions:
- Add/expand focused tests around tenant context failure paths.
- Audit role fallback behavior and safe errors.
- Verify OpenFGA shadow/enforce boundaries.

## Priority 2 — Backend inpatient scale hotspot

Why:
- `backend-inpatient` largest batch: 3482 nodes, 6972 edges.
- likely high coupling and broad feature surface.

Actions:
- Split service/repository concerns if large files remain.
- Add contract tests around admissions, wards, beds, transfers.
- Use graph batch `graphify-out/batches/backend-inpatient/graph.html` for navigation.

## Priority 3 — AI/voice agent hotspot

Why:
- `backend-agent` second largest batch: 1324 nodes, 2843 edges.
- LiveKit/agent integration is cross-cutting and production-sensitive.

Actions:
- Trace voice gateway error paths.
- Verify token/session boundaries.
- Add tests for escalation and LiveKit config fallback.

## Priority 4 — Shared runtime/API packages

Why:
- `packages-data-layer-src`: 824 nodes, 1649 edges.
- `packages-ui-src`: 491 nodes, 952 edges.
- `packages-api-client-src`: 270 nodes, 309 edges.

Actions:
- Add dedicated package unit tests (known project tech debt).
- Focus on `DataLayerRuntime`, `src/runtime/types.ts`, `cn()`, `src/lib/utils.ts`.

## Priority 5 — Weak/shallow graph cleanup

Weak:
- `supabase-migrations` AST graph has 0 nodes because SQL not supported by AST extractor.

Remediation already created:
- `graphify-out/batches/supabase-migrations-doc/graph.html`
- `graphify-out/batches/supabase-migrations-doc/GRAPH_REPORT.md`

Shallow:
- many route provider batches are thin (mostly route wrappers). This is expected. For deeper meaning, graph target page components/server-fns instead of route wrappers.

## Best query entrypoints

- Whole repo structural: `graphify-out/supergraph/graph.json`
- Whole repo semantic: `graphify-out/supergraph/graph.semantic.json`
- Hotspots: `graphify-out/supergraph/HOTSPOTS.md`
- Batch list: `graphify-out/BATCH_INDEX.md`
