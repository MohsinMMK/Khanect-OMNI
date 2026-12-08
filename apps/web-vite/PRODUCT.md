# Product

## Register

`product`

## Users

Hospital clinicians, administrators, and operations staff in Hyderabad. They work high-density clinical and operational workflows under time pressure, often across concurrent queues (patients, beds, inventory, billing, compliance).

## Purpose

Secure multi-tenant hospital operations and patient care coordination. The web app is the authenticated staff surface for Khanect Omni Health: dashboards, patient lists, appointments, inpatient, billing, inventory, reports, and admin controls — with tenant isolation and India data residency (DPDP Act 2023).

## Personality

Calm, trustworthy, precise.

## Anti-references

- Decorative SaaS marketing styling
- Glassmorphism and novelty surfaces
- Loud clinical color accents (emerald/sky/teal themes, custom hex in authenticated UI)
- Excessive elevation and layered “card pop”
- Novelty over familiar clinical/admin workflows

## Principles

1. **Task-first clarity** — prioritize scannable operational data and next actions over decoration.
2. **Semantic and consistent UI** — use design tokens and shared primitives (`bg-card`, `text-muted-foreground`, stock Badge variants, page-kit).
3. **Density without confusion** — support high information density while preserving hierarchy and spacing rhythm.
4. **Safety and privacy in behavior** — tenant isolation, safe errors, no leaked internals; privacy is visible through careful defaults, not slogans.
5. **Accessible status communication** — convey state with text, icons, and structure — never color alone.

## Accessibility

- WCAG AA contrast target for text and interactive controls
- Full keyboard and focus support (visible focus rings)
- Honor reduced motion preferences
- No color-only status (pair color with label/icon/text)
- Readable contrast for body, muted, and tabular clinical data
