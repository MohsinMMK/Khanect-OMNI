# WS-005: Profile Settings Backend (Avatar + Email)

## Mission
Extend profile settings with avatar upload via Supabase Storage and display read-only email from auth.users.

## Complexity Assessment
- Score: 4 → **Review Level: L2**
- Size: M

## Dependencies
- **Task:** None (uses existing profiles table)

## File Scope
- New: `apps/web-vite/app/components/settings/AccountSettings.tsx`
- Modify: `apps/web-vite/app/lib/server-fns/settings.ts`
- Modify: `apps/web-vite/app/lib/server/settings-data.ts`
- Modify: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

## Steps
### Step 1: Extend profiles Table
- [ ] Add `avatar_url` column if not present

### Step 2: Extend Server Functions
- [ ] Update `fetchUserProfile` to return `email` and `avatar_url`
- [ ] Update `updateUserProfile` to accept avatar

### Step 3: Create AccountSettings Component
- [ ] Avatar display with fallback initials
- [ ] Avatar upload (file input → Supabase Storage)
- [ ] Full name field (existing)
- [ ] Email field (read-only)

### Step 4: Verification
- [ ] Lint, typecheck, test, build

## Do NOT
- Do NOT allow email editing (auth.users is source of truth)
- Do NOT skip file type validation (images only)

## Git Commit Convention
```
feat(settings): add avatar upload and email display to profile

WS-005
```
