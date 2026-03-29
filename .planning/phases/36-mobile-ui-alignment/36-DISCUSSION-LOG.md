# Phase 36: Mobile UI Alignment - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-30
**Phase:** 36-mobile-ui-alignment
**Areas discussed:** Token strategy, Shared component surface, Typography and density, Visual style and states

---

## Token Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Semantic parity with a mobile mapping layer | Shared semantic tokens map to NativeWind / React Native values | ✓ |
| Reuse the exact web token model directly | Mirror the web token structure as literally as possible on mobile | |
| Shared foundations only | Standardize only low-level primitives like spacing and status colors | |
| You decide | Delegate the decision | |

**User's choice:** Semantic parity with a mobile mapping layer
**Notes:** User chose alignment with the web semantic system while preserving mobile-native implementation mechanics.

---

## Shared Component Surface

| Option | Description | Selected |
|--------|-------------|----------|
| Foundation-first | Shared wrappers, headers, cards, section containers, badges, and empty/loading/error states | ✓ |
| Form-first | Shared form controls and validation surfaces first | |
| High-visibility-first | Prioritize screen-specific visual composites first | |
| You decide | Delegate the decision | |

**User's choice:** Foundation-first
**Notes:** User explicitly set the first shared surface around foundational mobile UI primitives rather than forms or feature-specific compositions.

---

## Typography and Density

| Option | Description | Selected |
|--------|-------------|----------|
| Shared type scale, persona-specific density | One typography system, different density by persona | ✓ |
| Fully shared type and density | Same type and density across both apps | |
| Separate mobile personas | Separate type and density systems per app | |
| You decide | Delegate the decision | |

**User's choice:** Shared type scale, persona-specific density
**Notes:** User wants consistency in type hierarchy, but does not want staff workflows flattened into patient-level spaciousness.

---

## Visual Style and States

| Option | Description | Selected |
|--------|-------------|----------|
| Clinical-neutral base with controlled persona accents | One shared foundation with subtle persona expression | |
| Strongly differentiated personas | Patient and staff should feel distinctly different | ✓ |
| Web-first visual mirroring | Make mobile look as close to web as practical | |
| You decide | Delegate the decision | |

**User's choice:** Strongly differentiated personas
**Notes:** This introduced a follow-up clarification because the phase still needs to preserve shared-system alignment.

---

## Persona Differentiation Depth

| Option | Description | Selected |
|--------|-------------|----------|
| Same system, different expression | Shared components and tokens; persona variation through accents, density, and emphasis | ✓ |
| Shared foundations, persona variants on most components | Most components get patient/staff variants | |
| Distinct visual systems with only low-level primitives shared | Mostly separate systems | |
| You decide | Delegate the decision | |

**User's choice:** Same system, different expression
**Notes:** User wants patient and staff to feel distinct, but not at the cost of creating two separate design systems.

## Claude's Discretion

- Exact token naming and mapping architecture
- Exact shared primitive implementation order
- Accent and state-expression details within the shared-system boundary

## Deferred Ideas

None.
