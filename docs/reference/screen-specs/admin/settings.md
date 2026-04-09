# Admin Settings

- Route: `/settings`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._admin.settings.tsx`
- Primary screen entry: same file
- Layout shell: `AdminSidebar` shell

## Purpose

Shared settings workspace for profile, notifications, security, and appearance, with admin usage acting as the main settings reference surface.

## Key Dependencies

- `apps/web-vite/src/routes/_authenticated._admin.settings.tsx`
- `apps/web-vite/src/components/forms/form-hook.tsx`
- `apps/web-vite/src/components/forms/field.tsx`
- `packages/ui/src/styles/globals.css`
- `apps/web-vite/src/globals.css`

## Implementation Notes

- settings is a shared feature reused by admin, provider, facilities, and fulfillment routes
- semantic color behavior is owned by the shared/app token contract in `globals.css`
- admin remains the most complete screen-spec anchor for this shared settings surface

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md)
- [`../provider/settings.md`](../provider/settings.md)
- [`../facilities/settings.md`](../facilities/settings.md)
- [`../fulfillment/settings.md`](../fulfillment/settings.md)
