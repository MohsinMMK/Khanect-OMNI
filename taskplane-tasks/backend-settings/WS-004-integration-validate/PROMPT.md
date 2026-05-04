# WS-004: Integration Settings Validation

## Mission
Replace localStorage-only integration fields with validated backend persistence plus webhook test ping.

## Complexity Assessment
- Score: 4 → **Review Level: L2**
- Size: M

## Dependencies
- **Task:** WS-001

## File Scope
- New: `apps/web-vite/app/components/settings/IntegrationSettings.tsx`
- Modify: `apps/web-vite/app/lib/server-fns/user-settings.ts`
- Modify: `apps/web-vite/app/lib/server/user-settings-data.ts`
- Modify: `supabase/migrations/`

## Steps
### Step 1: Extend user_settings Table
- [ ] Add columns: `integration_webhook_url`, `integration_webhook_enabled`, `integration_api_key`

### Step 2: Extend Server Functions
- [ ] Update data layer and server functions

### Step 3: Create IntegrationSettings Component
- [ ] Webhook toggle + URL input with HTTPS validation
- [ ] API key input with password masking
- [ ] "Test Webhook" button with fetch + timeout
- [ ] Toast success/error on test

### Step 4: Verification
- [ ] Migration, lint, typecheck, test, build

## Do NOT
- Do NOT store API key in plain text (use Supabase Vault or encrypt)
- Do NOT allow http:// URLs (enforce https://)

## Git Commit Convention
```
feat(settings): add integration settings with validation and test ping

WS-004
```
