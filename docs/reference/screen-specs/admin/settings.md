# Admin Settings

- Route: `/settings`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._admin.settings.lazy.tsx`
- Primary screen entry: `apps/web-vite/app/components/settings/SettingsPageContent.tsx`
- Layout shell: `AdminSidebar` shell

## Purpose

Shared settings workspace for profile, notifications, security, and appearance, with admin usage acting as the main settings reference surface.

## Key Dependencies

- `apps/web-vite/app/components/settings/SettingsHeader.tsx`
- `apps/web-vite/app/components/settings/SettingsTabs.tsx`
- `apps/web-vite/app/components/settings/profile/*`
- `apps/web-vite/app/components/settings/notifications/*`
- `apps/web-vite/app/components/settings/security/*`
- `apps/web-vite/app/components/settings/appearance/*`
- `apps/web-vite/app/hooks/useColorTheme.ts`

## Implementation Notes

- settings is a shared feature reused by admin, provider, facilities, and fulfillment routes
- runtime color-theme behavior is owned by `useColorTheme.ts` and the semantic token contract in `globals.css`
- admin remains the most complete screen-spec anchor for this shared settings surface

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md)
- [`../provider/settings.md`](../provider/settings.md)
- [`../facilities/settings.md`](../facilities/settings.md)
- [`../fulfillment/settings.md`](../fulfillment/settings.md)
