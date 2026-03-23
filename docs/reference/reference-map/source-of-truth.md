# Source of Truth

Use these rules whenever `docs/reference/` and the live frontend disagree.

## Authority Order

1. live implementation in `apps/web/src/app`, `apps/web/src/components/shared/layout`, and `apps/web/src/features`
2. verified inventories in `docs/reference/reference-map/`
3. screen behavior docs in `docs/reference/screen-specs/`
4. shared UI rules in the rest of `docs/reference/`
5. older screenshots, notes, or stale prose

## What Each Layer Owns

| Layer | Owns |
| --- | --- |
| `apps/web/src/app` | route tree, route wrappers, route-group layouts |
| `apps/web/src/components/shared/layout` | shell composition, sidebars, top nav, right drawer |
| `apps/web/src/features` | primary screen implementations, page-content files, feature ownership |
| `docs/reference/reference-map` | verified navigation between routes, features, and shell files |
| `docs/reference/screen-specs` | screen behavior and UX notes tied to live files |
| `.planning/codebase` | broader architecture, conventions, testing, concerns |

## Practical Rules

- If a screen doc and the route wrapper disagree, trust the route wrapper.
- If a shell note and `UniversalLayout.tsx` disagree, trust `UniversalLayout.tsx`.
- If a design rule is not present in code or guardrails, mark it as guidance instead of fact.
- If a route exists without a screen-spec doc, record the gap explicitly instead of guessing.

## Update Workflow

When changing frontend docs:

1. verify the live route or component file
2. update `reference-map/` if the route, feature, or shell map changed
3. update the relevant persona screen doc
4. update cross-cutting docs only if the shared rule actually changed

## Related Files

- [`routes.md`](./routes.md)
- [`features.md`](./features.md)
- [`layout-and-shell.md`](./layout-and-shell.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)
