# Admin Settings

- Route: `/settings`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/settings/page.tsx`
- Primary screen entry: `apps/web/src/features/settings/pages/SettingsPageContent.tsx`
- Layout shell: `UniversalLayout persona="admin"`

## Purpose

Shared settings workspace for profile, notifications, security, and appearance, with admin usage acting as the main settings reference surface.

## Key Dependencies

- `apps/web/src/features/settings/components/SettingsHeader.tsx`
- `apps/web/src/features/settings/components/SettingsTabs.tsx`
- `apps/web/src/features/settings/components/profile/*`
- `apps/web/src/features/settings/components/notifications/*`
- `apps/web/src/features/settings/components/security/*`
- `apps/web/src/features/settings/components/appearance/*`
- `apps/web/src/features/settings/hooks/useColorTheme.ts`

## Implementation Notes

- settings is a shared feature reused by admin, provider, facilities, and fulfillment routes
- runtime color-theme behavior is owned by `useColorTheme.ts` and the semantic token contract in `globals.css`
- admin remains the most complete screen-spec anchor for this shared settings surface

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md)
- [`../provider/settings.md`](../provider/settings.md)
- [`../facilities/settings.md`](../facilities/settings.md)
- [`../fulfillment/settings.md`](../fulfillment/settings.md)
