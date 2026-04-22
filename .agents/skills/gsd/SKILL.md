---
name: gsd
description: Get Shit Done - Universal project management system for AI agents (Kimi, Claude, Codex, Gemini)
---

# GSD (Get Shit Done) Skill

> Universal project management system for AI agents — works with **Kimi Code**, **Claude Code**, **Codex**, **Gemini CLI**, **Kilo**, **OpenCode**, and more.

## Overview

GSD v1.38.3 is a complete meta-prompting and spec-driven development system. It provides structured workflows for planning, executing, verifying, and completing development work across any LLM tool.

| Component | Location | Count |
|-----------|----------|-------|
| **Commands** | `.claude/commands/gsd/*.md` | 81 |
| **Workflows** | `.claude/get-shit-done/workflows/*.md` | 78 |
| **Templates** | `.claude/get-shit-done/templates/*.md` | 30+ |
| **References** | `.claude/get-shit-done/references/*.md` | 40+ |
| **Agents** | `.claude/agents/gsd-*.md` | 33 |

## When to Use GSD

Use GSD when:
- Starting a **new project** or milestone
- Planning **multi-phase work** with dependencies
- Need **structured verification** before completion
- Want **milestone tracking** and progress monitoring
- Working on **complex features** requiring research, planning, and execution
- Need **debugging forensics** or **code review** orchestration
- Want **autonomous execution** with checkpointing

## GSD vs Other Skills

| Use Case | Use This |
|----------|----------|
| Simple bug fix | `systematic-debugging` |
| Adding a component | `brainstorming` → implement |
| Multi-phase feature | **GSD** |
| New milestone/project | **GSD** |
| Code review | `requesting-code-review` / `receiving-code-review` |
| Writing tests | `test-driven-development` |
| UI/UX design work | **GSD** (`/gsd-sketch`, `/gsd-ui-phase`) |

## Cross-Model Usage

### For Kimi Code
Read the command file directly, then execute the referenced workflow:

```markdown
User: "Start a new milestone for user authentication"

Agent:
1. Read .claude/commands/gsd/new-milestone.md
2. Read the workflow it references (.claude/get-shit-done/workflows/new-milestone.md)
3. Follow the workflow steps
```

### For Claude Code
Use slash commands if configured:
```
/gsd:new-project
/gsd:new-milestone
/gsd:plan-phase
/gsd:execute-phase
/gsd:verify-work
```

### For Codex / Gemini CLI / Kilo / OpenCode
Read the command markdown file and follow its instructions, or directly read workflows from `.claude/get-shit-done/workflows/`.

## Core Commands (81 Total)

### Lifecycle Commands
| Command | Purpose | File |
|---------|---------|------|
| `new-project` | Initialize a new project | `.claude/commands/gsd/new-project.md` |
| `new-milestone` | Start a new milestone | `.claude/commands/gsd/new-milestone.md` |
| `complete-milestone` | Finish a milestone | `.claude/commands/gsd/complete-milestone.md` |
| `audit-milestone` | Audit milestone progress | `.claude/commands/gsd/audit-milestone.md` |
| `pause-work` | Pause current work | `.claude/commands/gsd/pause-work.md` |
| `resume-work` | Resume paused work | `.claude/commands/gsd/resume-work.md` |
| `new-workspace` | Create new workspace | `.claude/commands/gsd/new-workspace.md` |
| `remove-workspace` | Remove a workspace | `.claude/commands/gsd/remove-workspace.md` |
| `list-workspaces` | List all workspaces | `.claude/commands/gsd/list-workspaces.md` |
| `manager` | Manager mode | `.claude/commands/gsd/manager.md` |
| `import` | Import existing project | `.claude/commands/gsd/import.md` |
| `from-gsd2` | Migrate from GSD-2 format | `.claude/commands/gsd/from-gsd2.md` |

### Planning Commands
| Command | Purpose | File |
|---------|---------|------|
| `plan-phase` | Plan a phase of work | `.claude/commands/gsd/plan-phase.md` |
| `research-phase` | Research before planning | `.claude/commands/gsd/research-phase.md` |
| `discovery-phase` | Discovery work | `.claude/commands/gsd/discovery-phase.md` |
| `plan-milestone-gaps` | Plan gap filling | `.claude/commands/gsd/plan-milestone-gaps.md` |
| `add-phase` | Add a phase to milestone | `.claude/commands/gsd/add-phase.md` |
| `insert-phase` | Insert phase at position | `.claude/commands/gsd/insert-phase.md` |
| `remove-phase` | Remove a phase | `.claude/commands/gsd/remove-phase.md` |
| `debug` | Debug issues | `.claude/commands/gsd/debug.md` |
| `discuss-phase` | Discuss phase assumptions | `.claude/commands/gsd/discuss-phase.md` |
| `list-phase-assumptions` | List phase assumptions | `.claude/commands/gsd/list-phase-assumptions.md` |
| `explore` | Explore codebase area | `.claude/commands/gsd/explore.md` |
| `scan` | Scan for issues | `.claude/commands/gsd/scan.md` |
| `spec-phase` | Socratic spec refinement | `.claude/commands/gsd/spec-phase.md` |
| `ui-phase` | UI-focused phase planning | `.claude/commands/gsd/ui-phase.md` |
| `secure-phase` | Security-focused phase | `.claude/commands/gsd/secure-phase.md` |
| `ai-integration-phase` | AI framework selection | `.claude/commands/gsd/ai-integration-phase.md` |

### Execution Commands
| Command | Purpose | File |
|---------|---------|------|
| `execute-phase` | Execute a planned phase | `.claude/commands/gsd/execute-phase.md` |
| `do` | Quick execution | `.claude/commands/gsd/do.md` |
| `quick` | Quick task execution | `.claude/commands/gsd/quick.md` |
| `autonomous` | Autonomous mode | `.claude/commands/gsd/autonomous.md` |
| `add-tests` | Add tests to code | `.claude/commands/gsd/add-tests.md` |
| `add-todo` | Add a todo item | `.claude/commands/gsd/add-todo.md` |
| `fast` | Trivial inline tasks | `.claude/commands/gsd/fast.md` |
| `map-codebase` | Map codebase structure | `.claude/commands/gsd/map-codebase.md` |
| `milestone-summary` | Generate milestone summary | `.claude/commands/gsd/milestone-summary.md` |
| `note` | Take notes | `.claude/commands/gsd/note.md` |
| `thread` | Manage conversation threads | `.claude/commands/gsd/thread.md` |
| `workstreams` | Manage workstreams | `.claude/commands/gsd/workstreams.md` |
| `undo` | Undo last operation | `.claude/commands/gsd/undo.md` |
| `spike` | Rapid feasibility spike | `.claude/commands/gsd/spike.md` |
| `spike-wrap-up` | Package spike findings | `.claude/commands/gsd/spike-wrap-up.md` |
| `sketch` | UI design sketching | `.claude/commands/gsd/sketch.md` |
| `sketch-wrap-up` | Package sketch findings | `.claude/commands/gsd/sketch-wrap-up.md` |

### Verification Commands
| Command | Purpose | File |
|---------|---------|------|
| `verify-work` | Verify work before completion | `.claude/commands/gsd/verify-work.md` |
| `validate-phase` | Validate phase completion | `.claude/commands/gsd/validate-phase.md` |
| `ui-review` | UI/UX review | `.claude/commands/gsd/ui-review.md` |
| `audit-uat` | Verification debt tracking | `.claude/commands/gsd/audit-uat.md` |
| `health` | Project health check | `.claude/commands/gsd/health.md` |
| `audit-fix` | Fix audit findings | `.claude/commands/gsd/audit-fix.md` |
| `eval-review` | Retroactive AI eval audit | `.claude/commands/gsd/eval-review.md` |

### Information & Intelligence Commands
| Command | Purpose | File |
|---------|---------|------|
| `progress` | Show project progress | `.claude/commands/gsd/progress.md` |
| `check-todos` | Check todo items | `.claude/commands/gsd/check-todos.md` |
| `stats` | Show project stats | `.claude/commands/gsd/stats.md` |
| `ship` | Create PR from verified work | `.claude/commands/gsd/ship.md` |
| `review` | Cross-AI peer review | `.claude/commands/gsd/review.md` |
| `plant-seed` | Backlog parking lot | `.claude/commands/gsd/plant-seed.md` |
| `pr-branch` | Clean PR branches | `.claude/commands/gsd/pr-branch.md` |
| `help` | Show GSD help | `.claude/commands/gsd/help.md` |
| `settings` | View/edit settings | `.claude/commands/gsd/settings.md` |
| `forensics` | Analyze failures | `.claude/commands/gsd/forensics.md` |
| `next` | Get next actions | `.claude/commands/gsd/next.md` |
| `profile-user` | Profile user preferences | `.claude/commands/gsd/profile-user.md` |
| `reapply-patches` | Reapply patches after update | `.claude/commands/gsd/reapply-patches.md` |
| `review-backlog` | Review backlog items | `.claude/commands/gsd/review-backlog.md` |
| `session-report` | Generate session report | `.claude/commands/gsd/session-report.md` |
| `set-profile` | Set user profile | `.claude/commands/gsd/set-profile.md` |
| `update` | Update GSD system | `.claude/commands/gsd/update.md` |
| `cleanup` | Cleanup workspace | `.claude/commands/gsd/cleanup.md` |
| `analyze-dependencies` | Analyze project dependencies | `.claude/commands/gsd/analyze-dependencies.md` |
| `docs-update` | Update documentation | `.claude/commands/gsd/docs-update.md` |
| `intel` | Gather intelligence | `.claude/commands/gsd/intel.md` |
| `ingest-docs` | Ingest mixed docs to planning | `.claude/commands/gsd/ingest-docs.md` |
| `graphify` | Knowledge graph for planning | `.claude/commands/gsd/graphify.md` |

### Code Review Commands
| Command | Purpose | File |
|---------|---------|------|
| `code-review` | Request code review | `.claude/commands/gsd/code-review.md` |
| `code-review-fix` | Fix review feedback | `.claude/commands/gsd/code-review-fix.md` |
| `plan-review-convergence` | Cross-AI plan convergence | `.claude/commands/gsd/plan-review-convergence.md` |

## Protocol

### Starting GSD Work

1. **Read the command file** for what you want to do:
   ```
   Read: .claude/commands/gsd/new-milestone.md
   ```

2. **Follow the command's execution_context** — it references workflows:
   ```yaml
   execution_context:
     @.claude/get-shit-done/workflows/new-milestone.md
   ```

3. **Execute the workflow** end-to-end

### Project Structure Created by GSD

```
.planning/
├── PROJECT.md          # Project context and overview
├── config.json         # Workflow preferences
├── STATE.md            # Current project state
├── REQUIREMENTS.md     # Scoped requirements
├── ROADMAP.md          # Phase structure
├── research/           # Domain research
├── intel/              # Queryable codebase intelligence
├── spikes/             # Throwaway experiments
├── sketches/           # UI mockups and variants
└── sessions/           # Session records

.gsd/                   # GSD state (if used)
└── state.json
```

### Typical Workflow

```markdown
1. User: "Build a payment integration feature"

2. Agent reads: .claude/commands/gsd/new-milestone.md
   → References: .claude/get-shit-done/workflows/new-milestone.md

3. Agent executes workflow:
   → Gather context → Research → Requirements → Roadmap

4. Agent: "Milestone created. Run plan-phase for Phase 1?"

5. Agent reads: .claude/commands/gsd/plan-phase.md
   → References: .claude/get-shit-done/workflows/plan-phase.md

6. Agent executes phase planning

7. Agent reads: .claude/commands/gsd/execute-phase.md
   → References: .claude/get-shit-done/workflows/execute-phase.md

8. Agent executes implementation

9. Agent reads: .claude/commands/gsd/verify-work.md
   → References: .claude/get-shit-done/workflows/verify-work.md

10. Agent verifies and completes
```

## Key Workflow Files

| Workflow | Purpose |
|----------|---------|
| `new-project.md` | Initialize new project |
| `new-milestone.md` | Create milestone |
| `plan-phase.md` | Plan phase implementation |
| `execute-phase.md` | Execute planned work |
| `verify-work.md` | Verify before completion |
| `complete-milestone.md` | Finish milestone |
| `autonomous.md` | Autonomous execution mode |
| `add-tests.md` | Add tests to code |
| `discuss-phase.md` | Resolve gray areas before planning |
| `debug.md` | Systematic debugging |
| `spike.md` / `spike-wrap-up.md` | Feasibility spikes |
| `sketch.md` / `sketch-wrap-up.md` | UI design sketches |

## Templates

Available in `.claude/get-shit-done/templates/`:
- `project.md` — Project template
- `requirements.md` — Requirements template
- `roadmap.md` — Roadmap template
- `phase-prompt.md` — Phase plan template
- `spec.md` — Specification template
- `UAT.md` — User acceptance testing
- `AI-SPEC.md` — AI integration spec
- `UI-SPEC.md` — UI specification
- `SECURITY.md` — Security checklist
- `VALIDATION.md` — Validation report
- `DEBUG.md` — Debug session template

*Plus 20+ additional templates for research, summaries, codebase analysis, and more.*

## Integration with Other Skills

GSD works alongside other skills:
- **Planning phase:** May use `writing-plans` skill
- **Execution phase:** May use `subagent-driven-development` skill
- **Verification:** Uses `verification-before-completion` patterns
- **Debugging:** Can delegate to `systematic-debugging`
- **UI/UX:** Can use `coss-ui-ux` or `ui-ux-pro-max` skills

## SDK Query Layer (v1.36+)

GSD now supports `gsd-sdk query` for programmatic access:
```bash
# Check state
gsd-sdk query state load

# Get roadmap
gsd-sdk query roadmap analyze

# Mark phase complete
gsd-sdk query phase complete 01

# Commit planning artifacts
gsd-sdk query commit "feat(01): implement auth" PROJECT.md ROADMAP.md
```

See `docs/CLI-TOOLS.md` in the GSD package for full command reference.

## Model-Specific Notes

### Kimi Code
- Commands are markdown files — read them as skills
- Workflows are also markdown — follow the process sections
- Use relative paths starting from project root
- When a command references a workflow via `execution_context`, read that workflow file next

### Claude Code
- Can use `/gsd:<command>` if commands are registered
- Otherwise read `.claude/commands/gsd/<command>.md`

### Codex / Gemini CLI / Kilo / OpenCode
- Read command files directly
- Follow the `<process>` sections in workflow files
- Use file references in `execution_context`

## Commands Quick Reference

```
# Lifecycle (12)
new-project, new-milestone, complete-milestone, audit-milestone
pause-work, resume-work, new-workspace, remove-workspace, list-workspaces
manager, import, from-gsd2

# Planning (16)
plan-phase, research-phase, discovery-phase, plan-milestone-gaps
add-phase, insert-phase, remove-phase, debug, discuss-phase
list-phase-assumptions, spec-phase, ui-phase, secure-phase
ai-integration-phase, explore, scan

# Execution (18)
execute-phase, do, quick, fast, autonomous, add-tests, add-todo
map-codebase, milestone-summary, note, thread, workstreams
spike, spike-wrap-up, sketch, sketch-wrap-up, undo, next

# Verification (7)
verify-work, validate-phase, ui-review, audit-uat, health
audit-fix, eval-review

# Information (21)
progress, check-todos, stats, help, settings, cleanup
forensics, plant-seed, pr-branch, review, reapply-patches
review-backlog, session-report, profile-user, set-profile
update, analyze-dependencies, docs-update, intel, ingest-docs
graphify, ship

# Communication (3)
note, discuss-phase, thread

# Code Review (3)
code-review, code-review-fix, plan-review-convergence

# Backlog (3)
plant-seed, add-backlog, review-backlog

# Community (1)
join-discord
```

## Updates

To check for and install updates:
```bash
/gsd:update
```

Or manually:
```bash
npx -y get-shit-done-cc@latest --claude --local
```

---

GSD Version: 1.38.3
Last Updated: 2026-04-22
