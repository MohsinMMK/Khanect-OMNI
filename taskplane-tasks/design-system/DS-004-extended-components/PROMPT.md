## Mission

Update extended shadcn/ui components to match the warm cream/ink design system. Components: table, dialog, sheet, dropdown-menu, tabs, accordion, toast, select, textarea, switch/checkbox.

**Why:** These components are used throughout the app for data display (tables), navigation (tabs, accordion), overlays (dialog, sheet), forms (select, textarea, switch), and feedback (toast). They must be consistent with the core components updated in DS-003.

## Dependencies

- **Task:** DS-001 (CSS Foundation)
- **Task:** DS-002 (App CSS Integration)
- **Task:** DS-003 (Core Components — patterns established)

## Context to Read First

- `design.md` (project root)
- `packages/ui/src/components/table.tsx`
- `packages/ui/src/components/dialog.tsx`
- `packages/ui/src/components/sheet.tsx`
- `packages/ui/src/components/dropdown-menu.tsx`
- `packages/ui/src/components/tabs.tsx`
- `packages/ui/src/components/accordion.tsx`
- `packages/ui/src/components/sonner.tsx` or toast component
- `packages/ui/src/components/select.tsx`
- `packages/ui/src/components/textarea.tsx`
- `packages/ui/src/components/checkbox.tsx`
- `packages/ui/src/components/switch.tsx`

## File Scope

- `packages/ui/src/components/table.tsx`
- `packages/ui/src/components/dialog.tsx`
- `packages/ui/src/components/sheet.tsx`
- `packages/ui/src/components/dropdown-menu.tsx`
- `packages/ui/src/components/tabs.tsx`
- `packages/ui/src/components/accordion.tsx`
- `packages/ui/src/components/sonner.tsx` (or equivalent toast)
- `packages/ui/src/components/select.tsx`
- `packages/ui/src/components/textarea.tsx`
- `packages/ui/src/components/checkbox.tsx`
- `packages/ui/src/components/switch.tsx`

## Steps

### Step 1: Update Table component

Match `table` pattern from design.md:
- Full width, no outer border
- Header: `bg-canvas-soft text-ink font-title-sm` (14px/600)
- Header padding: `px-4 py-3` (16px × 12px)
- Row padding: `px-4 py-3`
- Row border-bottom: `border-b border-hairline-soft`
- Row hover: `hover:bg-canvas-soft`
- Selected row: `bg-primary-subtle border-l-[3px] border-primary`
- Empty state: centered `text-body-md text-muted` with `py-12`
- Sticky header: `sticky top-0 z-10 bg-surface-card`

If a compact variant exists, add it with smaller padding.

### Step 2: Update Dialog component

Match `modal` pattern from design.md:
- Overlay: `bg-ink/15` (rgba(38,37,30,0.15))
- Content: `bg-surface-card border border-hairline rounded-xl p-8`
- Max-width: `max-w-[480px]` default, `max-w-[640px]` for large
- Close button: top-right, ghost style
- No shadow

Update DialogHeader:
- Padding-bottom with border if needed
- Title: `text-display-sm font-normal` (22px/400)

### Step 3: Update Sheet component

Match `sheet` pattern:
- Width: `w-[480px]` default
- Background: `bg-surface-card`
- Border-left: `border-l border-hairline`
- No border-radius (flush to edge)
- Header: sticky, `border-b border-hairline`
- No shadow

### Step 4: Update Dropdown Menu

Match `dropdown-menu` pattern:
- Background: `bg-surface-card`
- Border: `border border-hairline`
- Radius: `rounded-xl` (12px)
- Padding: `p-1`
- Item padding: `px-3 py-2`
- Item radius: `rounded-sm` (6px)
- Item hover: `hover:bg-canvas-soft`
- Item active: `bg-primary-subtle text-primary`
- Separator: `h-px bg-hairline my-1`

### Step 5: Update Tabs component

Match `tabs` pattern:
- Tab list border-bottom: `border-b border-hairline`
- Tab padding: `px-4 py-2.5`
- Tab font: `text-sm font-medium` (14px/500)
- Inactive: `text-muted`
- Active: `text-ink border-b-2 border-primary`
- Tab panel padding-top: `pt-6`

If a `tabs-pill` variant exists, update it:
- Tab list: `bg-canvas-soft rounded-full p-1`
- Active tab: `bg-surface-card rounded-full`

### Step 6: Update Accordion component

Match `accordion` pattern:
- Border: `border border-hairline`
- Radius: `rounded-xl`
- Trigger padding: `p-4`
- Trigger font: `text-lg font-semibold`
- Content padding: `px-4 pb-4`
- Chevron rotation on open

### Step 7: Update Toast component

If using sonner/toast:
- Background: `bg-surface-card`
- Border: `border border-hairline`
- Radius: `rounded-xl`
- Padding: `px-5 py-4`
- Position: top-right or bottom-right
- Types with left border accent:
  - Success: `border-l-4 border-l-success`
  - Error: `border-l-4 border-l-error`
  - Warning: `border-l-4 border-l-warning`
  - Info: `border-l-4 border-l-info`

### Step 8: Update Select component

Match `select` pattern:
- Same sizing as input (44px height, 16px font, 8px radius)
- Trigger: `bg-surface-card border border-input`
- Dropdown panel: same as dropdown-menu styling
- Chevron icon on right

### Step 9: Update Textarea component

Match `textarea` pattern:
- Same as input base
- Min-height: `min-h-[100px]`
- Resize: `resize-y`

### Step 10: Update Checkbox component

Match `checkbox` pattern:
- Size: `size-4` (16px)
- Border: `border border-hairline-strong`
- Checked: `bg-primary border-primary text-white`
- Radius: `rounded-sm`

### Step 11: Update Switch component

Match `switch` pattern:
- Track: `w-10 h-6 rounded-full`
- Off: `bg-hairline-strong`
- On: `bg-primary`
- Thumb: `size-5 rounded-full bg-white`
- Transition: `duration-100`

## Testing & Verification

- Run: `cd apps/web-vite && pnpm exec vp lint`
- Run: `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- Ensure no TypeScript errors in any modified component

## Do NOT

- Do NOT change component APIs
- Do NOT remove `data-slot` attributes
- Do NOT change imports
- Do NOT add new dependencies
- Do NOT remove existing functionality

## Must Update

All components listed in File Scope.

## Check If Affected

- Any app code using these components will get new styles automatically
- Verify no runtime errors from removed/renamed class names

## Git Commit Convention

Commit message: `feat(design-system): restyle extended components (table, dialog, tabs, etc.) (DS-004)`
