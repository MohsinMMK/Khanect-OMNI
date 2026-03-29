# Phase 36: Mobile UI Alignment - Research

**Researched:** 2026-03-30
**Domain:** Expo 55 mobile design-system alignment across patient and staff apps
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- D-01: Mobile aligns to the web token system through semantic parity with a mobile mapping layer.
- D-02: Semantic roles such as `background`, `foreground`, `card`, `muted`, `primary`, `destructive`, and status roles become the mobile contract surface.
- D-03: The shared component surface is foundation-first.
- D-04: The first shared primitives are screen wrappers, headers, cards, section containers, badges, and empty/loading/error states.
- D-06: Both apps share one typography system.
- D-07: Density is persona-specific: patient is more spacious, staff is denser and more operational.
- D-09: Patient and staff should feel strongly differentiated at the expression layer.
- D-10: Differentiation stays within one system through accents, spacing density, and emphasis rules, not separate component systems.
- D-11: Phase 36 must deliver alignment, not divergence.

### Claude's Discretion

- Exact token naming and file layout
- Whether token mapping lives fully in `@khanect/shared` or partly app-local
- Implementation order for shared primitives
- Exact accent and state-expression details within the shared-system boundary
</user_constraints>

---

## Summary

Phase 36 should build on the stable Phase 35 navigation shell by introducing a shared mobile design layer in `@khanect/shared`, then wiring both Expo apps to that layer through lightweight persona theme mappings. The current mobile stack is already aligned enough to support this: both apps run Expo SDK 55, `expo-router` 55, `NativeTabs`, NativeWind v4, app-local `tailwind.config.js`, and shared navigation utilities in `packages/shared/src/navigation/`.

The key planning constraint is that this repo is **not** on the newer Expo Tailwind v4 + `react-native-css` stack described by the `expo-tailwind-setup` skill. Both apps still use NativeWind v4 plus `react-native-css-interop`, so Phase 36 should **not** include a styling-stack migration. The right move is semantic-token alignment on top of the existing NativeWind setup.

The other important environment constraint is CLI availability. App package scripts use `expo start`, but the current shell does not have direct `expo` or `eas` binaries available through `pnpm exec`. Planning should therefore anchor verification on repo scripts that already work in this workspace: mobile typecheck/tests, shared package typecheck/build, and static file checks. Device preview/build steps should be treated as manual follow-up, not as plan-critical automated verification.

---

## Project Constraints

- Expo stack is pinned in both apps: `expo ~55.0.5`, `expo-router ~55.0.7`, `react-native 0.83.2`, `react 19.2.0`.
- Both apps import `../global.css` and use NativeWind utility classes today. This phase should preserve that styling model.
- `packages/shared/tailwind.config.ts` already exposes shared color families and spacing primitives; use it as the seed for semantic token mapping.
- Both apps currently keep app-local `tailwind.config.js` files with duplicated `primary` and `gray` palettes. Phase 36 should reduce that duplication without breaking app-specific expression.
- `packages/shared` already has a `./navigation` export and a `src/navigation/` module from Phase 35. Shared mobile UI should extend this existing package pattern, not create a new package.
- Root mobile layouts already contain shared-enough infra concerns: auth, query providers, deep links, sync workers, and modal routes. Phase 36 should stay focused on design-system surfaces and not re-open those flows.
- Verification before completion still requires mobile typecheck and tests at minimum.

---

## Expo Skill And CLI Findings

### Relevant skills checked

- `.agents/skills/building-native-ui/SKILL.md`
- `.agents/skills/expo-tailwind-setup/SKILL.md`
- `.agents/skills/ui-ux-pro-max/SKILL.md`

### What applies directly

- `building-native-ui` confirms the repo is on the right Expo Router generation for `NativeTabs`, stack-based route organization, and platform-native navigation patterns.
- `ui-ux-pro-max` reinforces the non-negotiables for touch targets, contrast, reduced-motion respect, and responsive density.

### What does not apply directly

- `expo-tailwind-setup` targets Tailwind CSS v4, NativeWind v5, and `react-native-css`. This repo is still on `tailwindcss` 3.4.x, `nativewind` 4.1.0, and `react-native-css-interop` 0.2.2. Phase 36 should not absorb a styling-runtime migration.
- Parts of `building-native-ui` prefer inline styles over Tailwind. Repo reality is the opposite: both mobile apps already use NativeWind classes and global CSS. Repo-local patterns win.

### CLI availability

- `pnpm exec expo --version` failed: `expo` not found in the current shell.
- `pnpm exec eas --version` failed: `eas` not found in the current shell.
- App package scripts still reference `expo start`, so CLI access likely depends on a different local environment path or developer machine setup outside this shell session.

**Planning implication:** do not make direct `expo` or `eas` invocations the only automated acceptance path for this phase.

---

## Current Repo Ground Truth

### Mobile apps

| App | Current shape | Relevant evidence |
|-----|---------------|------------------|
| Patient | Expo Router + NativeTabs + NativeWind v4 | `apps/mobile-patient/package.json`, `apps/mobile-patient/src/app/(tabs)/_layout.tsx` |
| Staff | Expo Router + NativeTabs + NativeWind v4 | `apps/mobile-staff/package.json`, `apps/mobile-staff/src/app/(tabs)/_layout.tsx` |

### Shared foundations already present

| Asset | Why it matters |
|------|----------------|
| `packages/shared/tailwind.config.ts` | Shared palette and spacing seed for semantic roles |
| `packages/shared/src/navigation/` | Proven shared mobile package precedent from Phase 35 |
| `docs/reference/mobile/README.md` | Explicitly says mobile does not yet share web semantic token contract |
| App-local `tailwind.config.js` in both mobile apps | Confirms duplicated palette definitions and existing NativeWind contract |

### Existing visual baseline

- Patient tabs use explicit `#2563eb` active tint and `#6b7280` inactive tint with custom label styles.
- Staff tabs use the same base accent with emergency-red badge escalation.
- Both apps already express persona differences in content density and tone, but this is ad hoc rather than design-system driven.

---

## Recommended Architecture

### 1. Shared semantic token layer in `@khanect/shared`

Create a mobile-focused semantic contract in `packages/shared/src/mobile-ui/` with:

- token role definitions: `background`, `surface`, `surface-muted`, `foreground`, `foreground-muted`, `primary`, `primary-foreground`, `border`, `success`, `warning`, `destructive`, `info`
- typography roles: display/title/body/label/caption with shared sizes and weights
- density roles: patient and staff spacing presets built on the same 4px scale
- persona expression maps: patient accent/emphasis values, staff accent/emphasis values

This should be data-first, not component-first. Components then consume these tokens.

### 2. Keep NativeWind, reduce hardcoded palette usage

Do not migrate to Tailwind v4 or `react-native-css`. Instead:

- centralize design values in shared TS modules
- expose helper functions/constants the app-specific `tailwind.config.js` files can consume or mirror
- replace hardcoded color literals in high-visibility mobile surfaces with semantic references over time

### 3. Foundation primitives first

The first shared components should be:

- `ScreenWrapper`
- `ScreenHeader`
- `SurfaceCard`
- `SectionBlock`
- `StatusBadge`
- `EmptyState`
- `LoadingState`
- `ErrorState`

These should live under `packages/shared/src/mobile-ui/components/` and be intentionally small wrappers over current React Native / NativeWind patterns.

### 4. Persona expression as theming, not branching

Patient and staff should share the same primitive APIs while differing through:

- accent color usage
- spacing density presets
- icon/background emphasis rules
- copy tone passed from screens

Avoid patient-only and staff-only component forks unless a screen truly requires them.

---

## Plan Shape Recommendation

Phase 36 likely breaks cleanly into four plans:

1. Token and theme contract
2. Shared foundation primitives in `@khanect/shared`
3. Patient app adoption on key screens/shell surfaces
4. Staff app adoption on key screens/shell surfaces plus verification/closeout

This keeps shared-system work ahead of app adoption and avoids duplicating implementation logic across both apps.

---

## Risks And Pitfalls

### Pitfall 1: Treating this as a styling-stack migration

The repo is not on the Expo Tailwind v4 stack. Switching styling runtime in Phase 36 would expand scope, risk regressions, and delay the actual design-system alignment goal.

### Pitfall 2: Building tokens as web-CSS parity instead of semantic parity

Mobile should mirror semantic roles, not the web’s CSS-variable mechanics. Forcing web token implementation details onto Expo would create brittle indirection without improving UI consistency.

### Pitfall 3: Over-varianting components by persona

If cards, headers, badges, and states all get separate patient/staff variants up front, the phase turns into two systems. Keep one API and vary styling through persona maps.

### Pitfall 4: Leaving tab shell styling outside the new system

Phase 35 stabilized the navigation shell. If Phase 36 ships primitives but leaves current tab/header/surface colors hardcoded, the visible alignment win will be weak. The plan should include shell adoption, not just library creation.

### Pitfall 5: Relying on Expo or EAS CLI as mandatory verification

Those CLIs are not available in this shell right now. Plans need static verification that can run here, plus manual device-review steps for final visual confirmation.

---

## Validation Architecture

### Test Infrastructure

| Property | Value |
|----------|-------|
| Framework | Vitest + TypeScript typecheck |
| Config file | `apps/mobile-patient/vitest.config.ts`, `apps/mobile-staff/vitest.config.ts` |
| Quick run command | `pnpm nx run-many -t typecheck,test --projects=mobile-patient,mobile-staff,shared` |
| Full suite command | `pnpm nx run-many -t lint,typecheck,test --projects=mobile-patient,mobile-staff,shared` |
| Estimated runtime | ~60-120 seconds |

### Phase Behaviors -> Verification

| Behavior | Verification type | Command / evidence |
|----------|-------------------|--------------------|
| Shared mobile token contract compiles | automated | `pnpm --filter @khanect/shared run typecheck` |
| Shared mobile primitives compile and export correctly | automated | `pnpm --filter @khanect/shared run build` |
| Patient app consumes shared primitives without type regressions | automated | `pnpm --filter @khanect/mobile-patient run typecheck` |
| Staff app consumes shared primitives without type regressions | automated | `pnpm --filter @khanect/mobile-staff run typecheck` |
| Existing mobile tests remain green | automated | `pnpm --filter @khanect/mobile-patient exec vitest run` and `pnpm --filter @khanect/mobile-staff exec vitest run` |
| Persona density and expression remain distinct | manual visual review | compare patient/staff shell and representative screens in Expo runtime or simulator |
| Shared token usage replaces direct literals in targeted surfaces | static file verification | grep/read checks in changed files for semantic imports and reduced hardcoded hex usage |

### Wave 0 gaps

- There is no obvious existing shared mobile-ui test module in `packages/shared`; the first plan should add at least token/primitive smoke tests or export-level verification.
- Visual correctness for density and persona expression remains partly manual; plans should include explicit screenshots or manual review notes in summaries.

---

## Environment Availability

| Dependency / tool | Status | Notes |
|-------------------|--------|-------|
| `expo` CLI | unavailable in this shell | `pnpm exec expo --version` fails |
| `eas` CLI | unavailable in this shell | `pnpm exec eas --version` fails |
| Expo SDK 55 packages | available in app manifests | both apps pinned to `expo ~55.0.5` |
| `expo-router` / NativeTabs | available | both apps already use NativeTabs |
| NativeWind v4 | available | both apps use `nativewind ^4.1.0` |
| Tailwind CSS v3 | available | both apps use `tailwindcss ^3.4.19` |
| Shared navigation module | available | `packages/shared/src/navigation/` exists |

---

## Sources

### Primary

- `apps/mobile-patient/package.json`
- `apps/mobile-staff/package.json`
- `apps/mobile-patient/tailwind.config.js`
- `apps/mobile-staff/tailwind.config.js`
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- `apps/mobile-patient/src/app/_layout.tsx`
- `apps/mobile-staff/src/app/_layout.tsx`
- `packages/shared/tailwind.config.ts`
- `packages/shared/package.json`
- `packages/shared/src/navigation/index.ts`
- `docs/reference/mobile/README.md`
- `.agents/skills/building-native-ui/SKILL.md`
- `.agents/skills/expo-tailwind-setup/SKILL.md`
- `.agents/skills/ui-ux-pro-max/SKILL.md`

### Secondary

- `.planning/phases/35-mobile-navigation-v2/35-RESEARCH.md`
- `.planning/phases/35-mobile-navigation-v2/35-UI-SPEC.md`

---

## Metadata

- Research reflects repo state as of 2026-03-30.
- Confidence is high because the critical stack and package constraints were verified directly from the workspace.
