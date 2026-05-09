# Orchestration Guide — GSD + pi-subagents

> **READ THIS AT START OF EVERY MILESTONE**
> This file prevents the orchestrator from drifting into manual inline execution.

---

## The Golden Rule

**PARENT ORCHESTRATOR COORDINATES. NEVER EXECUTES.**

If I find myself writing file contents inline (edit/write/bash cat heredocs), I am doing it wrong. Stop. Spawn `worker` subagents instead.

---

## GSD Phase Lifecycle (Per Milestone)

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   CONTEXT   │───▶│   DISCUSS   │───▶│    PLAN     │───▶│   EXECUTE   │───▶│   VERIFY    │───▶│   COMPLETE  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

### Phase 1: CONTEXT (parent)
- Read `AGENTS.md`, `design.md`, `apps/mobile-patient/DESIGN.md`
- Read existing backend patterns (`api_*.go`, `types_*.go`, migrations)
- Read existing route patterns (`app/routes/_authenticated.*.lazy.tsx`)
- **Spawn `scout`** if codebase is unfamiliar: `subagent({ agent: "scout", task: "Map portal domain patterns" })`
- **Spawn `researcher`** only if external docs needed

### Phase 2: DISCUSS (parent)
- No user discussion needed for autonomous execution
- Document any hard-stop blockers found during context
- Self-validate: Are all 12 domains clear? Are file paths known?

### Phase 3: PLAN (parent)
- Write `super-phase-plan.md` at `.planning/phases/v0.XX/super-phase-plan.md`
- Define waves:
  - **Wave 1**: Parallel independent workers (no shared files)
  - **Wave 2**: Serial integration worker (merges, wires, fixes)
  - **Wave 3**: Verify gate (build, test, lint, typecheck)
- Each worker gets a narrow task with:
  - Concrete goal
  - Exact file paths
  - Success criteria
  - Self-validation command
  - Constraints (no subagents, no guessing)

### Phase 4: EXECUTE

#### Wave 1 — Parallel Workers
```typescript
subagent({
  tasks: [
    { agent: "worker", task: "Create migration...", output: "wave1-migration.md" },
    { agent: "worker", task: "Create types...", output: "wave1-types.md" },
    { agent: "worker", task: "Create API...", output: "wave1-api.md" },
    { agent: "worker", task: "Create routes...", output: "wave1-routes.md" },
    { agent: "worker", task: "Update auth...", output: "wave1-auth.md" },
  ],
  worktree: true,   // REQUIRED for parallel writes
  concurrency: 5
})
```
**Must have clean git tree before `worktree: true`.**

#### Wave 2 — Serial Integration
```typescript
subagent({
  agent: "worker",
  task: "Merge worktree changes, wire routes to API, fix conflicts, run go build + tsc + lint"
})
```

### Phase 5: VERIFY

#### Subagent self-validation (each Wave 1 worker)
Every worker must run:
- `go build ./...` (backend)
- `encore check --tests` (backend)
- `tsc --noEmit` (web)
- `vp lint` (web)
- `pnpm test:run` (web, quick shard)

#### Parent verification gate (after Wave 2)
```bash
cd services/backend && go build ./...
cd services/backend && encore check --tests
cd apps/web-vite && tsc --noEmit
cd apps/web-vite && pnpm exec vp lint
cd apps/web-vite && pnpm test:run
```

#### Review loop (parallel reviewers)
```typescript
subagent({
  tasks: [
    { agent: "reviewer", task: "Review diff for correctness/regressions", output: false },
    { agent: "reviewer", task: "Review diff for tests/validation", output: false },
    { agent: "reviewer", task: "Review diff for simplicity/maintainability", output: false }
  ],
  context: "fresh",
  concurrency: 3
})
```

#### Fix worker (if reviewers found issues)
```typescript
subagent({
  agent: "worker",
  task: "Apply synthesized reviewer fixes. Only fixes worth doing now. Run validation."
})
```

### Phase 6: COMPLETE (parent)
1. Write `SUMMARY.md` at `.planning/phases/v0.XX/SUMMARY.md`
2. `git add -A && git commit -m "feat(v0.XX): milestone summary"`
3. Update `.planning/STATE.md` — mark milestone complete
4. Tag: `git tag v0.XX`

---

## pi-subagents Quick Reference

### Builtin Agents

| Agent | Use When | Context |
|-------|----------|---------|
| `scout` | Map codebase patterns, find relevant files | fresh |
| `planner` | Create implementation plan from context | fork |
| `worker` | Implement approved plan, edit files | fork |
| `reviewer` | Review diff for correctness/tests/simplicity | fresh |
| `oracle` | Second opinion before acting, challenge assumptions | fork |
| `context-builder` | Gather requirements + codebase for handoff | fresh |
| `researcher` | Web/docs research when external facts needed | fresh |

### Execution Modes

| Mode | Syntax | Use When |
|------|--------|----------|
| Single | `subagent({ agent: "worker", task: "..." })` | One focused task |
| Parallel | `subagent({ tasks: [...], worktree: true })` | Independent tasks concurrently |
| Chain | `subagent({ chain: [{agent:"scout"}, {agent:"worker"}] })` | Sequential with pass-through |
| Async | `subagent({ ..., async: true })` | Background, check status later |

### Context Modes

| Mode | Behavior | Use For |
|------|----------|---------|
| `fresh` | Clean child, no parent history | Reviewers, scouts, researchers |
| `fork` | Branched from parent session | Workers, planners, oracle |

### Constraints (NEVER FORGET)
- `maxSubagentDepth = 2` — children cannot spawn subagents
- Children do NOT receive `pi-subagents` skill
- `worktree: true` requires **clean git working tree**
- Forked context requires **persisted parent session**
- `clarify: false` + `async: true` for programmatic background

---

## Worker Task Template

Every worker task must include:

```
Goal: [Concrete outcome]

Files:
- Write: [exact path]
- Read: [pattern files for reference]

Requirements:
- [Specific requirement 1]
- [Specific requirement 2]

Constraints:
- Follow existing patterns in [reference file]
- Do not modify any other files
- Do not spawn subagents
- Escalate unapproved decisions via contact_supervisor

Success Criteria:
- [ ] File created at exact path
- [ ] Compiles (go build / tsc / lint)
- [ ] Matches existing patterns

Validation:
- Run: [specific command]
- Expected: [specific output]
```

---

## Common Anti-Patterns (I HAVE DONE THESE — STOP)

| Anti-Pattern | What I Did | Correct Approach |
|-------------|-----------|-----------------|
| Orchestrator executing | Wrote migration/types/API inline with edit/write | Spawn `worker` subagents |
| No worktrees | Edited files directly in shared checkout | `worktree: true` for parallel |
| No self-validation | Planned to verify after all files done | Each worker validates own output |
| No reviewer loop | Skipped review phase | Parallel `reviewer` agents after implementation |
| Missing STATE update | Didn't update STATE.md after milestone | Phase 6: write SUMMARY + update STATE + commit + tag |
| Vague worker tasks | "Implement portal" — too broad | Narrow task per domain: "Create migration for 12 portal tables" |
| Connection errors | One worker failed, didn't retry | Retry failed worker individually, then continue |

---

## Per-Milestone Checklist

Before starting:
- [ ] Read `ORCHESTRATION.md` (this file)
- [ ] Read `AGENTS.md` for project rules
- [ ] Read `design.md` + `apps/mobile-patient/DESIGN.md` for dual-track design
- [ ] Ensure git working tree is clean (or stash)

During execution:
- [ ] Phase 1: Context gathered
- [ ] Phase 2: No hard-stop blockers
- [ ] Phase 3: `super-phase-plan.md` written
- [ ] Phase 4a: Wave 1 parallel workers spawned with `worktree: true`
- [ ] Phase 4b: Wave 2 serial integration worker spawned
- [ ] Phase 5a: Parent verification gate run
- [ ] Phase 5b: Parallel reviewers spawned (fresh context)
- [ ] Phase 5c: Fix worker spawned (if needed)
- [ ] Phase 6: `SUMMARY.md` written
- [ ] Phase 6: Committed with conventional commit
- [ ] Phase 6: `STATE.md` updated
- [ ] Phase 6: Tagged `v0.XX`

After completion:
- [ ] Verification gate passes
- [ ] No uncommitted changes
- [ ] STATE.md reflects completion

---

## Where This File Lives

`.planning/ORCHESTRATION.md`

**Read at start of every milestone. Do not skip.**
