# Orchestration Guide — GSD + pi-subagents

> **READ THIS AT START OF EVERY MILESTONE**
> This file prevents the orchestrator from drifting into manual inline execution.

---

## The Golden Rule

**PARENT ORCHESTRATOR COORDINATES. NEVER EXECUTES.**

If I find myself writing file contents inline (edit/write/bash cat heredocs), I am doing it wrong. Stop. Spawn `worker` subagents instead.

---

## Corrected Execution Model (Per Version)

**ONE VERSION AT A TIME. NEVER BATCH MULTIPLE VERSIONS.**

For each v0.XX:
1. Research + Plan (parent)
2. Execute in 3–5 waves (subagents)
3. Verify (parent + subagents)
4. Complete (parent)
5. Only then proceed to next v0.XX

**NO WORKTREES.** All workers share the same checkout. Waves are designed so tasks within a wave touch disjoint files.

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
- **Spawn `scout`** if codebase is unfamiliar: `subagent({ agent: "scout", task: "Map [domain] patterns" })`
- **Spawn `researcher`** only if external docs needed

### Phase 2: DISCUSS (parent)
- No user discussion needed for autonomous execution
- Document any hard-stop blockers found during context
- Self-validate: Are all 12 domains clear? Are file paths known?

### Phase 3: PLAN (parent)
- Write `super-phase-plan.md` at `.planning/phases/v0.XX/super-phase-plan.md`
- Define 3–5 waves. **Tasks within a wave must touch disjoint files** (no shared files = no conflicts):

**Typical Wave Structure:**
| Wave | Tasks | Files Touched | Conflict Risk |
|------|-------|--------------|---------------|
| Wave 1 | Migration worker | `migrations/XXX_*.{up,down}.sql` | None (new file) |
| Wave 1 | Types worker | `types_*.go` | None (new file) |
| Wave 1 | API worker | `api_*.go` | None (new file) |
| Wave 2 | Routes worker | `routes/_authenticated.*.lazy.tsx` (new namespace) | None (new files) |
| Wave 2 | Auth types worker | `auth/types.ts`, `auth/tuples.ts` | Shared file — serial |
| Wave 3 | Integration + verify | Run build/typecheck/lint/test | Read-only |
| Wave 4 | Reviewers (fresh context) | Read-only review | None |
| Wave 5 | Fix worker (if needed) | Apply reviewer fixes | Serial |

- Each worker task must be a **complete contract**:
  - Concrete goal
  - Exact file paths to write/edit
  - Reference files to read for patterns
  - Exact table/endpoint/route names
  - Success criteria
  - Self-validation command
  - Constraints (no subagents, no guessing)

### Phase 4: EXECUTE (wave by wave)

#### Wave 1 — Backend (Parallel, no shared files)
```typescript
subagent({
  tasks: [
    { agent: "worker", task: "Create migration XXX_*.up.sql and .down.sql with 12 tables, RLS, triggers, FKs. Follow 017_analytics pattern. Validate: encore check --tests" },
    { agent: "worker", task: "Create types_*.go with 12 structs + response wrappers. Follow types_analytics.go pattern. Validate: go build ./..." },
    { agent: "worker", task: "Create api_*.go with 12 list endpoints. Use PermRecordView + TODO for new perm. Check rows.Err. Propagate scan errors. Follow api_analytics.go pattern. Validate: go build ./..." }
  ],
  concurrency: 3
})
```

#### Wave 2 — Frontend (Parallel or Serial)
```typescript
subagent({
  tasks: [
    { agent: "worker", task: "Create 12 lazy route shells in apps/web-vite/app/routes/ under [domain]/* namespace. Follow analytics.*.lazy.tsx pattern. Validate: tsc --noEmit" },
    { agent: "worker", task: "Add [domain].read and [domain].write to auth/types.ts. Add OpenFGA tuples to auth/tuples.ts. Follow analytics cases. Validate: tsc --noEmit" }
  ],
  concurrency: 2
})
```

#### Wave 3 — Integration + Verify (Serial)
```typescript
subagent({
  agent: "worker",
  task: "Run full verification gate: go build ./..., encore check --tests, tsc --noEmit, vp lint, pnpm test:run. Fix any failures. Report results."
})
```

#### Wave 4 — Review (Parallel, fresh context)
```typescript
subagent({
  tasks: [
    { agent: "reviewer", task: "Review diff for v0.XX: correctness, tenant isolation, RLS, RBAC, rows.Err, scan errors. Do not edit.", output: false },
    { agent: "reviewer", task: "Review diff for v0.XX: tests, validation, patterns. Do not edit.", output: false }
  ],
  context: "fresh",
  concurrency: 2
})
```

#### Wave 5 — Fix (Serial, only if reviewers found blockers)
```typescript
subagent({
  agent: "worker",
  task: "Apply synthesized reviewer fixes for v0.XX. Only blockers. Run validation."
})
```

### Phase 5: COMPLETE (parent)
1. Write `SUMMARY.md` at `.planning/phases/v0.XX/SUMMARY.md`
2. `git add -A && git commit -m "feat(v0.XX): [theme]"`
3. Update `.planning/STATE.md` — mark milestone complete, set next as active
4. Tag: `git tag v0.XX`
5. **Only now proceed to v0.XX+1**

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
| Parallel | `subagent({ tasks: [...] })` | Independent tasks with disjoint files |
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
- **NO worktrees** — design waves to avoid file conflicts
- Forked context requires **persisted parent session**
- `clarify: false` + `async: true` for programmatic background

---

## Worker Task Contract Template

Every worker task must be a complete contract:

```
Goal: [Concrete outcome — one sentence]

Files to Write:
- [exact path 1]
- [exact path 2]

Files to Read for Patterns:
- [reference file 1]
- [reference file 2]

Requirements:
- [Exact requirement 1 — e.g. "12 tables: named X, Y, Z"]
- [Exact requirement 2 — e.g. "RLS policy per table using current_setting pattern"]
- [Exact requirement 3 — e.g. "rows.Err() checked after every Next() loop"]

Constraints:
- Follow existing patterns in [reference file] exactly
- Do not modify any files outside the "Files to Write" list
- Do not spawn subagents
- Escalate unapproved decisions via contact_supervisor

Success Criteria:
- [ ] All files exist at exact paths
- [ ] Compiles (specify command)
- [ ] Follows existing patterns

Validation Command:
- Run: [exact command]
- Expected: [exact expected output]
```

---

## Common Anti-Patterns (I HAVE DONE THESE — STOP)

| Anti-Pattern | What I Did | Correct Approach |
|-------------|-----------|-----------------|
| Batching versions | Spawned workers for v0.20+v0.21+v0.22 together | ONE version at a time |
| No worker plan | "Implement v0.20" — worker had to discover everything | Give exact table names, file paths, patterns |
| Orchestrator executing | Wrote migration/types/API inline with edit/write | Spawn `worker` subagents with complete contracts |
| Worktree merge failures | Used worktrees, changes didn't merge back | NO worktrees — design waves with disjoint files |
| No self-validation | Planned to verify after all files done | Each worker validates own output before finishing |
| No reviewer loop | Skipped review phase | Parallel `reviewer` agents after implementation |
| Missing STATE update | Didn't update STATE.md after milestone | Phase 6: write SUMMARY + update STATE + commit + tag |
| Vague worker tasks | "Implement portal" — too broad | Narrow task per file: "Create migration for 12 portal tables" |
| Connection errors | One worker failed, didn't retry | Retry failed worker individually, then continue |

---

## Per-Milestone Checklist

Before starting:
- [ ] Read `ORCHESTRATION.md` (this file)
- [ ] Read `AGENTS.md` for project rules
- [ ] Read `design.md` + `apps/mobile-patient/DESIGN.md` for dual-track design
- [ ] Ensure git working tree is clean (or stash)

During execution:
- [ ] Phase 1: Context gathered (read patterns, spawn scout if needed)
- [ ] Phase 2: No hard-stop blockers documented
- [ ] Phase 3: `super-phase-plan.md` written with 3–5 waves
- [ ] Phase 4a: Wave 1 backend workers spawned (migration + types + API, parallel)
- [ ] Phase 4b: Wave 2 frontend workers spawned (routes + auth, parallel/serial)
- [ ] Phase 4c: Wave 3 integration + verify worker spawned
- [ ] Phase 4d: Wave 4 parallel reviewers spawned (fresh context)
- [ ] Phase 4e: Wave 5 fix worker spawned (only if reviewers found blockers)
- [ ] Phase 5: `SUMMARY.md` written
- [ ] Phase 5: Committed with conventional commit
- [ ] Phase 5: `STATE.md` updated (mark complete, next active)
- [ ] Phase 5: Tagged `v0.XX`
- [ ] Phase 5: Proceed to v0.XX+1

After completion:
- [ ] Verification gate passes
- [ ] No uncommitted changes
- [ ] STATE.md reflects completion

---

## Where This File Lives

`.planning/ORCHESTRATION.md`

**Read at start of every milestone. Do not skip.**
