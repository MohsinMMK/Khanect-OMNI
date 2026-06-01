# Graph Report - apps/web-vite/app/components/compliance/**/*  (2026-06-02)

## Corpus Check
- 4 files · ~2,520 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 23 nodes · 21 edges · 3 communities (2 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-compliance 0|components-compliance 0]]
- [[_COMMUNITY_components-compliance 1|components-compliance 1]]
- [[_COMMUNITY_components-compliance 2|components-compliance 2]]

## God Nodes (most connected - your core abstractions)
1. `AuditLogViewer()` - 2 edges
2. `AnonymizationStatus` - 1 edges
3. `AnonymizationRequest` - 1 edges
4. `ConfirmDialogProps` - 1 edges
5. `mockUseAuditLog` - 1 edges
6. `mockRuntime` - 1 edges
7. `mockEntries` - 1 edges
8. `EVENT_ICONS` - 1 edges
9. `EVENT_LABELS` - 1 edges
10. `AuditLogViewerProps` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (3 total, 1 thin omitted)

### Community 0 - "components-compliance 0"
Cohesion: 0.25
Nodes (7): AuditLogViewer(), AuditLogViewerProps, EVENT_ICONS, EVENT_LABELS, mockEntries, mockRuntime, mockUseAuditLog

### Community 1 - "components-compliance 1"
Cohesion: 0.25
Nodes (3): AnonymizationRequest, AnonymizationStatus, ConfirmDialogProps

## Knowledge Gaps
- **11 isolated node(s):** `AnonymizationStatus`, `AnonymizationRequest`, `ConfirmDialogProps`, `mockUseAuditLog`, `mockRuntime` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `AnonymizationStatus`, `AnonymizationRequest`, `ConfirmDialogProps` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._