---
plan_id: 01-2
phase: 1
phase_name: Production Hardening
gap_closure: false
objective: Standardize root developer workflows on the repo's pnpm-plus-Nx model and remove the most misleading Bun-era drift.
req_ids: [HARDEN-02, DOC-01]
---

<context>
Dependencies: None
Blocks: 01-3
Autonomous: true
</context>

<execution>

## Files To Read

- `package.json`
- `apps/mobile-patient/project.json`
- `apps/mobile-staff/project.json`
- `services/backend/project.json`
- `scripts/run-web-command.mjs`
- `scripts/run-go-command.mjs`

## Task 1: Inventory Root Script Drift

Prompt:
Map each root script to the current repo-standard implementation path and identify which ones are still Bun-specific without a good reason.

Priority targets:
- `build`
- `typecheck`
- `dev:mobile-patient`
- `dev:mobile-staff`
- `verify:runtime`
- `build:web:deploy`

Output:
- a short inventory in the summary of what changed and what intentionally stayed unchanged.

## Task 2: Replace Legacy Bun Paths With Clear pnpm/Nx Equivalents

Prompt:
Update the root scripts so they reflect how the repo actually runs today.

Guardrails:
- Prefer `pnpm nx run ...` or `pnpm nx run-many ...` when the action is workspace-wide.
- Prefer direct `node scripts/...` when a root helper script is already the right abstraction.
- Do not create clever script indirection.
- Keep the command surface readable for another engineer debugging CI at 3 AM.

## Task 3: Smoke-Test The Updated Entry Points

Prompt:
Run the smallest useful validation for the changed scripts so the cleanup is proven, not assumed.

Examples:
- root build/typecheck command dry run or actual run if feasible
- `pnpm nx run mobile-patient:dev --help` if direct execution is too heavy
- targeted command checks for preflight and web deploy helpers

</execution>

<verification>
- [ ] Root scripts no longer depend on Bun for the main repo-standard workflows
- [ ] Updated scripts map cleanly to existing Nx targets or root helper scripts
- [ ] Changed commands are smoke-tested from the repo root
- [ ] The cleanup reduces ambiguity rather than adding another abstraction layer
</verification>
