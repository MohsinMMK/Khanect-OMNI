# Graph Report - apps/web-vite/app/routes/icu/*  (2026-06-02)

## Corpus Check
- 1 files · ~490 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 7 nodes · 6 edges · 1 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_routes-icu-dir 0|routes-icu-dir 0]]

## God Nodes (most connected - your core abstractions)
1. `Route` - 1 edges
2. `Severity` - 1 edges
3. `ThresholdRow` - 1 edges
4. `VITALS` - 1 edges
5. `INITIAL_ROWS` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (1 total, 0 thin omitted)

### Community 0 - "routes-icu-dir 0"
Cohesion: 0.29
Nodes (5): INITIAL_ROWS, Route, Severity, ThresholdRow, VITALS

## Knowledge Gaps
- **5 isolated node(s):** `Route`, `Severity`, `ThresholdRow`, `VITALS`, `INITIAL_ROWS`
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `Route`, `Severity`, `ThresholdRow` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._