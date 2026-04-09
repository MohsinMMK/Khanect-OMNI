# Provider Settings

- Route: `/provider/settings`
- Route group: `_authenticated._provider`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._provider/provider/settings/index.lazy.tsx`
- Primary screen entry: `apps/web-vite/src/components/settings/pages/SettingsPageContent.tsx`
- Layout shell: `UniversalLayout persona="provider"`

## Purpose

Provider route for the shared settings experience.

## Implementation Notes

- provider settings reuses the same `SettingsPageContent` screen as admin and the other operational personas

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)
