# v0.37 Pediatrics & Child Health

01 Pediatric Growth Charts
02 Developmental Milestones
03 Vaccination Management
04 Well-child Visits
05 Pediatric Pharmacy Dosing
06 Neonatal Follow-up
07 Adolescent Health
08 Pediatric Nutrition
09 School Health Integration
10 Child Safety Protocols
11 Pediatric Ward Management
12 Pediatric Analytics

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
