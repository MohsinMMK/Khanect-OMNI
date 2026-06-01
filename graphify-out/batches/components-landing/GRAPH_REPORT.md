# Graph Report - apps/web-vite/app/components/landing/**/*  (2026-06-02)

## Corpus Check
- 24 files · ~9,487 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 68 nodes · 150 edges · 10 communities (7 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-landing 0|components-landing 0]]
- [[_COMMUNITY_components-landing 1|components-landing 1]]
- [[_COMMUNITY_components-landing 2|components-landing 2]]
- [[_COMMUNITY_components-landing 3|components-landing 3]]
- [[_COMMUNITY_components-landing 4|components-landing 4]]
- [[_COMMUNITY_components-landing 5|components-landing 5]]
- [[_COMMUNITY_components-landing 6|components-landing 6]]
- [[_COMMUNITY_components-landing 7|components-landing 7]]
- [[_COMMUNITY_components-landing 8|components-landing 8]]
- [[_COMMUNITY_components-landing 9|components-landing 9]]

## God Nodes (most connected - your core abstractions)
1. `useReducedMotion()` - 25 edges
2. `ScrollReveal()` - 11 edges
3. `oklchAlpha()` - 6 edges
4. `MagneticButton()` - 5 edges
5. `GlowCard()` - 4 edges
6. `useLenis()` - 4 edges
7. `ParticleCanvas()` - 3 edges
8. `HeroSection()` - 3 edges
9. `IntegrationsSection()` - 3 edges
10. `LandingNav()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `MeridianLine()` --calls--> `useReducedMotion()`  [EXTRACTED]
  effects/MeridianLine.tsx → hooks/useReducedMotion.ts
- `AnimatedCounter()` --calls--> `useReducedMotion()`  [EXTRACTED]
  sections/StatsSection.tsx → hooks/useReducedMotion.ts
- `MagneticButton()` --calls--> `useReducedMotion()`  [EXTRACTED]
  effects/MagneticButton.tsx → hooks/useReducedMotion.ts
- `ParticleCanvas()` --calls--> `useReducedMotion()`  [EXTRACTED]
  effects/ParticleCanvas.tsx → hooks/useReducedMotion.ts
- `ScrollReveal()` --calls--> `useReducedMotion()`  [EXTRACTED]
  effects/ScrollReveal.tsx → hooks/useReducedMotion.ts

## Import Cycles
- None detected.

## Communities (10 total, 3 thin omitted)

### Community 0 - "components-landing 0"
Cohesion: 0.19
Nodes (9): ScrollReveal(), ScrollRevealProps, DashboardPreview(), FAQS, FAQSection(), AnimatedCounter(), STATS, StatsSection() (+1 more)

### Community 1 - "components-landing 1"
Cohesion: 0.25
Nodes (7): useLenis(), LandingPage(), BentoFeatures(), Footer(), FOOTER_LINKS, LogoMarquee(), PARTNERS

### Community 2 - "components-landing 2"
Cohesion: 0.38
Nodes (6): GlowCard(), GlowCardProps, oklchAlpha(), FEATURES, COMPLIANCE_ITEMS, ComplianceSection()

### Community 3 - "components-landing 3"
Cohesion: 0.32
Nodes (5): MagneticButton(), MagneticButtonProps, CTABand(), PricingPreview(), TIERS

### Community 4 - "components-landing 4"
Cohesion: 0.33
Nodes (4): COLORS, Particle, ParticleCanvas(), HeroSection()

### Community 6 - "components-landing 6"
Cohesion: 0.67
Nodes (3): TextReveal(), TextRevealProps, useReducedMotion()

### Community 7 - "components-landing 7"
Cohesion: 0.50
Nodes (3): LandingNav(), NAV_LINKS, SECTION_IDS

## Knowledge Gaps
- **18 isolated node(s):** `GlowCardProps`, `MagneticButtonProps`, `MeridianLineProps`, `Particle`, `COLORS` (+13 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useReducedMotion()` connect `components-landing 6` to `components-landing 0`, `components-landing 1`, `components-landing 3`, `components-landing 4`, `components-landing 5`, `components-landing 7`, `components-landing 8`, `components-landing 9`?**
  _High betweenness centrality (0.263) - this node is a cross-community bridge._
- **Why does `ScrollReveal()` connect `components-landing 0` to `components-landing 8`, `components-landing 2`, `components-landing 3`, `components-landing 6`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Why does `oklchAlpha()` connect `components-landing 2` to `components-landing 4`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `GlowCardProps`, `MagneticButtonProps`, `MeridianLineProps` to the rest of the system?**
  _18 weakly-connected nodes found - possible documentation gaps or missing edges._