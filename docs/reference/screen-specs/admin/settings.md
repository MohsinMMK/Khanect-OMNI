# Admin Settings

- Route: `/settings`
- Route group: `_authenticated/_admin`
- Route file: `apps/web-vite/src/routes/_authenticated._admin.settings.tsx`
- Primary component: `SettingsPage`
- Layout shell: `AdminSidebar`

## Purpose

Shared settings workspace for profile, appearance, and account preferences. Admin usage acts as the main settings reference surface.

## Composition

### Settings Cards

The settings page displays multiple cards in a vertical stack (`max-w-2xl`):

#### 1. Account Settings Card
- Full name field (via `useAppForm` + `AppField`)
- Save changes button with loading state
- Error alert (destructive variant)
- Success confirmation alert
- Loading skeleton state

#### 2. Appearance Card

**Dark Mode Toggle**
- `Switch` component from `@khanect/ui`
- Sun/Moon icons indicate current mode
- System preference detection on first load
- Persists to localStorage (`khanect-theme` key)
- Listens for OS theme changes (when no manual preference set)

**Accent Color Selector**
- Custom button group with `role="radiogroup"` (3 options: Emerald, Sky, Teal)
- Visual preview circles using actual OKLCH color values
- Selected state: `border-primary bg-primary/5 ring-1 ring-primary`
- Instant theme application via `data-theme` attribute
- Persists to localStorage

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/src/routes/_authenticated._admin.settings.tsx` | Settings page component |
| `apps/web-vite/src/lib/theme/theme-provider.tsx` | Theme context with `useTheme` hook |
| `apps/web-vite/src/lib/theme/index.ts` | Barrel exports |
| `apps/web-vite/src/components/forms/form-hook.tsx` | `useAppForm` hook |
| `apps/web-vite/src/components/forms/field.tsx` | `FieldGroup` component |
| `apps/web-vite/src/routes/__root.tsx` | ThemeProvider wrapper + hydration script |
| `apps/web-vite/src/globals.css` | Theme CSS variables |
| `packages/ui/src/styles/globals.css` | Shared theme CSS variables |

## Theme System Architecture

### CSS Variables

Themes use data attributes with CSS custom properties (OKLCH color space):

```css
/* Default (Emerald) - :root */
--primary: oklch(0.508 0.118 165.612);
--primary-foreground: oklch(0.979 0.021 166.113);
--chart-1: oklch(0.87 0 0);
/* ... */

/* Sky Theme - Light */
[data-theme="sky"] {
  --primary: oklch(0.539 0.128 234.462);
  --chart-1: oklch(0.75 0.12 230);
  /* ... */
}

/* Sky Theme - Dark */
[data-theme="sky"].dark {
  --primary: oklch(0.588 0.158 241.97);
  /* ... */
}

/* Teal Theme - Light */
[data-theme="teal"] {
  --primary: oklch(0.511 0.096 186.391);
  --chart-1: oklch(0.75 0.12 185);
  /* ... */
}

/* Teal Theme - Dark */
[data-theme="teal"].dark {
  --primary: oklch(0.537 0.116 190.32);
  /* ... */
}
```

### Dark Mode

Dark mode toggles the `.dark` class on `<html>`:

```css
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  /* ... dark tokens */
}
```

### Theme Provider

The `ThemeProvider` component:
- **Synchronous initialization**: Reads localStorage during state init (not useEffect) to prevent FOUT
- **System preference detection**: Uses `window.matchMedia('(prefers-color-scheme: dark)')` as default
- **System change listener**: Watches for OS theme changes (only when no stored preference)
- **Persistence**: Saves to localStorage under key `khanect-theme`
- **Application**: Sets `data-theme` attribute and `dark` class on `document.documentElement`

### Hydration Safety

Inline script in `__root.tsx` head applies theme before React hydration:

```tsx
scripts: [{
  type: "text/javascript",
  children: `(function() {
    try {
      const stored = localStorage.getItem('khanect-theme');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.accent) document.documentElement.setAttribute('data-theme', parsed.accent);
        if (parsed.isDark) document.documentElement.classList.add('dark');
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {}
  })();`
}]
```

This prevents:
- Flash of wrong theme (FOUT)
- React hydration mismatches
- Delayed theme application

## Implementation Notes

- Settings is a shared feature reused by admin, provider, facilities, and fulfillment routes
- Semantic color behavior owned by token contract in `globals.css`
- Theme changes apply immediately without page reload
- Color previews use inline styles with actual OKLCH values (not Tailwind classes)
- Uses `"use client"` directive for client-only theme logic

## UI/UX Patterns (shadcn)

### Component Usage
- **Card**: Full composition (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`)
- **Switch**: Dark mode toggle with `aria-label`
- **Label**: With `htmlFor` linking to control id
- **Separator**: Visual divider between sections
- **Custom buttons**: Theme selector with `role="radio"` and `aria-checked`

### Accessibility
- Switch has `aria-label` for screen readers
- Theme buttons have `role="radio"` with `aria-checked` state
- Focus rings visible via `focus-visible:ring-2`
- Label associations via `htmlFor` + `id`
- Keyboard navigation support for theme selection

## Technical Stack

| Layer | Technology |
|-------|------------|
| Build Tool | vp (Vite Plus) |
| Framework | TanStack Start + TanStack Router |
| Components | shadcn/ui with Base UI |
| Styling | Tailwind CSS v4 + OKLCH colors |
| State | React Context + localStorage |

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md) - Color tokens and theme contract
- [`../provider/settings.md`](../provider/settings.md)
- [`../facilities/settings.md`](../facilities/settings.md)
- [`../fulfillment/settings.md`](../fulfillment/settings.md)
