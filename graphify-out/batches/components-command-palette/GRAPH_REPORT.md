# Graph Report - apps/web-vite/app/components/command-palette/**/*  (2026-06-02)

## Corpus Check
- 4 files · ~1,041 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 15 nodes · 23 edges · 4 communities (1 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-command-palette 0|components-command-palette 0]]
- [[_COMMUNITY_components-command-palette 1|components-command-palette 1]]
- [[_COMMUNITY_components-command-palette 2|components-command-palette 2]]
- [[_COMMUNITY_components-command-palette 3|components-command-palette 3]]

## God Nodes (most connected - your core abstractions)
1. `CommandPalette()` - 4 edges
2. `useCommandPalette()` - 4 edges
3. `CommandPaletteProvider()` - 3 edges
4. `mockNavigate` - 1 edges
5. `CommandItemData` - 1 edges
6. `CommandGroupData` - 1 edges
7. `CommandPaletteContextValue` - 1 edges
8. `CommandPaletteContext` - 1 edges
9. `CommandPaletteProviderProps` - 1 edges

## Surprising Connections (you probably didn't know these)
- `CommandPalette()` --calls--> `useCommandPalette()`  [EXTRACTED]
  CommandPalette.tsx → CommandPaletteProvider.tsx

## Import Cycles
- None detected.

## Communities (4 total, 3 thin omitted)

### Community 2 - "components-command-palette 2"
Cohesion: 0.50
Nodes (3): CommandPaletteContext, CommandPaletteContextValue, CommandPaletteProviderProps

## Knowledge Gaps
- **6 isolated node(s):** `mockNavigate`, `CommandItemData`, `CommandGroupData`, `CommandPaletteContextValue`, `CommandPaletteContext` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CommandPalette()` connect `components-command-palette 3` to `components-command-palette 0`, `components-command-palette 1`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Why does `useCommandPalette()` connect `components-command-palette 3` to `components-command-palette 0`, `components-command-palette 2`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `CommandPaletteProvider()` connect `components-command-palette 1` to `components-command-palette 2`, `components-command-palette 3`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `mockNavigate`, `CommandItemData`, `CommandGroupData` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._