# AGENTS.md - Khanect Omni Health

> Codex project instructions. This file is automatically loaded into context.

## Base Project Context

- Use `CLAUDE.md` as the baseline project guide (architecture, commands, constraints).
- If this file conflicts with `CLAUDE.md`, follow this file for agent-behavior rules.

## Slash Commands

- `/agent <design request>`
  - Intent: run a dedicated UI designer skill workflow for design-heavy tasks.
  - Required behavior:
    1. Invoke skill: `.agents/skills/ui-designer/SKILL.md`.
    2. Follow that skill's protocol (context discovery -> design execution -> handoff).
    3. Within that flow, use `superdesign` first and `frontend-design` second.
    4. Preserve existing design-system tokens and layout conventions unless the user asks to change them.
    5. Ensure desktop and mobile responsiveness for changed UI.

- `/agent-help`
  - Return quick usage examples and expected `/agent` behavior.

- `/ux-research <research request>`
  - Intent: run a dedicated UX researcher skill workflow for discovery, validation, and insight synthesis.
  - Required behavior:
    1. Invoke skill: `.agents/skills/ux-researcher/SKILL.md`.
    2. Follow that skill's protocol (research planning -> implementation -> impact excellence).
    3. Start with the mandatory research-context request payload.
    4. Ground recommendations in evidence and measurable success metrics.

- `/ux-research-help`
  - Return quick usage examples and expected `/ux-research` behavior.

## Usage Examples

- `/agent redesign the analytics dashboard to feel editorial and high-contrast`
- `/agent improve the patient detail page hierarchy without changing brand colors`
- `/ux-research analyze why appointment booking drop-off increased on mobile`
- `/ux-research design a usability study for provider dashboard onboarding`

## Skills

- `coss-ui-ux`: Use when implementing or restyling frontend UI with COSS-style Base UI/shadcn component patterns (forms, sheets, selects, skeleton/loading states). Includes official COSS catalog reference in `references/coss-ui-catalog.md`.  
  File: `.agents/skills/coss-ui-ux/SKILL.md`
