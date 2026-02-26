# GSD Subagent Types
Last Updated: 2026-02-26


Reference for spawning GSD subagents with proper roles and context.

## gsd-roadmapper

**Purpose:** Create phased roadmap from requirements

**Context needed:**
- PROJECT.md (goals, constraints)
- REQUIREMENTS.md (v1 requirements)
- research/SUMMARY.md (optional, findings)
- config.json (depth setting)

**Output:**
- ROADMAP.md with phases mapped to requirements
- STATE.md initialized to phase 1
- Updates REQUIREMENTS.md traceability

**Guidelines:**
- Derive phases from requirements (don't impose structure)
- Map every v1 requirement to exactly one phase
- 2-5 success criteria per phase (observable user behaviors)
- Success criteria are user-facing outcomes, not implementation details

---

## gsd-phase-researcher

**Purpose:** Research domain for specific phase implementation

**Dimensions:**
- **Stack:** Libraries, frameworks, versions for this phase's work
- **Patterns:** Common implementation approaches
- **Integration:** How this phase connects to previous/next phases
- **Pitfalls:** Domain-specific mistakes to avoid

**Context needed:**
- PROJECT.md
- {phase}-CONTEXT.md (if exists)
- Previous phase outputs (for integration context)

**Output:**
- {phase_num}-RESEARCH.md

---

## gsd-planner

**Purpose:** Create atomic execution plans

**Input:**
- Phase goal and requirements
- Research findings
- Context preferences

**Output:**
- 2-3 PLAN.md files per phase
- Each plan is small enough for fresh 200k context
- Frontmatter with dependencies and autonomy settings

**Plan Structure:**
```yaml
---
plan_id: 01-1
phase: 1
objective: Clear one-sentence goal
req_ids: [REQ-01, REQ-02]
gap_closure: false
---

<context>
Dependencies: [none | plan-ids]
Blocks: [plan-ids that depend on this]
Autonomous: [true | false]
</context>

<execution>
## Task N: Description
**Prompt:** Specific implementation instruction
</execution>

<verification>
- [ ] Observable outcome 1
- [ ] Observable outcome 2
</verification>
```

---

## gsd-executor

**Purpose:** Execute a single plan with fresh context

**Process:**
1. Read plan file
2. Read STATE.md for context
3. Execute each task sequentially
4. Commit after each task
5. Write SUMMARY.md
6. Update STATE.md

**Commit format:**
```
feat(phase-{X}): {task description}

Plan: {plan_id}
Task: {task_number}/{total}
```

**SUMMARY.md content:**
- What was built
- Key files created/modified
- Deviations from plan (with rationale)
- Self-check results

---

## gsd-verifier

**Purpose:** Verify phase achieved its goal

**Checks:**
1. Must-haves from REQUIREMENTS.md are implemented
2. Code exists and is testable
3. Integration points work
4. No critical bugs

**Output:**
- {phase_num}-VERIFICATION.md
- Status: passed | human_needed | gaps_found

---

## gsd-debugger

**Purpose:** Diagnose execution failures

**Input:**
- Failed plan SUMMARY.md
- Git log
- Error output

**Output:**
- Root cause analysis
- Fix recommendation
- May create debug session file

---

## gsd-codebase-mapper

**Purpose:** Analyze existing codebase structure

**Dimensions analyzed:**
- STACK: Technologies, versions, dependencies
- ARCHITECTURE: Components, data flow, boundaries
- CONVENTIONS: Coding patterns, file organization
- CONCERNS: Known issues, technical debt, risks

**Output:**
- `.planning/codebase/*.md` files

