# Supergraph Query Examples

Use these as first graph exploration prompts.

## Architecture

- How does Web Dashboard connect to Backend Services and Tenant Isolation?
- What connects Patient Mobile App to API Client Package?
- How does OpenFGA Authorization relate to Supabase/Postgres Database?
- What connects AI/Voice Agent to LiveKit Voice and Backend Services?

## Risk/Hotspot

- Why is `requireTenant()` a central node?
- What depends on `getRole()`?
- What makes `backend-inpatient` largest batch?
- Which packages connect through `DataLayerRuntime`?

## Refactor/Test

- Which tests cover backend tenant/auth middleware?
- What are dense areas around backend RBAC?
- What nodes connect patient workspace to shared UI?
- Where are route wrappers shallow and should semantic graph target components instead?

## Files to open

- `graphify-out/supergraph/graph.semantic.json`
- `graphify-out/supergraph/SUPERGRAPH_REPORT.md`
- `graphify-out/supergraph/HOTSPOTS.md`
- `graphify-out/supergraph/NEXT_TARGETS.md`
