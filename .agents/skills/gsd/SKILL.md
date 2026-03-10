---
name: gsd
description: Wrapper skill for the comprehensive GSD project management system in `.claude/get-shit-done/`
---

# GSD (Get Shit Done) Skill

> Wrapper skill for the comprehensive GSD project management system in `.claude/get-shit-done/`

## Overview

GSD is a complete project management system for solo developers using AI agents. It provides structured workflows for planning, executing, verifying, and completing development work.

**Location:** `.claude/get-shit-done/` (90+ files)

## When to Use GSD

Use this skill when:
- Starting a **new project** or milestone
- Planning **multi-phase work** with dependencies
- Need **structured verification** before completion
- Want **milestone tracking** and progress monitoring
- Working on **complex features** requiring research, planning, and execution

## GSD vs Other Skills

| Use Case | Use This |
|----------|----------|
| Simple bug fix | `systematic-debugging` |
| Adding a component | `brainstorming` → implement |
| Multi-phase feature | **GSD** |
| New milestone/project | **GSD** |
| Code review | `requesting-code-review` / `receiving-code-review` |
| Writing tests | `test-driven-development` |

## How to Use

GSD commands are defined in `.claude/get-shit-done/commands.cjs` and implemented as `.cjs` files.

### Core Commands

| Command | File | Purpose |
|---------|------|---------|
| `init` | `init.cjs` | Initialize GSD for this project |
| `new-project` | `new-project.cjs` | Create a new project structure |
| `new-milestone` | `new-milestone.cjs` | Start a new milestone |
| `plan-phase` | `plan-phase.cjs` | Plan a phase of work |
| `execute-phase` | `execute-phase.cjs` | Execute a planned phase |
| `execute-plan` | `execute-plan.cjs` | Execute a full plan |
| `verify-work` | `verify-work.cjs` | Verify work before completion |
| `verify-phase` | `verify-phase.cjs` | Verify a phase |
| `complete-milestone` | `complete-milestone.cjs` | Complete a milestone |
| `audit-milestone` | `audit-milestone.cjs` | Audit milestone progress |
| `resume-project` | `resume-project.cjs` | Resume a paused project |
| `discuss-phase` | `discuss-phase.cjs` | Discuss phase details |

### Quick Reference Commands

| Command | File | Purpose |
|---------|------|---------|
| `quick` | `quick.cjs` | Quick task execution |
| `help` | `help.cjs` | Show GSD help |
| `progress` | `progress.cjs` | Show project progress |
| `check-todos` | `check-todos.cjs` | Check todo items |
| `state` | `state.cjs` | Show current state |

### Planning Commands

| Command | File | Purpose |
|---------|------|---------|
| `plan-phase` | `plan-phase.cjs` | Plan a phase |
| `plan-milestone-gaps` | `plan-milestone-gaps.cjs` | Plan gap filling |
| `research` | `research.cjs` | Research phase |
| `discovery-phase` | `discovery-phase.cjs` | Discovery work |

### Verification Commands

| Command | File | Purpose |
|---------|------|---------|
| `verify-work` | `verify-work.cjs` | Verify work |
| `verify-phase` | `verify-phase.cjs` | Verify phase |
| `verify.cjs` | `verify.cjs` | Core verification logic |
| `validate-phase` | `validate-phase.cjs` | Validate phase |

## Protocol

### Starting GSD Work

1. **Check if GSD is initialized:**
   ```bash
   Test-Path .gsd/state.json
   ```

2. **If not initialized:**
   - Read `.claude/get-shit-done/init.cjs`
   - Run initialization logic

3. **For new work:**
   - Read `.claude/get-shit-done/new-milestone.cjs` or `new-project.cjs`
   - Follow the command's protocol

### During Work

- Use `plan-phase.cjs` before starting complex work
- Use `execute-phase.cjs` or `execute-plan.cjs` to run planned work
- Use `verify-work.cjs` before claiming completion

### Completing Work

- Always run `verify-phase.cjs` or `verify-work.cjs`
- Use `complete-milestone.cjs` when milestone is done
- Use `audit-milestone.cjs` for progress review

## Key Files

| File | Purpose |
|------|---------|
| `.claude/get-shit-done/core.cjs` | Core GSD logic |
| `.claude/get-shit-done/state.cjs` | State management |
| `.claude/get-shit-done/phase.cjs` | Phase management |
| `.claude/get-shit-done/milestone.cjs` | Milestone management |
| `.claude/get-shit-done/commands.cjs` | Command definitions |
| `.claude/get-shit-done/gsd-tools.cjs` | Tool utilities |
| `.claude/get-shit-done/context.cjs` | Context management |
| `.claude/get-shit-done/verify.cjs` | Verification logic |
| `.claude/get-shit-done/checkpoints.md` | Checkpoint patterns |
| `.claude/get-shit-done/verification-patterns.md` | Verification patterns |

## Project State

GSD stores project state in `.gsd/` directory:
- `.gsd/state.json` — Current project state
- `.gsd/milestones/` — Milestone definitions
- `.gsd/phases/` — Phase plans
- `.gsd/checkpoints/` — Checkpoint records

## Integration with Other Skills

GSD can invoke other skills:
- **Planning phase:** May use `writing-plans` skill
- **Execution phase:** May use `subagent-driven-development` skill
- **Verification:** Uses `verification-before-completion` patterns
- **Debugging:** Can delegate to `systematic-debugging`

## Example Usage

```markdown
User: "I need to implement a new appointment booking feature"

Agent:
1. Read SKILL.md for GSD
2. Check if GSD is initialized
3. Read `.claude/get-shit-done/new-milestone.cjs`
4. Create milestone: "Appointment Booking Feature"
5. Plan phases:
   - Phase 1: Research and design
   - Phase 2: Database schema
   - Phase 3: API implementation
   - Phase 4: UI components
   - Phase 5: Testing and verification
6. Execute phases using `execute-phase.cjs`
7. Verify using `verify-work.cjs`
8. Complete using `complete-milestone.cjs`
```

## Reference Documentation

For detailed GSD documentation, see:
- `.claude/get-shit-done/SUMMARY.md` (if exists)
- `.claude/get-shit-done/ARCHITECTURE.md`
- `.claude/get-shit-done/STACK.md`
- `.claude/get-shit-done/PITFALLS.md`
- `.claude/get-shit-done/VALIDATION.md`

## Commands Quick Reference

```bash
# Lifecycle
init              - Initialize GSD
new-project       - Create new project
new-milestone     - Start new milestone
complete-milestone - Finish milestone

# Planning
plan-phase        - Plan a phase
plan-milestone-gaps - Plan gap filling
discovery-phase   - Discovery work
research          - Research phase

# Execution
execute-phase     - Execute a phase
execute-plan      - Execute full plan
quick             - Quick execution

# Verification
verify-work       - Verify work
verify-phase      - Verify phase
validate-phase    - Validate phase
audit-milestone   - Audit milestone

# Information
help              - Show help
progress          - Show progress
state             - Show state
check-todos       - Check todos
resume-project    - Resume project
```
