# WS-003: Reminder Settings Backend

## Mission
Replace localStorage-only reminder dropdowns with backend persistence. The Reminders tab must read/write appointment, medication, and task reminder hours to Supabase.

## Complexity Assessment
- Score: 1 → **Review Level: L0**
- Size: S–M

## Dependencies
- **Task:** WS-001

## File Scope
- Modify: `apps/web-vite/app/components/settings/ReminderSettings.tsx`
- Modify: `apps/web-vite/app/lib/server-fns/user-settings.ts`
- Modify: `apps/web-vite/app/lib/server/user-settings-data.ts`
- Modify: `supabase/migrations/`

## Steps
### Step 1: Extend user_settings Table
- [ ] Add columns: `reminder_appointment_hours`, `reminder_medication_hours`, `reminder_task_hours`

### Step 2: Extend Server Functions
- [ ] Update data layer and server functions

### Step 3: Create ReminderSettings Component
- [ ] Create component with Select dropdowns for each reminder type
- [ ] Immediate-save on change

### Step 4: Verification
- [ ] Migration, lint, typecheck, test, build

## Git Commit Convention
```
feat(settings): persist reminder settings to backend

WS-003
```
