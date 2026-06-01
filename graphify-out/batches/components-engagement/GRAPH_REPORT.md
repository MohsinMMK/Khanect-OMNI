# Graph Report - apps/web-vite/app/components/engagement/**/*  (2026-06-02)

## Corpus Check
- 4 files · ~2,071 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 27 nodes · 24 edges · 5 communities (1 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-engagement 0|components-engagement 0]]
- [[_COMMUNITY_components-engagement 1|components-engagement 1]]
- [[_COMMUNITY_components-engagement 2|components-engagement 2]]
- [[_COMMUNITY_components-engagement 3|components-engagement 3]]
- [[_COMMUNITY_components-engagement 4|components-engagement 4]]

## God Nodes (most connected - your core abstractions)
1. `groupByDate()` - 2 edges
2. `RemindersManager()` - 2 edges
3. `AppointmentRemindersProps` - 1 edges
4. `LANGUAGE_LABELS` - 1 edges
5. `CATEGORY_LABELS` - 1 edges
6. `HealthEducationProps` - 1 edges
7. `HealthTimelineProps` - 1 edges
8. `Channel` - 1 edges
9. `Template` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (5 total, 4 thin omitted)

### Community 2 - "components-engagement 2"
Cohesion: 0.40
Nodes (3): CATEGORY_LABELS, HealthEducationProps, LANGUAGE_LABELS

## Knowledge Gaps
- **7 isolated node(s):** `AppointmentRemindersProps`, `LANGUAGE_LABELS`, `CATEGORY_LABELS`, `HealthEducationProps`, `HealthTimelineProps` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `AppointmentRemindersProps`, `LANGUAGE_LABELS`, `CATEGORY_LABELS` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._