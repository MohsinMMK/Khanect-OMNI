# Graphify Navigation Guide

Use the project knowledge graph for **live** route, file, and dependency questions. Human docs under `docs/` hold normative rules, ops runbooks, and UX intent — not file inventories.

| Artifact | Path |
|----------|------|
| Graph data | `graphify-out/graph.json` |
| Human audit | `graphify-out/GRAPH_REPORT.md` |
| **Perf opt verification checklist** | `docs/graphify-optimization-verification.md` |
| Pi skill | `.pi/agent/skills/graphify/SKILL.md` |

## When to Use Graphify vs Docs

| Question | Use |
|----------|-----|
| Where is X implemented? | `graphify query "..."` |
| What connects to Y? | `graphify explain "Y"` |
| Shortest path between modules | `graphify path "A" "B"` |
| Token rules, a11y, spacing | `docs/20-design/index.md` |
| Screen UX / known gaps | `docs/20-design/screen-*.md` |
| Auth, RLS, OpenFGA policy | `docs/10-system/auth-and-security.md` |
| Deploy, voice, ABDM ops | `docs/30-runbooks/` |

## Common Queries

```bash
# Architecture & auth
graphify query "how does JWT middleware chain work"
graphify query "OpenFGA shadow mode authorization"
graphify explain "DataLayerRuntime"

# Web routes & shell
graphify query "admin dashboard route loader server function"
graphify query "provider patient workspace components"
graphify explain "AppShell"
graphify query "TanStack Router authenticated layout guards"

# Data layer
graphify query "mobile staff offline sync worker"
graphify query "server functions patients middleware"
graphify explain "createWebRuntime"

# Backend
graphify query "Encore mobile tasks update API"
graphify query "patient vitals ICU fields backend"

# Mobile
graphify query "mobile staff tasks kanban data layer"
graphify query "mobile patient billing compliance screens"
```

## Agent Rules

1. Query graphify **before** broad repo scans for navigation questions.
2. If graph output disagrees with code, **trust code** and run `graphify update .`.
3. Do not recreate `docs/reference/` route inventories — graphify replaces them.
4. After doc or code changes, refresh: `graphify update .` (post-commit hook also rebuilds).

## Refresh

```bash
graphify update .
graphify query "your question here"
graphify explain "NodeName"
```

Graph size (approx): ~22k nodes / ~37k edges. `graph.html` is skipped when over 5k nodes.