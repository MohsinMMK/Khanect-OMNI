# GSD Workflow Details
Last Updated: 2026-02-26


## new-project Workflow

### Step 1: Setup
```bash
# Initialize GSD tools
INIT=$(node ~/.claude/get-shit-done/bin/gsd-tools.cjs init new-project)
# Parse: project_exists, has_git, is_brownfield, needs_codebase_map, model profiles
```

### Step 2: Brownfield Detection
If `needs_codebase_map` is true:
- Ask: "Map codebase first or skip?"
- If map: Run `/gsd:map-codebase` then return

### Step 3: Deep Questioning
- Ask: "What do you want to build?"
- Follow threads with intelligent follow-ups
- Probe: motivations, constraints, edge cases, what's decided
- Decision gate: "Ready to create PROJECT.md?"

### Step 4: Write PROJECT.md
- Synthesize from questioning
- Include: Vision, Core Value, Goals, Constraints, Key Decisions
- Initialize requirements: Validated (brownfield) or Active (greenfield)
- Commit: `docs: initialize project`

### Step 5: Workflow Preferences
Ask (or use defaults):
- Mode: yolo | interactive
- Depth: quick | standard | comprehensive
- Execution: parallel | sequential
- Git tracking: yes | no
- Research: yes | no
- Plan check: yes | no
- Verifier: yes | no
- Model profile: quality | balanced | budget

Write `.planning/config.json`

### Step 6: Research Decision
Ask: "Research domain before defining requirements?"

If yes, spawn 4 parallel researchers:
1. Stack researcher → STACK.md
2. Features researcher → FEATURES.md
3. Architecture researcher → ARCHITECTURE.md
4. Pitfalls researcher → PITFALLS.md

Then synthesizer → SUMMARY.md

### Step 7: Define Requirements
- Present features by category (table stakes vs differentiators)
- Ask for v1 scope per category
- Check for gaps (user additions)
- Validate against core value
- Generate REQUIREMENTS.md with REQ-IDs
- Commit: `docs: define v1 requirements`

### Step 8: Create Roadmap
Spawn gsd-roadmapper agent:
- Input: PROJECT.md, REQUIREMENTS.md, research/SUMMARY.md, config.json
- Output: ROADMAP.md, STATE.md, updated REQUIREMENTS.md (traceability)

Approval gate: "Does this roadmap work?"

---

## execute-phase Workflow

### Step 1: Initialize
```bash
INIT=$(node ~/.claude/get-shit-done/bin/gsd-tools.cjs init execute-phase "${PHASE_ARG}")
# Parse: phase_found, phase_dir, plans, parallelization, models
```

### Step 2: Branching
If branching_strategy is "phase" or "milestone":
```bash
git checkout -b "$BRANCH_NAME" || git checkout "$BRANCH_NAME"
```

### Step 3: Discover Plans
```bash
PLAN_INDEX=$(node ~/.claude/get-shit-done/bin/gsd-tools.cjs phase-plan-index "${PHASE_NUMBER}")
# Parse: waves, plans, incomplete, has_checkpoints
```

Skip plans with `has_summary: true`

### Step 4: Execute Waves
For each wave:
1. **Describe what's being built** — Read plan objectives, explain approach
2. **Spawn executor agents** — One per plan, parallel if configured
3. **Wait for completion** — Task blocks until all done
4. **Spot-check claims** — Verify SUMMARY.md exists, commits present
5. **Handle failures** — Report, ask continue/stop
6. **Handle checkpoints** — Present to user if not autonomous
7. **Proceed to next wave**

### Step 5: Verify Phase Goal
Spawn gsd-verifier:
- Check must-haves against codebase
- Cross-reference REQ-IDs
- Create VERIFICATION.md

Handle status:
- `passed` → Update roadmap
- `human_needed` → Present for manual testing
- `gaps_found` → Offer `/gsd:plan-phase {X} --gaps`

### Step 6: Update Roadmap
```bash
COMPLETION=$(node ~/.claude/get-shit-done/bin/gsd-tools.cjs phase complete "${PHASE_NUMBER}")
# Updates ROADMAP.md, STATE.md, REQUIREMENTS.md
```

Commit: `docs(phase-X): complete phase execution`

### Step 7: Offer Next
If auto-advance enabled and verification passed:
- Run transition workflow
- Auto-advance to next phase

Else: End, user runs `/gsd:progress` or next command

---

## plan-phase Workflow

### Step 1: Load Context
- Read STATE.md (current position)
- Read ROADMAP.md (phase goal, requirements)
- Read {phase}-CONTEXT.md (if exists, preferences)

### Step 2: Check Config
From config.json:
- If `workflow.research: true` → Research first
- If `workflow.plan_check: true` → Verify after planning

### Step 3: Research (if enabled)
Spawn gsd-phase-researcher:
- Dimension: stack, patterns, integration, pitfalls
- Input: phase goal, previous phase outputs
- Output: {phase_num}-RESEARCH.md

### Step 4: Create Plans
Spawn gsd-planner:
- Create 2-3 atomic plans
- Each plan: 5-15 tasks, clear objective, dependencies mapped
- Plans small enough for fresh 200k context

### Step 5: Verify Plans (if enabled)
Spawn gsd-plan-checker:
- Verify each plan achieves its objective
- Check dependencies are valid
- Return pass or revision notes

If revision needed: Loop back to planner with feedback

---

## verify-work Workflow

### Step 1: Load Context
```bash
PHASE_INFO=$(node ~/.claude/get-shit-done/bin/gsd-tools.cjs find-phase "${PHASE_NUMBER}")
# Get phase_dir, requirements
```

### Step 2: Spawn Verifier
```
Task(
  subagent_type="gsd-verifier",
  prompt="Verify phase {N} achieved its goal.
  Phase directory: {phase_dir}
  Phase goal: {from ROADMAP}
  Requirements: {REQ-IDs}
  Check must-haves, create VERIFICATION.md"
)
```

### Step 3: Handle Results

**If passed:**
```
## ✓ Phase {N}: {Name} — Verified
All must-haves confirmed. N/N requirements verified.
```

**If human_needed:**
```
## ✓ Phase {N}: {Name} — Human Verification Required
All automated checks passed. N items need human testing:

[List from VERIFICATION.md]

"approved" → continue | Report issues → gap closure
```

**If gaps_found:**
```
## ⚠ Phase {N}: {Name} — Gaps Found

**Score:** N/M must-haves verified

### What's Missing
[Gap summaries]

---
## ▶ Next Up
`/gsd:plan-phase {N} --gaps`
```

---

## map-codebase Workflow

### Step 1: Analyze Structure
Discover:
- Package files (package.json, requirements.txt, etc.)
- Source directories
- Configuration files
- Test structure

### Step 2: Spawn Mappers
Parallel agents (one per dimension):
1. **Stack mapper** → technologies, versions, dependencies
2. **Architecture mapper** → components, data flow, boundaries
3. **Conventions mapper** → coding patterns, file organization
4. **Concerns mapper** → issues, debt, risks

### Step 3: Write Outputs
- `.planning/codebase/STACK.md`
- `.planning/codebase/ARCHITECTURE.md`
- `.planning/codebase/CONVENTIONS.md`
- `.planning/codebase/CONCERNS.md`

---

## Checkpoint Handling

### Types

**human-verify:**
- Present: What was built, what needs approval
- User responds: "approved" or issue description
- Continue: Spawn continuation agent

**decision:**
- Present: Options with trade-offs
- User selects: Option or custom
- Continue: Spawn with selection

**human-action:**
- Present: External task needed (auth, purchase, etc.)
- User responds: "done" or issue
- Continue: Verify action completed

### Continuation Protocol

Instead of resume (which has serialization issues), spawn fresh agent:

```
Task(
  prompt="Continue plan {id} from checkpoint.
  
  Completed tasks:
  {table}
  
  Resume at: Task {N} — {name}
  
  User response: {approved | selection | done}
  
  Verify previous commits, continue from resume point."
)
```

