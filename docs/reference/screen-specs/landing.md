# Landing Page

- Route: `/`
- Route group: public (no auth required)
- Wrapper file: `apps/web-vite/app/routes/index.tsx` (route stub)
- Primary component: `LandingPage` (in `apps/web-vite/app/routes/index.lazy.tsx`)
- Supporting components:
  - `apps/web-vite/app/components/persona-card.tsx` — `PersonaCard`
  - `ComplianceCard` (inline helper in route file)
- Layout shell: none — standalone full-page dark layout with its own `<header>` and `<footer>`
- Owning feature: marketing / entry point

## Design

**Theme:** "Verdant Obsidian" — forced dark mode. Deep navy backdrop (`oklch(0.09 0.015 230)`) with animated teal aurora glow, editorial Outfit typography, per-persona accent colors, CSS-only staggered entrance animations.

### Landing CSS vars (defined on `.landing-root`)

| Variable | Value | Purpose |
|---|---|---|
| `--land-bg` | `oklch(0.09 0.015 230)` | Page background |
| `--land-surface` | `oklch(0.13 0.012 225)` | Card/surface background |
| `--land-border` | `oklch(1 0 0 / 8%)` | Subtle white border |
| `--land-text` | `oklch(0.95 0.008 90)` | Primary text (warm white) |
| `--land-muted` | `oklch(0.6 0.018 220)` | Secondary/muted text |
| `--land-primary` | `oklch(0.68 0.16 165)` | Teal accent |
| `--land-glow` | `oklch(0.55 0.18 165 / 18%)` | Teal ambient glow |

These vars are set via `LANDING_STYLES` (a module-level CSS string injected via `<style dangerouslySetInnerHTML>`) and apply to the `.landing-root` selector. The root wrapper also carries the `.dark` class, activating dark-mode tokens for all `@khanect/ui` components.

### Animations (CSS keyframes, all in `LANDING_STYLES`)

| Name | Effect |
|---|---|
| `fadeSlideUp` + `.landing-delay-1…5` | Staggered hero element entrance |
| `fadeSlideDown` | Nav entrance from top |
| `auroraShift` / `auroraShift2` | Slow drifting orb movement (13s / 17s) |
| `marquee` | Role strip infinite scroll (30s) |
| `scrollBounce` | Scroll-hint arrow bounce |

## Purpose

Public entry point for the platform. Communicates the product value proposition with a premium dark aesthetic, surfaces the four user personas with per-persona accent colors, highlights India-specific compliance features, and routes the visitor to login or dashboard depending on auth state.

## Composition

### Sticky Navigation

- Height: 56px (`h-14`), `sticky top-0 z-50`
- Transparent background that gains `backdrop-blur` + border on scroll via `scrolled` state (scroll listener, threshold 24px)
- Left: `K` rounded logo mark (teal fill) + "Khanect" wordmark
- Right: "Sign in" ghost button → `/login`
- Entrance: `landing-fade-down` CSS animation

### Hero Section (`min-h-[calc(100svh-3.5rem)]`)

- Background: two animated aurora orbs (teal + sky, `blur-[130px]`) + dot-grid overlay (`28px` spacing, 6% opacity dots)
- **Pill badge** (delay 0.1s): "Built for Indian Healthcare" — teal tinted border + text
- **H1** (delay 0.25s): "Healthcare management" + `<br>` + gradient "reimagined." (`--land-primary` → `oklch(0.78 0.1 175)`)
- **Subheadline** (delay 0.4s): "One platform for every role — built for Indian hospitals."
- **CTA row** (delay 0.55s):
  - Primary: solid teal → `/dashboard` (auth) or `/login` (unauth)
  - Secondary: ghost border → same path
  - Both show "Loading…" while auth check is in flight
- **Stat chips row** (delay 0.7s): 4 pills — "5+ Hospitals", "10,000+ Patients", "ABDM Ready", "DPDP Compliant"
- **Scroll hint**: bouncing `ArrowDown` at bottom center

### Role Marquee Strip

- Full-width, `border-y`, `overflow-hidden`
- CSS `marquee` animation (30s infinite): "Administrator · Clinical Provider · Facilities Manager · Fulfillment Staff · Platform Admin · Hospital CXO · ···"
- Content duplicated ×2 for seamless loop

### Persona Bento Grid (`py-24`)

- H2: "Built for every role" + description paragraph
- `grid grid-cols-1 md:grid-cols-2 auto-rows-[15rem] gap-3`
- Four `PersonaCard` tiles with distinct accent colors:

| Persona | Icon | Accent color (OKLCH) |
|---------|------|---------------------|
| Admin | `Gear` (Phosphor) | `oklch(0.75 0.15 78)` — amber |
| Provider | `Stethoscope` (Phosphor) | `oklch(0.68 0.16 165)` — teal |
| Facilities | `Buildings` (Phosphor) | `oklch(0.68 0.14 230)` — sky |
| Fulfillment | `Package` (Phosphor) | `oklch(0.72 0.14 290)` — violet |

### Compliance Strip (`py-20`)

- H2: "India-first, compliance-ready" + subline
- `grid grid-cols-1 md:grid-cols-3 gap-4`
- Three `ComplianceCard` components:

| Feature | Icon | Accent |
|---------|------|--------|
| DPDP Compliant | `ShieldCheck` | amber `oklch(0.75 0.15 78)` |
| ABDM Ready | `CalendarDots` | teal `oklch(0.68 0.16 165)` |
| Multi-tenant | `Buildings` | sky `oklch(0.68 0.14 230)` |

Each card: `--land-surface` background, `border-left: 3px solid accentColor`, accent-tinted icon badge, `hover:-translate-y-0.5`.

### CTA Band

- `mx-4 mb-16 rounded-2xl overflow-hidden` — inset rounded block
- Background: teal radial gradient + dot grid overlay + subtle border ring
- "Ready to transform your operations?" H2 + subline
- Single CTA button (warm-white background, dark text) → `primaryPath`

### Footer

- `border-t`, `py-8`
- Logo mark + "Khanect Health" wordmark (left)
- `© 2025 Khanect Health. All rights reserved.` (right on sm+)

## Key Dependencies

- `@tanstack/react-router` — `createFileRoute("/")`, `Link`
- `@khanect/ui/lib/utils` — `cn`
- `@phosphor-icons/react` — `ArrowRight`, `ArrowDown`, `Gear`, `Stethoscope`, `Package`
- `@/components/icons/phosphor` — `Buildings`, `CalendarDots`, `ShieldCheck`
- `apps/web-vite/app/lib/auth/browser-session.ts` — `getBrowserTenantSession`
- `apps/web-vite/app/components/persona-card.tsx` — `PersonaCard`

## Auth Behaviour

On mount a `useEffect` calls `getBrowserTenantSession()`:
- `isChecking=true` (initial) → CTAs and CTA band show "Loading…"
- Resolves with valid `userId` + `tenantId` → `isAuthenticated=true` → CTAs point to `/dashboard`
- Resolves without valid session → `isAuthenticated=false` → CTAs point to `/login`
- Rejects → `isAuthenticated=false` (fails safe to login)

This is a **client-side check only** — loader returns `null`; no server-side auth.

## PersonaCard Behaviour

- Colored left border (3px, `accentColor` prop)
- Background: large duotone icon at 7% opacity, scales up on hover
- Icon badge: accent-tinted background, shrinks on hover (`group-hover:scale-75`)
- Glow ring: `box-shadow: 0 0 0 1px accentColor, 0 8px 32px accentGlow` on hover
- Bloom: hidden glow div at card top fades in on hover
- Desktop: "Learn more" + `ArrowRight` slides up from bottom (`translate-y-full` → `translate-y-0`)
- Mobile: "Learn more" link always visible below card content

## Implementation Notes

- Dark mode forced locally via `.dark` class on wrapper — does not affect authenticated app pages
- `LANDING_STYLES` is a module-level constant (CSS string) injected via `<style dangerouslySetInnerHTML>` — safe for SSR since content is static
- Scroll listener uses `{ passive: true }` for performance
- `ComplianceCard` is an inline helper (not exported); move to `components/` if reuse needed
- Icons use the project-standard Phosphor-only rule — no Lucide

## Related Docs

- [`./admin/dashboard.md`](./admin/dashboard.md) — destination after authenticated "Continue to Dashboard"
- [`../reference-map/routes.md`](../reference-map/routes.md) — root and auth route inventory
- [`../components/`](../components/) — shared UI component docs
