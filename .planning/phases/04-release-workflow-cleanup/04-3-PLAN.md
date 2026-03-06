---
plan_id: 04-3
phase: 4
phase_name: Release Workflow Cleanup
gap_closure: false
objective: Sync release-path docs, root command surfaces, and verification expectations across backend deploys, OpenFGA lifecycle readiness, and mobile store submission readiness.
req_ids: [AUTH-02, RELEASE-01, DOC-01]
---

<context>
Dependencies: 04-1, 04-2
Blocks: None
Autonomous: true
</context>

<execution>

## Files To Read

- `README.md`
- `CLAUDE.md`
- `.planning/codebase/CONCERNS.md`
- `.planning/codebase/TESTING.md`
- `.planning/ROADMAP.md`
- `.planning/STATE.md`
- outputs from `04-1` and `04-2`

## Task 1: Unify The Operator Story

Prompt:
Update the repo-facing docs so an operator can understand:
- what is already automated
- what is validated locally or in CI
- what still requires external credentials or human action

Priority surfaces:
- root project docs
- planning docs
- any release-checklist or security docs affected by 04-1 and 04-2

## Task 2: Add A Small Root-Level Release Readiness Surface

Prompt:
If 04-1 and 04-2 produce reusable validators, add a minimal root command or documented invocation path that makes release readiness discoverable.

Examples:
- `package.json` script
- documented `pnpm` command sequence
- release-oriented verification section in repo docs

Guardrails:
- keep the command surface small
- do not wire in commands that require unavailable secrets just to succeed

## Task 3: Verify And Record Phase Outcome

Prompt:
Run the relevant validation commands from 04-1 and 04-2, then update the phase summaries and verification record.

</execution>

<verification>
- [ ] Release-path docs match the actual workflow/config state
- [ ] A small, discoverable release-readiness command surface exists
- [ ] Automated and human-blocked release steps are explicitly separated
- [ ] Planning artifacts reflect the actual Phase 4 outcome
</verification>
