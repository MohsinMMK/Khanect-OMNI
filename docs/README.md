# Documentation Index

This repository separates documentation by purpose:

- `architecture/` for system architecture (agent orchestration, sub-agents, voice workflows)
- `auth/` for authentication architecture and operations
- `operations/` for operational runbooks (ABDM callbacks, voice/LiveKit)
- `plans/` for implementation plans and scoped follow-up work
- `reference/` for design-system and UI reference material
- `security/` for security implementation and authorization

Start with [reference/README.md](./reference/README.md) when you are implementing UI, tokens, layouts, patterns, or screen-level changes.

## Structure

```text
docs/
|-- README.md
|-- architecture/
|   `-- agents/              # 12 files: orchestrator, sub-agents, lifecycle, access control, voice
|-- auth/
|   |-- architecture.md      # Auth system overview
|   |-- api-guide.md         # API authentication patterns
|   |-- server-functions.md  # TanStack Start server function auth
|   |-- troubleshooting.md   # Auth debugging runbook
|   `-- security-incident.md # Security incident response
|-- operations/
|   |-- abdm/                # ABDM callback smoke tests
|   |-- mobile-web-runtime.md  # Mobile app web runtime configuration and troubleshooting
|   `-- voice/               # LiveKit runbooks, observability, pilot rollout
|-- plans/
|   |-- README.md
|   `-- 2026-03-23-frontend-auth-tenant-context-consolidation.md
|-- reference/
|   |-- README.md
|   |-- INDEX.md
|   |-- 08-design-system-quick-reference.md
|   |-- 10-shadcn-compliance.md
|   |-- accessibility/
|   |-- color-and-theme/
|   |-- components/
|   |-- frontend-patterns/
|   |-- motion/
|   |-- screen-specs/
|   |   |-- admin/
|   |   |-- provider/
|   |   |-- facilities/
|   |   `-- fulfillment/
|   |-- spacing-and-layout/
|   `-- typography/
`-- security/
    |-- auth-configuration.md
    |-- openfga-coverage-preflight.md
    |-- openfga-shadow-smoke-checklist.md
    |-- replay-protection.md
    |-- SECRET-MANAGEMENT.md
    `-- tenant-isolation.md
```

## Use This When

- Open `architecture/agents/` for agent orchestration design, sub-agent registry, request lifecycle, access control, voice workflows, and observability.
- Open `auth/` for authentication flow architecture, API integration guide, troubleshooting auth issues, or security incident response.
- Open `operations/abdm/` for ABDM callback verification and smoke testing.
- Open `operations/mobile-web-runtime.md` for mobile app web runtime configuration, native module handling, and troubleshooting web-specific issues.
- Open `operations/voice/` for LiveKit production runbooks, observability checklists, and pilot rollout plans.
- Open `plans/` for active implementation plans, scoped refactor proposals, and design-to-execution handoff documents.
- Open `reference/color-and-theme/` for semantic color tokens, runtime themes, chart color rules, and theme-variant behavior.
- Open `reference/color-and-theme/` first when replacing hardcoded palette utilities with semantic tokens after UI cleanup work.
- Open `reference/spacing-and-layout/` for spacing scales, layout measurements, grid rules, and structural rhythm.
- Open `reference/typography/` for font choices, type scale, numeric data display, and legibility rules.
- Open `reference/components/` for reusable patterns, component rules, and screen composition guidance.
- Open `reference/motion/` for transitions, reduced-motion policy, and interaction feedback rules.
- Open `reference/accessibility/` for a11y patterns, keyboard navigation, screen readers, and contrast rules.
- Open `reference/screen-specs/` for page or component-specific specifications, organized by persona (admin, provider, facilities, fulfillment).
- Open `reference/frontend-patterns/` for configuration, feature flags, i18n, and data fetching patterns.
- Open `security/` for auth configuration, OpenFGA coverage, replay protection, secret management, and tenant isolation.
