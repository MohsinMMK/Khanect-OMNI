# Phase 36: Mobile UI Alignment - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Align the patient and staff Expo apps around a shared mobile design system that builds on the finalized Phase 35 navigation shell. This phase covers token strategy, shared UI primitives, typography and density rules, and the visual/state language for both apps.

**In Scope:**
- A shared semantic mobile token layer with platform-appropriate NativeWind / React Native mappings
- Shared foundation primitives for both mobile apps: screen wrappers, headers, cards, section containers, badges, and empty/loading/error states
- A shared typography system for both apps
- Persona-specific density rules so staff can stay operationally denser than patient
- Strong patient/staff persona differentiation through expression, not through separate component systems
- Visual/state guidance for status, alerts, surfaces, CTA emphasis, and supporting copy

**Out of Scope:**
- New product features or route additions
- Navigation architecture changes from Phase 35
- Replacing web CSS token infrastructure on mobile
- Full form-system standardization as the first deliverable of this phase
- Creating separate patient and staff component libraries

</domain>

<decisions>
## Implementation Decisions

### Token Strategy
- **D-01:** Mobile will align to the web token system through **semantic parity with a mobile mapping layer**. Shared semantic roles should exist across platforms, but mobile implementations stay NativeWind / React Native native rather than inheriting web CSS-variable or OKLCH mechanics directly.
- **D-02:** Phase 36 should establish semantic roles such as background, foreground, card, muted, primary, destructive, and status roles as the mobile contract surface. Their concrete values can be mapped separately per app runtime.

### Shared Component Surface
- **D-03:** Phase 36 should prioritize the **foundation surface first** rather than forms or screen-specific composites.
- **D-04:** The first shared primitives are: screen wrappers, headers, cards, section containers, badges, and empty/loading/error states.
- **D-05:** High-visibility screen composites and shared form controls may follow later, but they are not the lead scope that defines this phase.

### Typography and Density
- **D-06:** Both apps share one typography system.
- **D-07:** Density is persona-specific: patient stays more spacious and reassuring, staff remains denser and more operational.
- **D-08:** Density differences should come from spacing, grouping, and emphasis rules, not from inventing a second type system.

### Visual Style and Persona Expression
- **D-09:** Patient and staff should be **strongly differentiated personas** at the visual-expression layer.
- **D-10:** That differentiation should go only as far as **same system, different expression**: shared components and semantic tokens remain common, while accents, spacing density, illustration tone, and emphasis rules vary by persona.
- **D-11:** Phase 36 must not devolve into two separate visual systems. Shared foundations stay intact so the phase still delivers alignment rather than divergence.

### Claude's Discretion
- Exact naming and shape of the mobile semantic token API
- Whether token mapping lives in `@khanect/shared`, app-local theme files, or a hybrid arrangement
- The order in which the foundation primitives are implemented
- The exact patient/staff accent splits and status-state presentation details, as long as they honor D-09 through D-11

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Source Of Truth
- `.planning/ROADMAP.md` — Phase 36 definition, dependency on Phase 35, and active milestone ordering
- `.planning/STATE.md` — current active position after Phase 35 verification
- `.planning/PROJECT.md` — project-level constraints and goals
- `.planning/REQUIREMENTS.md` — `UI-01` requirement mapping and milestone traceability

### Prior Phase Inputs
- `.planning/phases/35-mobile-navigation-v2/35-CONTEXT.md` — locked navigation decisions that Phase 36 must build on
- `.planning/phases/35-mobile-navigation-v2/35-UI-SPEC.md` — Phase 35 mobile visual/interaction contract and current navigation styling
- `.planning/phases/35-mobile-navigation-v2/35-VERIFICATION.md` — evidence that navigation structure is complete and should be treated as stable

### Mobile Design References
- `docs/reference/README.md` — entry point for verified design-system documentation
- `docs/reference/mobile/README.md` — current mobile boundary note, including the fact that mobile does not yet share the web semantic token contract
- `docs/reference/spacing-and-layout/README.md` — enforced 4px spacing increment and layout guidance
- `docs/reference/typography/README.md` — web typography contract to align with semantically, not literally

### Existing Code Anchors
- `packages/shared/tailwind.config.ts` — existing shared color and spacing foundations used across platforms
- `apps/mobile-patient/src/app/(tabs)/_layout.tsx` — current patient tab typography, tint, and icon behavior after Phase 35
- `apps/mobile-staff/src/app/(tabs)/_layout.tsx` — current staff tab styling, badges, and NativeTabs setup after Phase 35

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`packages/shared/tailwind.config.ts`**: already contains shared color families and spacing primitives that can seed the mobile semantic mapping layer.
- **Phase 35 tab layouts**: both mobile apps now use `NativeTabs`, shared Phosphor direction, and aligned active/inactive tint behavior, providing a stable shell to theme.
- **`@khanect/shared` navigation work from Phase 35**: establishes a cross-app shared package precedent, which makes shared mobile UI foundations viable.

### Established Patterns
- **Expo Router + NativeWind** is the mobile UI stack in both apps.
- **4px spacing rhythm** is the enforced cross-cutting layout rule in repo docs and should remain the measurement baseline.
- **Patient and staff are already different in operational character**: patient surfaces favor reassurance and clarity, staff surfaces favor scanability and speed.
- **Mobile does not yet share web semantic CSS tokens**: Phase 36 should bridge this intentionally, not assume parity already exists.

### Integration Points
- `apps/mobile-patient/src/app/` and `apps/mobile-staff/src/app/` route surfaces where shared wrappers and state surfaces will land
- `packages/shared/` as the likely home for mobile token and primitive contracts
- Existing Phase 35 NativeTabs layouts as the first visible integration points for token and component alignment

</code_context>

<specifics>
## Specific Ideas

- Shared system, different expression means patient and staff should feel related but not identical.
- Patient should preserve a calmer, more reassuring tone.
- Staff should preserve a denser, faster, more operational tone.
- Foundation primitives should land before form controls or highly screen-specific composites so Phase 36 visibly aligns both apps early.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 36-mobile-ui-alignment*
*Context gathered: 2026-03-30*
