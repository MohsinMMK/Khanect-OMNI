---
plan_id: 01-3
phase: 1
phase_name: Production Hardening
gap_closure: false
objective: Reduce high-noise CI warning debt and close Phase 1 with accurate verification and planning state.
req_ids: [HARDEN-03, DOC-01]
---

<context>
Dependencies: 01-1, 01-2
Blocks: None
Autonomous: true
</context>

<execution>

## Files To Read

- `.github/workflows/ci.yaml`
- `package.json`
- Phase 1 outputs from `01-1` and `01-2`
- `.planning/STATE.md`
- `.planning/ROADMAP.md`

## Task 1: Reassess Warning Sources After The Earlier Plans Land

Prompt:
Review what warning noise remains after queue coverage and root workflow cleanup are complete. Separate the remaining items into:
- fixed in this phase,
- acceptable but documented debt,
- deferred because they require broader changes.

Notes:
- Treat this as signal improvement work, not a generic cleanup spree.
- Prefer source fixes over CI-level suppression.

## Task 2: Make Bounded CI Signal Improvements

Prompt:
Implement only the warning or workflow changes that materially improve debugging clarity without broadening the phase scope.

Possible targets:
- misleading root command paths that still surface in logs
- documentation or script mismatches that confuse deploy/CI behavior
- explicitly tracked residual warnings that should be noted in planning output

## Task 3: Verify And Update Planning State

Prompt:
Run the appropriate verification commands for the touched work, then write the phase completion state needed for later GSD steps.

Expected outputs:
- Phase summaries for completed plans
- updated `.planning/STATE.md`
- any roadmap status update justified by the verification result

</execution>

<verification>
- [ ] Remaining CI warning debt is categorized, not hand-waved
- [ ] Any implemented warning cleanup is bounded and justified
- [ ] Verification commands are run for the Phase 1 changes
- [ ] Planning state reflects the real outcome of the phase
</verification>
