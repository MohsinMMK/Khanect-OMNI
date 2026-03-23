# Provider Settings

- Route: `/provider/settings`
- Route group: `(provider)`
- Wrapper file: `apps/web/src/app/(provider)/provider/settings/page.tsx`
- Primary screen entry: `apps/web/src/features/settings/pages/SettingsPageContent.tsx`
- Layout shell: `UniversalLayout persona="provider"`

## Purpose

Provider route for the shared settings experience.

## Implementation Notes

- provider settings reuses the same `SettingsPageContent` screen as admin and the other operational personas

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)
