# Design System Quick Reference

> Normative UI rules for web. **Live route/shell map:** [`../graphify-navigation.md`](../graphify-navigation.md)

## Quick Jump

| Need | Open |
|------|------|
| Graphify queries | [`../graphify-navigation.md`](../graphify-navigation.md) |
| Data fetching / server fns | [`data-fetching.md`](./data-fetching.md) |
| Frontend patterns | [`patterns.md`](./patterns.md) |
| Screen UX contracts | [`screen-admin.md`](./screen-admin.md) · [`screen-provider.md`](./screen-provider.md) · other `screen-*.md` |
| Components | [`components.md`](./components.md) |
| Accessibility | [`accessibility.md`](./accessibility.md) |
| Mobile | [`mobile.md`](./mobile.md) |

## Shell Constants

| Concern | Value | Source |
|---------|-------|--------|
| Sidebar expanded | `240px` | `packages/ui` sidebar |
| Sidebar collapsed | `64px` | `packages/ui` sidebar |
| Content padding | `p-4` (16px) | `AppShell` |
| Drawer panel | `480px` | `RightSidebarDrawer` |
| Top nav | `56px` (`h-14`) | `TopNav` |

## Semantic Tokens

Use OKLCH semantic classes — no raw palette utilities in feature code.

| Intent | Classes |
|--------|---------|
| Primary / selected | `bg-primary/10 text-primary border-primary/20` |
| Success | `bg-success/10 text-success` |
| Warning | `bg-warning/10 text-warning` |
| Destructive | `bg-destructive/10 text-destructive` |
| Info | `bg-info/10 text-info` |
| Surfaces | `bg-card`, `text-foreground`, `border-border`, `text-muted-foreground` |

## Layout Rules

- Use `gap-*` — not `space-x-*` / `space-y-*`
- Icons: **Hugeicons only** via `@/components/icons/hugeicons` (see `AGENTS.md`)
- Radius: outer `rounded-4xl`, inner `rounded-3xl`
- `AppShell` for admin, provider, facilities, fulfillment; `PlatformLayout` for platform routes

## Common Mistakes

| Wrong | Correct |
|-------|---------|
| `bg-[#ffffff]` | `bg-card` |
| `text-zinc-500` | `text-muted-foreground` |
| `space-y-4` | `flex flex-col gap-4` |
| `lucide-react` | `@hugeicons/react` |
| Hardcoded hex/rgb | semantic tokens |

## Commands

```bash
cd apps/web-vite && pnpm exec vp check
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
```

## Source Files

| Type | Location |
|------|----------|
| Theme tokens | `packages/ui/src/styles/globals.css` |
| App tokens | `apps/web-vite/app/globals.css` |
| UI primitives | `packages/ui/src/components/` |
| Shell | `apps/web-vite/app/components/shell/` |
| shadcn config | `apps/web-vite/components.json` |