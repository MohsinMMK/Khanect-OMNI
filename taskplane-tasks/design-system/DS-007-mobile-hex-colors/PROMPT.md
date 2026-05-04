## Mission

Replace all hardcoded hex color values in `apps/mobile-patient` and `apps/mobile-staff` with Tailwind classes from the warm cream/ink design system. Update both `tailwind.config.js` files to define the design system tokens.

**Why:** The mobile apps use hardcoded hex colors (`#2563eb`, `#6b7280`, `#dc2626`, etc.) inline in components. This violates the design system standard and makes dark mode/theme switching impossible. The web app already uses the warm cream/ink tokens; mobile should match.

## Dependencies

- **Task:** DS-001 through DS-005 (design system tokens defined)
- **External:** `packages/ui/src/styles/globals.css` for token reference

## Context to Read First

- `design.md` (project root) — token reference
- `packages/ui/src/styles/globals.css` — canonical token values
- `apps/mobile-patient/tailwind.config.js`
- `apps/mobile-staff/tailwind.config.js`

## File Scope

- `apps/mobile-patient/tailwind.config.js` — rewrite colors section
- `apps/mobile-staff/tailwind.config.js` — rewrite colors section
- `apps/mobile-patient/src/**/*.tsx` — replace hardcoded hex values
- `apps/mobile-staff/src/**/*.tsx` — replace hardcoded hex values
- `apps/mobile-patient/app.json` — update background colors
- `apps/mobile-staff/app.json` — update background colors

## Steps

### Step 1: Update mobile-patient tailwind.config.js

Replace the `colors` extend block with design system tokens:

```js
colors: {
  canvas: '#f7f7f4',
  ink: '#26251e',
  cream: '#f7f7f4',
  primary: {
    DEFAULT: '#f54e00',
    active: '#d04200',
    subtle: '#fff3ed',
    foreground: '#ffffff',
  },
  secondary: {
    DEFAULT: '#fafaf7',
    foreground: '#26251e',
  },
  muted: {
    DEFAULT: '#f7f7f4',
    foreground: '#807d72',
  },
  accent: {
    DEFAULT: '#fafaf7',
    foreground: '#26251e',
  },
  card: {
    DEFAULT: '#ffffff',
    foreground: '#26251e',
  },
  border: '#e6e5e0',
  input: '#e6e5e0',
  ring: '#f54e00',
  destructive: {
    DEFAULT: '#cf2d56',
    foreground: '#ffffff',
  },
  success: {
    DEFAULT: '#1f8a65',
    foreground: '#ffffff',
    subtle: '#e8f5f0',
  },
  warning: {
    DEFAULT: '#c08532',
    subtle: '#fdf5e8',
  },
  error: {
    DEFAULT: '#cf2d56',
    subtle: '#fdedf1',
  },
  info: {
    DEFAULT: '#3b6ea5',
    subtle: '#eef4fb',
  },
  body: '#5a5852',
}
```

Keep `darkMode: 'class'`.

### Step 2: Update mobile-staff tailwind.config.js

Apply the same color token block as Step 1.

### Step 3: Replace hardcoded hex colors in mobile-patient

Search and replace common patterns:
- `#2563eb` → `text-primary` or `color="primary"` (Phosphor icons)
- `#6b7280` → `text-muted-foreground`
- `#9ca3af` → `text-muted-foreground`
- `#374151` → `text-ink`
- `#4b5563` → `text-body`
- `#dc2626` → `text-destructive`
- `#16a34a` → `text-success`
- `#22c55e` → `text-success`
- `#f59e0b` → `text-warning`
- `#ef4444` → `text-destructive`
- `#ffffff` → `text-primary-foreground` or `bg-card` depending on context
- `#000000` / `#000` → `text-ink`
- `#0ea5e9` → `text-info`

For Phosphor icon `color` props, use Tailwind class syntax where possible, or create a color map utility if NativeWind doesn't support arbitrary class strings on icon props.

For `app.json` background colors:
- `#ffffff` → keep as `"#ffffff"` (Expo requires hex; this is fine for splash/background)

For `borderLeftColor`, `shadowColor`, `placeholderTextColor`, `ActivityIndicator color`:
- Use the nearest semantic token value or create a `colors.ts` constants file

### Step 4: Replace hardcoded hex colors in mobile-staff

Apply the same replacement patterns as Step 3.

### Step 5: Create a shared colors constants file (optional but recommended)

Create `apps/mobile-patient/src/constants/colors.ts`:
```ts
export const colors = {
  primary: '#f54e00',
  primaryActive: '#d04200',
  ink: '#26251e',
  cream: '#f7f7f4',
  mutedForeground: '#807d72',
  destructive: '#cf2d56',
  success: '#1f8a65',
  warning: '#c08532',
  info: '#3b6ea5',
  border: '#e6e5e0',
  card: '#ffffff',
  body: '#5a5852',
} as const;
```

Reference this from components for React Native style props that need raw hex values (e.g., `ActivityIndicator color`, `shadowColor`, `borderLeftColor`).

Create the same file for `apps/mobile-staff/src/constants/colors.ts`.

### Step 6: Verify zero hardcoded hex colors remain (excluding app.json and color constants)

Run: `grep -r "#[0-9a-fA-F]\{3,6\}" apps/mobile-patient/src/ apps/mobile-staff/src/ --include="*.tsx" --include="*.ts" -l`

Only `colors.ts` constants files and possibly a few edge cases should remain.

## Testing & Verification

- Run: `cd apps/mobile-patient && pnpm exec tsc --noEmit`
- Run: `cd apps/mobile-staff && pnpm exec tsc --noEmit`
- Build should not fail

## Do NOT

- Do NOT change component logic or structure — only color values
- Do NOT remove icons or change icon sizing
- Do NOT break dark mode class support

## Git Commit Convention

Commit message: `feat(design-system): replace hardcoded hex colors with tokens in mobile apps (DS-007)`
