# Graph Report - apps/web-vite root config  (2026-06-02)

## Corpus Check
- 6 files · ~1,001 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 136 nodes · 132 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_web-vite-root 0|web-vite-root 0]]
- [[_COMMUNITY_web-vite-root 1|web-vite-root 1]]
- [[_COMMUNITY_web-vite-root 2|web-vite-root 2]]
- [[_COMMUNITY_web-vite-root 3|web-vite-root 3]]
- [[_COMMUNITY_web-vite-root 4|web-vite-root 4]]
- [[_COMMUNITY_web-vite-root 5|web-vite-root 5]]
- [[_COMMUNITY_web-vite-root 6|web-vite-root 6]]
- [[_COMMUNITY_web-vite-root 7|web-vite-root 7]]
- [[_COMMUNITY_web-vite-root 8|web-vite-root 8]]

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `scripts` - 13 edges
3. `tailwind` - 6 edges
4. `aliases` - 6 edges
5. `paths` - 4 edges
6. `engines` - 3 edges
7. `normalizeId()` - 3 edges
8. `registries` - 2 edges
9. `isUiRuntimeModule()` - 2 edges
10. `isLiveKitRuntimeModule()` - 2 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "web-vite-root 0"
Cohesion: 0.06
Nodes (36): dependencies, clsx, date-fns, @fontsource-variable/ibm-plex-sans, @fontsource-variable/jetbrains-mono, @fontsource-variable/raleway, gsap, @hugeicons/core-free-icons (+28 more)

### Community 1 - "web-vite-root 1"
Cohesion: 0.08
Nodes (25): devDependencies, @axe-core/playwright, cmdk, happy-dom, msw, @playwright/test, rollup-plugin-visualizer, shadcn (+17 more)

### Community 2 - "web-vite-root 2"
Cohesion: 0.10
Nodes (20): compilerOptions, esModuleInterop, jsx, lib, module, moduleResolution, noFallthroughCasesInSwitch, noUnusedLocals (+12 more)

### Community 3 - "web-vite-root 3"
Cohesion: 0.12
Nodes (16): iconLibrary, menuAccent, menuColor, registries, @magicui, rsc, rtl, $schema (+8 more)

### Community 4 - "web-vite-root 4"
Cohesion: 0.15
Nodes (13): scripts, analyze, build, check, dev, fmt, lint, preview (+5 more)

### Community 5 - "web-vite-root 5"
Cohesion: 0.25
Nodes (7): engines, node, pnpm, name, private, type, version

### Community 6 - "web-vite-root 6"
Cohesion: 0.38
Nodes (6): __dirname, isLiveKitRuntimeModule(), isUiRuntimeModule(), normalizeId(), packageUiDir, webAppDir

### Community 7 - "web-vite-root 7"
Cohesion: 0.33
Nodes (6): aliases, components, hooks, lib, ui, utils

## Knowledge Gaps
- **118 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+113 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `web-vite-root 0` to `web-vite-root 5`?**
  _High betweenness centrality (0.244) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `web-vite-root 1` to `web-vite-root 5`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Why does `scripts` connect `web-vite-root 4` to `web-vite-root 5`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _118 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `web-vite-root 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05555555555555555 - nodes in this community are weakly interconnected._
- **Should `web-vite-root 1` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Should `web-vite-root 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._