---
name: gsd
description: Get Shit Done (GSD) - A spec-driven development workflow for reliable AI-assisted coding. Use when user wants to initialize a new project with structured planning, create execution roadmaps, run phase-based development with parallel subagents, or manage complex multi-step implementations. Triggers on mentions of /gsd, spec-driven development, project initialization, phase planning, wave execution, or structured development workflows.
---

# Get Shit Done (GSD)
Last Updated: 2026-02-26


A spec-driven development system that solves context rot through structured project initialization, research-driven planning, and wave-based parallel execution.

## Core Workflow

```
new-project → discuss-phase → plan-phase → execute-phase → verify-work
     ↑___________________________________________↓
```

## Commands

### `/gsd:new-project [--auto]`
Initialize a new project with deep context gathering.

**Creates:**
- `.planning/PROJECT.md` — Project context, goals, constraints
- `.planning/REQUIREMENTS.md` — v1/v2 requirements with REQ-IDs
- `.planning/ROADMAP.md` — Phased development plan
- `.planning/STATE.md` — Project memory and progress tracking
- `.planning/config.json` — Workflow preferences

**Process:**
1. Deep questioning to understand the idea
2. Optional parallel research (stack, features, architecture, pitfalls)
3. Requirements definition with traceability
4. Roadmap creation with mapped requirements

**Auto mode:** `new-project --auto @idea.md` runs without interaction using provided document.

### `/gsd:discuss-phase <phase-number>`
Shape implementation preferences before planning.

**Analyzes:**
- Visual features → Layout, density, interactions, empty states
- APIs/CLIs → Response format, flags, error handling
- Content systems → Structure, tone, depth, flow

**Creates:** `{phase_num}-CONTEXT.md` — feeds into research and planning.

### `/gsd:plan-phase <phase-number> [--gaps]`
Research and create executable plans.

**Creates:**
- `{phase_num}-RESEARCH.md` — Domain investigation
- `{phase_num}-{N}-PLAN.md` — Atomic, executable plans (2-3 per phase)

**Each plan contains:**
- Frontmatter with objective, phase mapping, requirements
- Context block with files to read
- Task list with implementation steps
- Testing and verification criteria

**Gap mode:** `--gaps` creates plans from VERIFICATION.md failures.

### `/gsd:execute-phase <phase-number> [--gaps-only]`
Execute plans with wave-based parallelization.

**Wave Execution:**
```
Wave 1: Plan A, Plan B (parallel)
  ↓
Checkpoint (if autonomous: false)
  ↓
Wave 2: Plan C (depends on Wave 1)
```

**Features:**
- Orchestrator stays lean (~15% context), subagents get fresh 200k
- Parallel plans run simultaneously within waves
- Sequential waves respect dependencies
- Atomic commits per task
- Automatic verification after completion

### `/gsd:verify-work <phase-number>`
Verify phase achieved its goals, not just completed tasks.

**Creates:** `{phase_num}-VERIFICATION.md`

**Status outcomes:**
- `passed` → Mark phase complete, update roadmap
- `human_needed` → Items require manual testing
- `gaps_found` → Create gap closure plans

### `/gsd:map-codebase`
Analyze existing codebase for brownfield development.

**Creates:** `.planning/codebase/`
- `STACK.md` — Technologies and versions
- `ARCHITECTURE.md` — Component structure
- `CONVENTIONS.md` — Coding patterns
- `CONCERNS.md` — Known issues, technical debt

### Other Commands

| Command | Purpose |
|---------|---------|
| `/gsd:progress` | Show project status and current phase |
| `/gsd:health` | Diagnose planning/execution issues |
| `/gsd:debug <plan-id>` | Debug failed plan execution |
| `/gsd:add-phase` | Insert new phase into roadmap |
| `/gsd:research-phase <n>` | Research domain for specific phase |
| `/gsd:cleanup` | Archive completed phases |
| `/gsd:help` | Show command reference |

## Project Structure

```
.planning/
├── PROJECT.md           # Project context and goals
├── REQUIREMENTS.md      # v1/v2 requirements with REQ-IDs
├── ROADMAP.md          # Phase structure with requirement mapping
├── STATE.md            # Current position and decisions
├── config.json         # Workflow preferences
├── research/           # Domain research (optional)
│   ├── STACK.md
│   ├── FEATURES.md
│   ├── ARCHITECTURE.md
│   ├── PITFALLS.md
│   └── SUMMARY.md
└── phases/
    ├── {01-phase-name}/
    │   ├── 01-CONTEXT.md
    │   ├── 01-RESEARCH.md
    │   ├── 01-1-PLAN.md
    │   ├── 01-2-PLAN.md
    │   ├── 01-1-SUMMARY.md   # After execution
    │   ├── 01-2-SUMMARY.md
    │   └── 01-VERIFICATION.md
    └── {02-phase-name}/
        └── ...
```

## Plan File Structure

```markdown
---
plan_id: 01-1
phase: 1
phase_name: Foundation
gap_closure: false
objective: Build core authentication system
req_ids: [AUTH-01, AUTH-02, AUTH-03]
---

<context>
Dependencies: None
Blocks: 01-2 (dashboard needs auth)
Autonomous: true
</context>

<execution>

## Task 1: Implement login endpoint
**Prompt:** Create POST /api/auth/login that validates credentials...

## Task 2: Add session middleware
**Prompt:** Create middleware to validate session tokens...

</execution>

<verification>
- [ ] User can login with valid credentials
- [ ] Session persists across requests
- [ ] Invalid credentials return 401
</verification>
```

## Configuration Options

**Mode:**
- `yolo` — Auto-approve, just execute
- `interactive` — Confirm at each step

**Depth:**
- `quick` — 3-5 phases, 1-3 plans each
- `standard` — 5-8 phases, 3-5 plans each
- `comprehensive` — 8-12 phases, 5-10 plans each

**Workflow Agents:**
- `research` — Research before planning each phase
- `plan_check` — Verify plans achieve goals before execution
- `verifier` — Verify work satisfies requirements after phase

## Key Principles

1. **Context Engineering:** Fresh context per subagent prevents degradation
2. **Requirement Traceability:** Every requirement maps to exactly one phase
3. **Wave Parallelization:** Independent plans execute simultaneously
4. **Atomic Commits:** Each task gets its own commit
5. **Verification Gates:** Automated + human verification before marking complete

## Subagent Types

When spawning GSD subagents, use these types:

- `gsd-roadmapper` — Creates phased roadmaps from requirements
- `gsd-phase-researcher` — Researches domain for specific phase
- `gsd-planner` — Creates atomic execution plans
- `gsd-executor` — Executes plans with fresh context
- `gsd-verifier` — Verifies phase goal achievement
- `gsd-debugger` — Diagnoses execution failures
- `gsd-codebase-mapper` — Analyzes existing code

## Writing Good Plans

**Objective:** One clear sentence describing the outcome

**Tasks:**
- Specific and actionable
- Include file paths where relevant
- Specify expected behavior
- One commit per task

**Verification:**
- Observable outcomes, not "code works"
- Cross-reference requirement IDs
- Include both automated and manual checks

## Checkpoint Handling

Plans with `autonomous: false` pause for user input:

- **human-verify** — User must approve before continuing
- **decision** — User selects from options
- **human-action** — User performs external task (auth, purchase, etc.)

## Best Practices

1. Always read `STATE.md` before operations
2. Use `--auto` flag for unattended execution chains
3. Run `/clear` between major phases to prevent context rot
4. Use `/gsd:discuss-phase` for complex visual/API features
5. Archive completed milestones with `/gsd:cleanup`
6. Map existing codebases before adding features

## Error Recovery

| Issue | Solution |
|-------|----------|
| Plan fails mid-execution | Re-run `/gsd:execute-phase`, skips completed plans |
| Context window full | `/clear` then `/gsd:progress` to resume |
| Dependencies wrong | Edit plan frontmatter, re-execute |
| Gaps found after phase | `/gsd:plan-phase {n} --gaps` then `/gsd:execute-phase {n} --gaps-only` |

## Gap Closure Cycle

```
1. VERIFICATION.md shows gaps
2. /gsd:plan-phase 3 --gaps
   → Creates 3.1-{N}-PLAN.md with gap_closure: true
3. /gsd:execute-phase 3 --gaps-only
   → Runs only gap closure plans
4. Verifier re-runs automatically
```

