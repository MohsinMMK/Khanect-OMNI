# Graph Report - apps/web-vite/app/components/facilities/**/*  (2026-06-02)

## Corpus Check
- 6 files · ~1,915 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 28 nodes · 29 edges · 6 communities (3 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-facilities 0|components-facilities 0]]
- [[_COMMUNITY_components-facilities 1|components-facilities 1]]
- [[_COMMUNITY_components-facilities 2|components-facilities 2]]
- [[_COMMUNITY_components-facilities 3|components-facilities 3]]
- [[_COMMUNITY_components-facilities 4|components-facilities 4]]
- [[_COMMUNITY_components-facilities 5|components-facilities 5]]

## God Nodes (most connected - your core abstractions)
1. `AdmissionDialog()` - 2 edges
2. `getBedStatus()` - 2 edges
3. `BedTile()` - 2 edges
4. `BedCard()` - 2 edges
5. `DischargeSheet()` - 2 edges
6. `AdmissionDialogProps` - 1 edges
7. `webRuntime` - 1 edges
8. `BedStatus` - 1 edges
9. `statusConfig` - 1 edges
10. `BedStatus` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (6 total, 3 thin omitted)

### Community 0 - "components-facilities 0"
Cohesion: 0.22
Nodes (4): BedItem, BedStatus, statusConfig, Ward

### Community 1 - "components-facilities 1"
Cohesion: 0.33
Nodes (3): BedStatus, statusConfig, webRuntime

### Community 2 - "components-facilities 2"
Cohesion: 0.50
Nodes (3): BedCard(), BedCardProps, statusConfig

## Knowledge Gaps
- **11 isolated node(s):** `AdmissionDialogProps`, `webRuntime`, `BedStatus`, `statusConfig`, `BedStatus` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `AdmissionDialogProps`, `webRuntime`, `BedStatus` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._