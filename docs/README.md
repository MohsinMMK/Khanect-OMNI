# Documentation Index

This repository separates documentation by purpose:

- `onboarding/` for new developer setup and environment configuration
- `architecture/` for system architecture (agent orchestration, sub-agents, voice workflows)
- `auth/` for authentication architecture and operations
- `api/` for backend API documentation
- `database/` for database schema, RLS policies, and multi-tenant data isolation
- `mobile/` for mobile app architecture and patterns
- `operations/` for operational runbooks (ABDM callbacks, voice/LiveKit)
- `plans/` for implementation plans and scoped follow-up work
- `reference/` for design-system and UI reference material
- `security/` for security implementation and authorization
- `troubleshooting/` for consolidated troubleshooting guides and debugging
- `archive/` for historical documentation

Start with [reference/README.md](./reference/README.md) when you are implementing UI, tokens, layouts, patterns, or screen-level changes.

## Structure

```text
docs/
|-- README.md
|-- onboarding/              # New developer setup guide
|   `-- README.md            # Environment setup, common issues
|-- architecture/
|   `-- agents/              # 11 files: orchestrator, sub-agents, lifecycle, access control, voice
|-- auth/
|   |-- architecture.md      # Auth system overview
|   |-- api-guide.md         # API authentication patterns
|   |-- server-functions.md  # TanStack Start server function auth
|   |-- troubleshooting.md   # Auth debugging runbook
|   `-- security-incident.md # Security incident response
|-- api/                     # Backend API documentation
|   |-- README.md            # API endpoints and service structure
|   `-- endpoints.md         # Complete API endpoint reference
|-- database/                # Database documentation
|   `-- schema.md            # Schema, RLS policies, tenant isolation
|-- mobile/                  # Mobile app documentation
|   `-- README.md            # Mobile architecture and patterns
|-- operations/
|   |-- abdm/                # ABDM callback smoke tests
|   |-- mobile-web-runtime.md  # Mobile app web runtime configuration
|   `-- voice/               # LiveKit runbooks, observability, pilot rollout
|-- plans/
|   |-- README.md
|   `-- *.md                 # Implementation plans
|-- reference/               # UI reference documentation
|   |-- README.md
|   |-- INDEX.md
|   |-- 08-design-system-quick-reference.md
|   |-- 10-shadcn-compliance.md
|   |-- accessibility/
|   |-- color-and-theme/
|   |-- components/
|   |-- data-layer/          # TanStack Query hooks documentation
|   |-- frontend-patterns/
|   |-- mobile/              # Mobile UI reference
|   |-- motion/
|   |-- reference-map/       # Route and feature inventories
|   |-- screen-specs/        # Persona-owned screen docs
|   |   |-- admin/
|   |   |-- provider/
|   |   |-- facilities/
|   |   |-- fulfillment/
|   |   |-- platform/
|   |   |-- patient/         # Mobile patient app
|   |   `-- staff/           # Mobile staff app
|   |-- server-functions/    # TanStack Start server functions
|   |-- spacing-and-layout/
|   `-- typography/
|-- security/
|   |-- auth-configuration.md
|   |-- openfga-coverage-preflight.md
|   |-- openfga-shadow-smoke-checklist.md
|   |-- replay-protection.md
|   |-- SECRET-MANAGEMENT.md
|   `-- tenant-isolation.md
`-- troubleshooting/          # Consolidated troubleshooting
|   `-- README.md            # Common issues, debug commands, escalation
-- archive/                 # Historical documentation
    `-- README.md
```

## Use This When

### New Developer Setup
- Open `onboarding/` for step-by-step setup instructions, prerequisites, environment configuration, and common first-time issues.

### Architecture & Design
- Open `architecture/agents/` for agent orchestration design, sub-agent registry, request lifecycle, access control, voice workflows, and observability.
- Open `api/` for backend API endpoints, service structure, and Encore.go documentation.
- Open `database/` for database schema documentation, RLS policies, and multi-tenant data isolation.
- Open `mobile/` for mobile app architecture, offline sync, and native module patterns.

### Authentication & Security
- Open `auth/` for authentication flow architecture, API integration guide, troubleshooting auth issues, or security incident response.
- Open `security/` for auth configuration, OpenFGA coverage, replay protection, secret management, and tenant isolation.

### Operations
- Open `operations/abdm/` for ABDM callback verification and smoke testing.
- Open `operations/mobile-web-runtime.md` for mobile app web runtime configuration.
- Open `operations/voice/` for LiveKit production runbooks, observability checklists, and pilot rollout.

### UI Reference
- Open `reference/color-and-theme/` for semantic color tokens, runtime themes, chart color rules.
- Open `reference/spacing-and-layout/` for spacing scales, layout measurements, grid rules.
- Open `reference/typography/` for font choices, type scale, numeric data display.
- Open `reference/components/` for reusable patterns and component rules.
- Open `reference/motion/` for transitions, reduced-motion policy, interaction feedback.
- Open `reference/accessibility/` for a11y patterns, keyboard navigation, screen readers.

### Development
- Open `reference/screen-specs/` for page-specific specs organized by persona (admin, provider, facilities, fulfillment, platform, patient, staff).
- Open `reference/reference-map/` for verified route inventories and feature mappings.
- Open `reference/data-layer/` for TanStack Query hooks and data fetching patterns.
- Open `reference/server-functions/` for TanStack Start server function patterns.
- Open `reference/frontend-patterns/` for configuration, feature flags, i18n.

### Planning
- Open `plans/` for active implementation plans and scoped refactor proposals.

### Troubleshooting
- Open `troubleshooting/` for consolidated debugging guides, diagnostic commands, and common issue resolutions.
- Open `auth/troubleshooting.md` for authentication-specific issues.

## Recent Updates

- **2026-04-23**: Production Hardening v0.6-op — Web-vite deployed to `apps-production` (2 replicas at `omni.khanect.com`), LiveKit TURN LB provisioned (`209.38.127.32`), staging fully decommissioned
- **2026-04-23**: Updated `archive/production-cutover-web-vite.md` — marked cutover complete
- **2026-04-23**: Updated `operations/voice/livekit-production-runbook.md` — production deployed status
- **2026-04-23**: Updated `security/openfga-shadow-smoke-checklist.md` — OpenFGA now deployed in shadow mode
- **2026-04-09**: Created `onboarding/` documentation for new developers
- **2026-04-09**: Created `database/schema.md` for database documentation
- **2026-04-09**: Created `api/endpoints.md` for complete API reference
- **2026-04-09**: Created `troubleshooting/` consolidated troubleshooting guide
- **2026-04-08**: Updated all path references from `apps/web-vite/src/` to `apps/web-vite/app/`
- **2026-04-08**: Added TanStack Router documentation to `reference/reference-map/`
- **2026-04-08**: Created `reference/data-layer/` documentation
- **2026-04-08**: Created `reference/server-functions/` documentation
- **2026-04-08**: Created `mobile/` documentation
- **2026-04-08**: Created `api/` documentation
- **2026-04-08**: Archived migration artifacts to `archive/`
