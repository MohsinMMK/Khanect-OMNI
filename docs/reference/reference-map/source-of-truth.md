# Source of Truth

Use these rules whenever `docs/reference/` and the live frontend disagree.

## Authority Order

1. live implementation in `apps/web-vite/src`, `apps/web-vite/src/components`, and `apps/web-vite/src/lib`
2. verified inventories in `docs/reference/reference-map/`
3. screen behavior docs in `docs/reference/screen-specs/`
4. shared UI rules in the rest of `docs/reference/`
5. older screenshots, notes, or stale prose

## What Each Layer Owns

| Layer | Owns |
| --- | --- |
| `apps/web-vite/src/routes` | route tree, route wrappers, route-group layouts (TanStack Router) |
| `apps/web-vite/src/components/shell` | shell composition, sidebars, top nav (`AdminSidebar`, `ProviderSidebar`, etc.) |
| `apps/web-vite/src/components/*/index.ts` | primary screen implementations, page-content files |
| `apps/web-vite/src/lib/server-fns` | server functions using `createServerFn` |
| `apps/web-vite/src/lib/auth` | authentication logic, route guards, OpenFGA client |
| `docs/reference/reference-map` | verified navigation between routes, features, and shell files |
| `docs/reference/screen-specs` | screen behavior and UX notes tied to live files |
| `.planning/codebase` | broader architecture, conventions, testing, concerns |

## Practical Rules

- If a screen doc and the route wrapper disagree, trust the route wrapper.
- If a shell note and the actual sidebar component disagree, trust the component.
- If a design rule is not present in code or guardrails, mark it as guidance instead of fact.
- If a route exists without a screen-spec doc, record the gap explicitly instead of guessing.

## Update Workflow

When changing frontend docs:

1. verify the live route or component file
2. update `reference-map/` if the route, feature, or shell map changed
3. update the relevant persona screen doc
4. update cross-cutting docs only if the shared rule actually changed

## TanStack Router Conventions

- Routes use TanStack file-based routing with a mixed flat/directory structure
- Automatic code splitting comes from the TanStack bundler plugin with `autoCodeSplitting: true`
- `.lazy.tsx` files are used only when a route explicitly splits non-critical route config with `createLazyFileRoute`
- Layout routes use underscore prefix (`_layout.tsx`)
- Route groups use underscore prefix (`_authenticated._admin.tsx`)
- Route parameters use `$` prefix (`patients.$id.tsx`)
- Index routes can use `index.tsx` in a directory route or the flat file equivalent supported by TanStack Router

## Related Files

- [`routes.md`](./routes.md)
- [`features.md`](./features.md)
- [`layout-and-shell.md`](./layout-and-shell.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)
