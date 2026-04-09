# Admin Settings

- Route: `/settings`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/src/routes/_authenticated._admin.settings.tsx`
- Primary screen entry: `SettingsPage` component
- Layout shell: `AdminSidebar` shell

## Purpose

Shared settings workspace for profile, appearance, and account preferences. Admin usage acts as the main settings reference surface.

## Composition

### Settings Cards

The settings page displays multiple cards in a vertical stack:

#### 1. Account Settings Card
- Full name field
- Save changes button
- Loading and error states
- Success confirmation alert

#### 2. Appearance Card

**Dark Mode Toggle**
- Switch control for light/dark mode
- Icons indicate current mode (Sun/Moon)
- System preference detection on first load
- Persists to localStorage

**Accent Color Selector**
- ToggleGroup with 3 options: Emerald, Sky, Teal
- Visual preview circles for each color
- Instant theme application across app
- Persists to localStorage

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/src/routes/_authenticated._admin.settings.tsx` | Settings page component with account and appearance sections |
| `apps/web-vite/src/lib/theme/theme-provider.tsx` | Theme context provider for dark mode and accent color |
| `apps/web-vite/src/lib/theme/use-theme.ts` | Hook for consuming theme state |
| `apps/web-vite/src/lib/theme/index.ts` | Theme module exports |
| `apps/web-vite/src/components/forms/form-hook.tsx` | Form hook for profile editing |
| `apps/web-vite/src/components/forms/field.tsx` | Field components for form layout |
| `apps/web-vite/src/globals.css` | Theme CSS variables (emerald, sky, teal) |
| `packages/ui/src/styles/globals.css` | Shared theme CSS variables |

## Theme System Architecture

### CSS Variables

Themes use data attributes with CSS custom properties:

```css
/* Default (Emerald) - :root */
--primary: oklch(0.508 0.118 165.612);

/* Sky Theme */
[data-theme="sky"] {
  --primary: oklch(0.539 0.128 234.462);
}

/* Teal Theme */
[data-theme="teal"] {
  --primary: oklch(0.511 0.096 186.391);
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
- Loads saved theme from localStorage on mount
- Detects system dark mode preference as default
- Applies `data-theme` attribute for accent colors
- Applies `dark` class for dark mode
- Persists changes to localStorage

## Implementation Notes

- Settings is a shared feature reused by admin, provider, facilities, and fulfillment routes
- Semantic color behavior is owned by the shared/app token contract in `globals.css`
- Theme switching uses shadcn `ToggleGroup` for the accent color selector
- Dark mode uses shadcn `Switch` component
- All theme changes apply immediately without page reload
- Theme state is stored in localStorage under key `khanect-theme`

## UI/UX Patterns (shadcn)

### Component Usage
- **Card**: Full composition with `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`
- **Switch**: For boolean dark mode toggle with `aria-label`
- **ToggleGroup**: For accent color selection (3 options, single-select)
- **Label**: With `htmlFor` linking to control id
- **Separator**: Visual divider between sections

### Accessibility
- Switch has `aria-label` for screen readers
- ToggleGroup handles `aria-pressed` automatically
- Focus rings visible on all interactive elements
- Label associations via `htmlFor` + `id`

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md) - Color tokens and theme contract
- [`../provider/settings.md`](../provider/settings.md)
- [`../facilities/settings.md`](../facilities/settings.md)
- [`../fulfillment/settings.md`](../fulfillment/settings.md)
