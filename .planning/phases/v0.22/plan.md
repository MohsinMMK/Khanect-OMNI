# v0.22 Home Care & Post-discharge

01 Home Care Booking
02 Nurse Visits
03 Physio Home Sessions
04 Medicine Delivery
05 Device Rental
06 Care Plan Home
07 Family Access
08 Recovery Tracking
09 Readmission Alerts
10 Home Care Billing
11 Caregiver App
12 Outcome Reports

## Execution Flow (GSD + Dual-Track Design System)

### Phase 1a: Web UI Design Contract
- Spawn \`gsd-ui-researcher\` → read \`design.md\` (root), \`docs/20-design/index.md\`, persona screen specs
- Output: \`01-UI-SPEC-web.md\`
- Spawn \`gsd-ui-checker\` → verify 6 dimensions against \`design.md\`
- **Web design gates:** \`colors.canvas\` page floor, \`gap-*\` not \`space-*\`, \`typography.body-sm\` min 14px, hairline borders, **no shadows**, phosphor icons, \`rounded.lg\` cards, \`rounded.md\` inputs

### Phase 1b: Mobile UI Design Contract
- Spawn \`gsd-ui-researcher\` → read \`apps/mobile-patient/DESIGN.md\`, mobile screen specs
- Output: \`01-UI-SPEC-mobile.md\`
- Spawn \`gsd-ui-checker\` → verify 6 dimensions against mobile DESIGN.md
- **Mobile design gates:** \`colors.background\` off-white, black primary pills, **raised cards with soft shadows**, mint \`colors.accent\` badges, \`rounded.xl\` cards, glassmorphism ONLY for contextual overlays, **solid cards for medical content**, 44px touch targets, haptic feedback

### Phase 2: Backend (Wave 1 — Parallel)
- Combined schema migration with tenant-scoped tables
- Combined types + list/create/update APIs with RBAC
- Auth type updates

### Phase 3: Frontend (Wave 2 — Serial)
- **Web:** route shells, server functions, design audit against \`design.md\`
- **Mobile:** tab screens, forms, design audit against \`apps/mobile-patient/DESIGN.md\`

### Phase 4: Verify
- \`go build ./...\` ✅
- \`encore check --tests\` ✅
- \`tsc --noEmit\` ✅
- \`vp lint\` ✅
- \`pnpm test:run\` ✅
- Design token compliance spot-check (web + mobile)

### Phase 5: Complete
- Write \`SUMMARY.md\`
- Single commit
- Update \`STATE.md\`
