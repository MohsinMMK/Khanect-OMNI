# Landing Page Redesign Design

**Date:** 2026-03-07

## Goal

Replace the current generic homepage with a buyer-led landing page that positions Khanect Omni Health as a clinically credible, premium hospital operating system.

## Audience

- Primary audience above the fold: hospital leadership and buyers
- Supporting audiences lower on the page: clinicians, operational teams, partners, and existing users

## Tone

- Clinical and trusted
- Premium and modern
- Operationally confident rather than hype-driven

## CTA Hierarchy

1. Primary hero CTA: `Contact sales`
2. Secondary hero CTA: `Book a demo`
3. Header utility action: `Sign in`

## Core Narrative

The landing page should present Khanect as the operating layer for modern hospitals. Leadership should immediately understand the product promise, and the page should then prove that promise through interface-led storytelling across command visibility, provider workflow, fulfillment coordination, and facilities execution.

## Page Structure

1. Header with wordmark, nav, `Sign in`, and persistent `Contact sales`
2. Hero with buyer-led headline, short subhead, CTA pair, trust cues, and a layered product mosaic
3. Operating thesis section explaining the product promise in plain terms
4. Leadership product slice focused on visibility, queues, alerts, and oversight
5. Clinical workflow slice focused on provider speed and patient context
6. Fulfillment and facilities slice focused on queue movement, job resolution, and execution tracking
7. Platform trust section covering multi-tenant control, role-based access, auditability, India-hosted posture, and ABDM-aware framing
8. Compact role strip confirming coverage across leadership, providers, ops teams, and staff
9. Final CTA section for hospital leadership with quieter `Sign in` access for existing users

## Visual Direction

- Preserve the app's existing glass/token system from `apps/web/src/app/globals.css`
- Bias toward a cool, clinical palette rather than warm lifestyle styling
- Use restrained atmosphere, subtle depth, and strong scan-first hierarchy
- Avoid abstract blob-art, loud gradients, or startup-style motion
- Keep the page visually connected to the product UI rather than making it feel like a disconnected marketing microsite

## Layout Rules

- Use a 12-column desktop grid
- Keep the existing spacing rhythm: `20px` grid gaps and `p-5`/`p-6` card shells
- Make the hero split-layout: narrative on the left, layered product mosaic on the right
- Alternate narrative and UI-led sections to avoid repetitive card stacking
- Collapse to a clean single-column story on mobile with one dominant panel per section

## Component Strategy

- Build from the repo's shadcn `base-nova` and Base UI primitives
- Use `Button` for CTAs, `Card` composition for hero panels and section shells, `Badge` for trust cues, and `Separator` for section transitions
- Reuse the repo's bento/grid language where it helps the product mosaic, but do not force the whole page into dashboard geometry
- Keep colors and spacing token-driven with semantic classes instead of one-off styling

## Content Guardrails

- No invented testimonials, logos, or customer proof
- No unsupported outcome claims
- No hype language like "revolutionize healthcare"
- Trust messaging should focus on system qualities that the product can credibly claim today

## Accessibility And Motion

- Maintain semantic heading order from hero to final CTA
- Preserve visible focus states and 44px minimum touch targets on mobile
- Ensure AA-level contrast, especially inside glass surfaces
- Keep motion minimal, purposeful, and compatible with `prefers-reduced-motion`
- Never delay access to key content with entrance animation

## Success Criteria

- The hero communicates the buyer story in under 3 seconds
- The page feels premium and clinically trustworthy without external proof artifacts
- The UI previews are readable and persuasive across desktop, tablet, and mobile
- The landing page feels like part of the app's design system, not a separate brand site
