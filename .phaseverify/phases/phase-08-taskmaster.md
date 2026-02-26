Last Updated: 2026-02-26

﻿# Phase 08: Taskmaster (Facilities)

## Metadata

| Field | Value |
|-------|-------|
| **Phase** | 08 |
| **Name** | Taskmaster (Facilities) |
| **Status** | Complete |
| **Last Detailed Verification** | 2026-02-25 |

## Objectives

- Verify facilities/taskmaster route group and supporting pages
- Verify facilities shell/sidebar and core workflow components
- Verify facilities pages remain build-valid and operationally scoped

## Verification

### Check 1: Facilities route surface

```powershell
if (
  (Test-Path "apps/web/src/app/(facilities)/facilities/page.tsx") -and
  (Test-Path "apps/web/src/app/(facilities)/facilities/alerts/page.tsx") -and
  (Test-Path "apps/web/src/app/(facilities)/facilities/history/page.tsx") -and
  (Test-Path "apps/web/src/app/(facilities)/facilities/map/page.tsx") -and
  (Test-Path "apps/web/src/app/(facilities)/facilities/settings/page.tsx")
) { "facilities_routes_ok" } else { "facilities_routes_missing" }
```

### Check 2: Facilities layout + workflow components

```bash
rg -n "FacilitiesAppShell|FacilitiesSidebar" apps/web/src/components/shared/layout -S
rg -n "JobStream|JobCard|PhotoProofUpload|PriorityAlert" apps/web/src/features/facilities/components -S
```

### Check 3: Build route validation

```bash
bun run --filter @khanect/web build
```

## Success Criteria

- [x] Facilities routes exist for dashboard, alerts, history, map, and settings
- [x] Facilities shell/sidebar components are present
- [x] Job stream/card, photo-proof, and priority-alert components are present
- [x] Facilities pages compile in web production build

---

**Template Version:** 1.1

