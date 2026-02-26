Last Updated: 2026-02-26

﻿# Phase 05: Provider (Clinical)

## Metadata

| Field | Value |
|-------|-------|
| **Phase** | 05 |
| **Name** | Provider (Clinical) |
| **Status** | Complete |
| **Last Detailed Verification** | 2026-02-25 |

## Objectives

- Verify provider persona route group and supporting pages
- Verify provider shell/sidebar/right-sidebar and clinical widgets
- Verify provider routes remain part of production build output

## Verification

### Check 1: Provider route surface

```powershell
if (
  (Test-Path "apps/web/src/app/(provider)/provider/page.tsx") -and
  (Test-Path "apps/web/src/app/(provider)/provider/patients/page.tsx") -and
  (Test-Path "apps/web/src/app/(provider)/provider/schedule/page.tsx") -and
  (Test-Path "apps/web/src/app/(provider)/provider/settings/page.tsx")
) { "provider_routes_ok" } else { "provider_routes_missing" }
```

### Check 2: Provider layout + feature components

```bash
rg -n "ProviderAppShell|ProviderSidebar|ProviderRightSidebar" apps/web/src/components/shared/layout apps/web/src/features/provider -S
rg -n "TaskStream|PatientCardStack|SmartAlerts" apps/web/src/features/provider -S
```

### Check 3: Build route validation

```bash
bun run --filter @khanect/web build
```

## Success Criteria

- [x] Provider route surfaces for dashboard, patients, schedule, and settings are present
- [x] Provider-specific AppShell/sidebar/right-sidebar components are implemented
- [x] Provider task/patient/alerts widgets are present
- [x] Provider pages compile in production web build

---

**Template Version:** 1.1

