# Graph Report - apps/web-vite/app/components/notifications/**/*  (2026-06-02)

## Corpus Check
- 3 files · ~728 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 10 nodes · 15 edges · 3 communities (1 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-notifications 0|components-notifications 0]]
- [[_COMMUNITY_components-notifications 1|components-notifications 1]]
- [[_COMMUNITY_components-notifications 2|components-notifications 2]]

## God Nodes (most connected - your core abstractions)
1. `NotificationItemProps` - 3 edges
2. `NotificationItem()` - 3 edges
3. `NotificationCenter()` - 2 edges
4. `Notification` - 1 edges
5. `NotificationType` - 1 edges
6. `typeConfig` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (3 total, 2 thin omitted)

### Community 0 - "components-notifications 0"
Cohesion: 0.50
Nodes (3): NotificationItem(), NotificationType, typeConfig

## Knowledge Gaps
- **3 isolated node(s):** `Notification`, `NotificationType`, `typeConfig`
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `Notification`, `NotificationType`, `typeConfig` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._