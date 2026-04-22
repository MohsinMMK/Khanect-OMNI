---
name: using-superpowers
description: Use when starting any conversation. Establishes how to discover and use skills in Kimi Code CLI. Requires reading relevant skills before any response or action.
---

If you were dispatched as a subagent to execute a specific task, skip this skill.

<EXTREMELY-IMPORTANT>
If you think there is even a 1% chance a skill might apply to what you are doing, you ABSOLUTELY MUST read the skill.

IF A SKILL APPLIES TO YOUR TASK, YOU DO NOT HAVE A CHOICE. YOU MUST USE IT.

This is not negotiable. This is not optional. You cannot rationalize your way out of this.
</EXTREMELY-IMPORTANT>

## Instruction Priority

User instructions (CLAUDE.md, AGENTS.md, direct requests) > Skills > Default system prompt. The user is always in control.

## How Skills Work in Kimi

- **Auto-discovery:** Kimi scans skill directories at startup and injects metadata into the system prompt
- **Auto-load:** Kimi reads a skill's `SKILL.md` via `ReadFile` when task context matches
- **Manual load:** `/skill:<name>` forces loading a skill; `/flow:<name>` for flow skills
- **Process:** Read the skill → announce "Using [skill] to [purpose]" → follow it exactly → use `SetTodoList` for checklists

## The Rule

**Read relevant skills BEFORE any response or action.** Even a 1% chance means you should read it. If it turns out to be wrong, you don't need to use it.

## Red Flags

These thoughts mean STOP—you're rationalizing:

| Thought | Reality |
|---------|---------|
| "This is just a simple question" | Questions are tasks. Check for skills. |
| "I need more context first" | Skill check comes BEFORE clarifying questions. |
| "Let me explore the codebase first" | Skills tell you HOW to explore. Check first. |
| "This doesn't need a formal skill" | If a skill exists, use it. |
| "I remember this skill" | Skills evolve. Read current version. |
| "The skill is overkill" | Simple things become complex. Use it. |
| "I'll just do this one thing first" | Check BEFORE doing anything. |
| "I know what that means" | Knowing the concept ≠ using the skill. Read it. |

## Skill Priority

When multiple skills apply:

1. **Process skills first** (brainstorming, debugging) — determine HOW to approach
2. **Implementation skills second** (frontend-design, mcp-builder) — guide execution

"Let's build X" → brainstorming first. "Fix this bug" → debugging first.

## Skill Types

**Rigid** (TDD, debugging): Follow exactly. Don't adapt away discipline.

**Flexible** (patterns): Adapt principles to context.

The skill itself tells you which.

## User Instructions

Instructions say WHAT, not HOW. "Add X" or "Fix Y" doesn't mean skip workflows.
