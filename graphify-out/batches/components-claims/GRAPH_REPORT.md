# Graph Report - apps/web-vite/app/components/claims/**/*  (2026-06-02)

## Corpus Check
- 6 files · ~2,376 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 27 nodes · 32 edges · 5 communities (4 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-claims 0|components-claims 0]]
- [[_COMMUNITY_components-claims 1|components-claims 1]]
- [[_COMMUNITY_components-claims 2|components-claims 2]]
- [[_COMMUNITY_components-claims 3|components-claims 3]]
- [[_COMMUNITY_components-claims 4|components-claims 4]]

## God Nodes (most connected - your core abstractions)
1. `ClaimDetailSheet()` - 3 edges
2. `ClaimStatusBadge()` - 3 edges
3. `formatCurrency()` - 2 edges
4. `formatDate()` - 2 edges
5. `validTransitions` - 2 edges
6. `ClaimWorkflowActions()` - 2 edges
7. `ClaimsTable()` - 2 edges
8. `ClaimDetailSheetProps` - 1 edges
9. `ClaimStatusBadgeProps` - 1 edges
10. `statusConfig` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (5 total, 1 thin omitted)

### Community 0 - "components-claims 0"
Cohesion: 0.25
Nodes (6): ClaimWorkflowActions(), ClaimWorkflowActionsProps, statusOrder, transitionConfig, validTransitions, workflowSteps

### Community 1 - "components-claims 1"
Cohesion: 0.33
Nodes (3): ClaimsTable(), ClaimsTableProps, mockClaims

### Community 2 - "components-claims 2"
Cohesion: 0.60
Nodes (4): ClaimDetailSheet(), ClaimDetailSheetProps, formatCurrency(), formatDate()

### Community 3 - "components-claims 3"
Cohesion: 0.50
Nodes (3): ClaimStatusBadge(), ClaimStatusBadgeProps, statusConfig

## Knowledge Gaps
- **10 isolated node(s):** `ClaimDetailSheetProps`, `ClaimStatusBadgeProps`, `statusConfig`, `ClaimWorkflowActionsProps`, `workflowSteps` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ClaimStatusBadge()` connect `components-claims 3` to `components-claims 1`, `components-claims 2`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **What connects `ClaimDetailSheetProps`, `ClaimStatusBadgeProps`, `statusConfig` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._