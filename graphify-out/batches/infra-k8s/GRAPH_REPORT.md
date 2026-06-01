# Graph Report - infra/k8s  (2026-06-02)

## Corpus Check
- 2 files · ~470 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 15 nodes · 13 edges · 4 communities (3 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_infra-k8s 0|infra-k8s 0]]
- [[_COMMUNITY_infra-k8s 1|infra-k8s 1]]
- [[_COMMUNITY_infra-k8s 2|infra-k8s 2]]

## God Nodes (most connected - your core abstractions)
1. `time` - 3 edges
2. `templating` - 2 edges
3. `uid` - 1 edges
4. `tags` - 1 edges
5. `timezone` - 1 edges
6. `schemaVersion` - 1 edges
7. `refresh` - 1 edges
8. `from` - 1 edges
9. `to` - 1 edges
10. `list` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (4 total, 1 thin omitted)

### Community 0 - "infra-k8s 0"
Cohesion: 0.22
Nodes (8): panels, refresh, schemaVersion, tags, timezone, title, uid, version

### Community 1 - "infra-k8s 1"
Cohesion: 0.67
Nodes (3): time, from, to

## Knowledge Gaps
- **11 isolated node(s):** `uid`, `title`, `tags`, `timezone`, `schemaVersion` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `time` connect `infra-k8s 1` to `infra-k8s 0`?**
  _High betweenness centrality (0.253) - this node is a cross-community bridge._
- **Why does `templating` connect `infra-k8s 2` to `infra-k8s 0`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `uid`, `title`, `tags` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._