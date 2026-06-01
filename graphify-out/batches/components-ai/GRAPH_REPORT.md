# Graph Report - apps/web-vite/app/components/ai/**/*  (2026-06-02)

## Corpus Check
- 2 files · ~957 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 6 nodes · 6 edges · 2 communities (1 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-ai 0|components-ai 0]]
- [[_COMMUNITY_components-ai 1|components-ai 1]]

## God Nodes (most connected - your core abstractions)
1. `AIChatPanel()` - 2 edges
2. `Message` - 1 edges
3. `PROMPT_TEMPLATES` - 1 edges
4. `AIChatPanelProps` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (2 total, 1 thin omitted)

### Community 0 - "components-ai 0"
Cohesion: 0.50
Nodes (3): AIChatPanelProps, Message, PROMPT_TEMPLATES

## Knowledge Gaps
- **3 isolated node(s):** `Message`, `PROMPT_TEMPLATES`, `AIChatPanelProps`
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `Message`, `PROMPT_TEMPLATES`, `AIChatPanelProps` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._