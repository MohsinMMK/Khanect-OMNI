# GSD File Templates
Last Updated: 2026-02-26


## PROJECT.md

```markdown
# {Project Name}

## Vision

One sentence describing the ultimate goal.

## Core Value

The ONE thing that must work for this to be valuable.

## Goals

1. **Primary:** Main user-facing outcome
2. **Secondary:** Additional outcomes
3. **Success metric:** How we know it worked

## Constraints

- **Budget:** Resource limits
- **Timeline:** Target dates
- **Technical:** Stack constraints
- **Scope:** What's excluded

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| [Decision] | [Why] | [Status] |

## Requirements

### Validated
- ✓ [Existing capability] — existing

### Active
- [ ] [Requirement 1]
- [ ] [Requirement 2]

### Out of Scope
- [Feature] — [why excluded]

---
*Last updated: [date] after [event]*
```

## REQUIREMENTS.md

```markdown
# Requirements

## v1 Requirements

### [Category]
- [ ] **REQ-ID**: Description [→ Phase N]

## v2 Requirements

- [ ] **REQ-ID**: Description

## Out of Scope

- [Feature] — [reason]

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| REQ-01 | 1 | [ ] |
```

## ROADMAP.md

```markdown
# Roadmap

## Overview

- **Total Phases:** N
- **v1 Requirements:** X mapped

## Phases

### Phase N: [Name]
- **Goal:** One sentence
- **Requirements:** [REQ-01, REQ-02]
- **Success Criteria:**
  1. [Observable outcome]
  2. [Observable outcome]

## Progress

| Phase | Status | Completed | Plans |
|-------|--------|-----------|-------|
| 1 | [In Progress ⏳] | — | 0/3 |
| 2 | [Pending ⏸] | — | — |

---
*Last updated: [date]*
```

## STATE.md

```markdown
# Project State

## Current Position

**Phase:** N — [Name]
**Status:** [In Progress | Blocked | Complete]

## Completed

- Phase 1: [Name] — [date]
- Phase 2: [Name] — [date]

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| [date] | [Decision] | [Why] |

## Blockers

- [ ] [Blocker description] — [resolution plan]

## Next Actions

1. [Next step]
2. [Following step]

---
*Last updated: [date]*
```

## PLAN.md

```markdown
---
plan_id: 01-1
phase: 1
phase_name: Foundation
gap_closure: false
objective: One clear sentence describing outcome
req_ids: [REQ-01, REQ-02]
---

<context>
**Dependencies:** [none | 01-1, 01-2]
**Blocks:** [none | 01-4]
**Autonomous:** [true | false]
**Estimated Tasks:** N
</context>

<execution>

## Task 1: [Action]
**Files:** [create | modify] path/to/file
**Prompt:**
Specific instruction for what to implement. Include:
- Expected behavior
- Input/output examples
- Edge cases to handle
- Testing approach

## Task 2: [Action]
...

</execution>

<verification>
- [ ] [Observable outcome 1]
- [ ] [Observable outcome 2]
- [ ] [Integration test]
</verification>

<notes>
- Design decision: [rationale]
- Known limitation: [description]
</notes>
```

## SUMMARY.md (created by executor)

```markdown
---
plan_id: 01-1
status: [complete | failed | checkpoint]
started: [ISO date]
completed: [ISO date]
---

## What Was Built

Brief description of outcome.

## Key Files

### Created
- `path/to/file` — [purpose]

### Modified
- `path/to/file` — [change]

## Deviations

| Planned | Actual | Rationale |
|---------|--------|-----------|
| [Plan] | [What happened] | [Why] |

## Self-Check

- [ ] All tasks executed
- [ ] Each task committed
- [ ] Verification criteria met

## Issues

- [Issue description and resolution]

## Next

- [What this enables]
```

## VERIFICATION.md

```markdown
---
phase: N
status: [passed | human_needed | gaps_found]
date: [ISO date]
---

## Must-Haves Verification

| Requirement | Check | Status |
|-------------|-------|--------|
| REQ-01 | [how verified] | ✓ |
| REQ-02 | [how verified] | ✗ |

## Score

**N/M** must-haves verified

## Gaps (if gaps_found)

| ID | Requirement | Gap | Severity |
|----|-------------|-----|----------|
| G1 | REQ-02 | [what's missing] | [high/medium/low] |

## Human Verification Needed (if human_needed)

1. [Manual test to perform]
2. [Visual/design check]

## Automated Tests

```bash
# Commands to verify
npm test
npm run test:e2e
```
```

