# Frontend Reference Map

Use this folder to navigate the live frontend by route, feature, and shell behavior.

## Open First

| Need | Open |
| --- | --- |
| Route inventory | [`routes.md`](./routes.md) |
| Feature ownership | [`features.md`](./features.md) |
| Layout and shell behavior | [`layout-and-shell.md`](./layout-and-shell.md) |
| Source-of-truth rules | [`source-of-truth.md`](./source-of-truth.md) |

## Scope

This folder is the bridge between:

- live implementation in `apps/web-vite/src/routes` and `apps/web-vite/src/components`
- UI rules in `docs/reference/`
- broader architecture docs in `.planning/codebase/`

It is intentionally code-backed and inventory-heavy. If a detail is not verified from source, it should not be stated here as fact.

## TanStack Router File-Based Routing

The web-vite app uses TanStack Router with file-based routing:

- Routes are defined by files in `apps/web-vite/src/routes/`
- `autoCodeSplitting: true` in the TanStack bundler plugin enables automatic code splitting
- `.lazy.tsx` files are the manual file-based split for non-critical route config via `createLazyFileRoute`
- Underscore prefix (`_`) creates layout routes
- Dollar sign (`$`) creates route parameters
- The repo uses a mixed flat/directory route tree

Example route file structure:
```
routes/
├── __root.tsx                        # Root layout with html/head/body
├── _auth.tsx                         # Auth group layout
├── _auth.login.tsx                   # /login route config
├── _auth.login.lazy.tsx              # /login route component
├── _authenticated.tsx                # Authenticated group layout
├── _authenticated._admin.tsx         # Admin persona layout
├── _authenticated._admin.patients.tsx      # /patients route config
├── _authenticated._admin.patients.lazy.tsx # /patients route component
└── _authenticated.voice.index.tsx    # /voice index route inside a directory-style branch
```

## Related Docs

- [`../README.md`](../README.md) for task-oriented entry points
- [`../INDEX.md`](../INDEX.md) for fast constants and shell notes
- [`../screen-specs/README.md`](../screen-specs/README.md) for persona-owned screen docs
