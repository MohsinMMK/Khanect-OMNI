# Graph Report - apps/web-vite/app/components/settings/**/*  (2026-06-02)

## Corpus Check
- 5 files · ~2,359 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 25 nodes · 21 edges · 5 communities (4 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-settings 0|components-settings 0]]
- [[_COMMUNITY_components-settings 1|components-settings 1]]
- [[_COMMUNITY_components-settings 2|components-settings 2]]

## God Nodes (most connected - your core abstractions)
1. `getInitials()` - 2 edges
2. `AccountSettings()` - 2 edges
3. `AccountSettingsFormSchema` - 1 edges
4. `ALLOWED_AVATAR_TYPES` - 1 edges
5. `AccountSettingsProps` - 1 edges
6. `LANGUAGE_OPTIONS` - 1 edges
7. `TIMEZONE_OPTIONS` - 1 edges
8. `APPOINTMENT_OPTIONS` - 1 edges
9. `MEDICATION_OPTIONS` - 1 edges
10. `TASK_OPTIONS` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (5 total, 1 thin omitted)

### Community 0 - "components-settings 0"
Cohesion: 0.25
Nodes (4): APPOINTMENT_OPTIONS, MEDICATION_OPTIONS, ReminderSelectProps, TASK_OPTIONS

### Community 1 - "components-settings 1"
Cohesion: 0.33
Nodes (5): AccountSettings(), AccountSettingsFormSchema, AccountSettingsProps, ALLOWED_AVATAR_TYPES, getInitials()

## Knowledge Gaps
- **9 isolated node(s):** `AccountSettingsFormSchema`, `ALLOWED_AVATAR_TYPES`, `AccountSettingsProps`, `LANGUAGE_OPTIONS`, `TIMEZONE_OPTIONS` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `AccountSettingsFormSchema`, `ALLOWED_AVATAR_TYPES`, `AccountSettingsProps` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._