# DS-010: Recent Activity Dashboard Widget

## Mission

Add a "Recent Activity" widget to the dashboard widget registry that displays a chronological feed of recent system events (patient admissions, staff actions, appointment bookings, billing events) with type indicators and timestamps.

**Why:** The dashboard has 9 widgets but none show a unified activity feed. This fills a UX gap and tests the widget system's extensibility.

## Complexity Assessment

- **Blast radius:** 1 (single widget addition)
- **Pattern novelty:** 0 (follows existing `WidgetDef` registry pattern exactly)
- **Security:** 0 (mock data)
- **Reversibility:** 0 (purely additive)
- **Score:** 1 → **Review Level: L0 (None)**
- **Size:** S–M (1–3 hours)

## Dependencies

- **Task:** None
- **External:** `Card`, `Badge`, `ScrollArea` already installed; widget registry pattern is mature

## Context to Read First

1. `apps/web-vite/app/components/dashboard/widgets/registry.ts` — understand `WidgetDef` interface and registration pattern
2. `apps/web-vite/app/components/dashboard/widgets/AlertsFeedWidget.tsx` — closest existing widget (feed pattern with scroll)
3. `docs/20-design/08-design-system-quick-reference.md` — semantic tokens, widget sizing
4. `apps/web-vite/app/components/dashboard/WidgetPicker.tsx` — how widgets appear in picker
5. `apps/web-vite/app/components/icons/phosphor.tsx` — available icons

## File Scope

- `apps/web-vite/app/components/dashboard/widgets/RecentActivityWidget.tsx` (new)
- `apps/web-vite/app/components/dashboard/widgets/registry.ts` (append widget def)
- `apps/web-vite/app/components/dashboard/widgets/index.ts` (export if exists)

## Steps

### Step 1: Create RecentActivityWidget Component
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/dashboard/widgets/RecentActivityWidget.tsx`
  - Use full `Card` composition: `CardHeader`, `CardTitle`, `CardContent`
  - Title: "Recent Activity" with `Clock` icon (Phosphor)
  - Activity item structure:
    - Icon indicating event type (patient = `Users`, staff = `UsersThree`, appointment = `CalendarCheck`, billing = `Coins`, alert = `Bell`)
    - Actor name + action description
    - Relative timestamp (e.g., "2 min ago")
    - `Badge` for event type with semantic color
  - Use semantic tokens: `bg-card`, `text-muted-foreground`, `border-border`
  - Use `gap-*` spacing, `size-*` for icons
  - Use `cn()` for conditional classes
  - Mock data: 6-8 activity items with varied types and timestamps
  - Optional: `ScrollArea` for overflow if list exceeds widget height
  - Follow sizing: `defaultSize: { w: 1, h: 2 }`, `minSize: { w: 1, h: 1 }`, `maxSize: { w: 2, h: 3 }`

### Step 2: Register in Widget Registry
**Status:** ⬜ Not Started

- [ ] Append `WidgetDef` to `WIDGET_REGISTRY` in `registry.ts`
  - `id: "recent-activity"`
  - `title: "Recent Activity"`
  - `icon: Clock` (Phosphor)
  - `component: RecentActivityWidget`
  - Sizes aligned with design system

### Step 3: Add Tests
**Status:** ⬜ Not Started

- [ ] Create `apps/web-vite/app/components/dashboard/widgets/RecentActivityWidget.test.tsx`
  - Test: renders with mock data
  - Test: shows correct number of activity items
  - Test: displays correct event type badges

### Step 4: Verification
**Status:** ⬜ Not Started

- [ ] Run `cd apps/web-vite && pnpm exec vp lint`
- [ ] Run `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- [ ] Run `cd apps/web-vite && pnpm exec vp test --run`
- [ ] Run `cd apps/web-vite && pnpm exec vp build`
- [ ] Manual check: open dashboard, use WidgetPicker to add "Recent Activity", verify layout

## Do NOT

- Do NOT install new shadcn components — `Card`, `Badge`, `ScrollArea` already exist
- Do NOT use `space-x-*` or `space-y-*`
- Do NOT use raw palette colors
- Do NOT use `lucide-react` icons
- Do NOT add backend API calls — use mock data
- Do NOT modify existing widgets or the DashboardGrid logic

## Must Update

- `apps/web-vite/app/components/dashboard/widgets/RecentActivityWidget.tsx` (new)
- `apps/web-vite/app/components/dashboard/widgets/registry.ts` (append)

## Check If Affected

- `apps/web-vite/app/components/dashboard/widgets/index.ts` (may need export)

## Git Commit Convention

```
feat(dashboard): add recent activity widget

DS-010
```

---

## Amendments

