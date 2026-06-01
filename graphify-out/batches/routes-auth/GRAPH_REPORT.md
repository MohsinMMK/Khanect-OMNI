# Graph Report - apps/web-vite/app/routes/_auth.*  (2026-06-02)

## Corpus Check
- 9 files · ~2,190 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 28 nodes · 19 edges · 9 communities (2 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Auth Routes 0|Auth Routes 0]]
- [[_COMMUNITY_Auth Routes 1|Auth Routes 1]]
- [[_COMMUNITY_Auth Routes 2|Auth Routes 2]]
- [[_COMMUNITY_Auth Routes 3|Auth Routes 3]]
- [[_COMMUNITY_Auth Routes 4|Auth Routes 4]]
- [[_COMMUNITY_Auth Routes 5|Auth Routes 5]]
- [[_COMMUNITY_Auth Routes 6|Auth Routes 6]]
- [[_COMMUNITY_Auth Routes 7|Auth Routes 7]]
- [[_COMMUNITY_Auth Routes 8|Auth Routes 8]]

## God Nodes (most connected - your core abstractions)
1. `Route` - 1 edges
2. `signupSchema` - 1 edges
3. `ActiveTenant` - 1 edges
4. `Route` - 1 edges
5. `loginSchema` - 1 edges
6. `LoginProfile` - 1 edges
7. `Route` - 1 edges
8. `Route` - 1 edges
9. `Route` - 1 edges
10. `Route` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (9 total, 7 thin omitted)

### Community 0 - "Auth Routes 0"
Cohesion: 0.40
Nodes (3): LoginProfile, loginSchema, Route

### Community 1 - "Auth Routes 1"
Cohesion: 0.40
Nodes (3): ActiveTenant, Route, signupSchema

## Knowledge Gaps
- **13 isolated node(s):** `Route`, `signupSchema`, `ActiveTenant`, `Route`, `loginSchema` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `Route`, `signupSchema`, `ActiveTenant` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._