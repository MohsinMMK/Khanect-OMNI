# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v2.16 — Mobile & Compliance Enhancement

**Shipped:** 2026-03-20
**Phases:** 18 | **Plans:** 45 | **Sessions:** ~20+

### What Was Built
- Production hardening: job queue tests, CI optimization (57% faster), workflow standardization
- OpenFGA authorization: model, parity closure, enforce readiness with staging runbook
- Self-hosted Supabase on DOKS BLR1 (CloudNativePG, GoTrue, PostgREST, Realtime, Kong)
- LiveKit voice gateway: WebRTC in-app voice, Sarvam STT/TTS, Genkit multi-step pipeline
- Escalation & safety: P0 emergency detection (12 keywords), jailbreak protection, emergency UI
- Agent-specific observability: Prometheus metrics, Sentry error tracking, LLM cost tracking
- Clinical Agent: role-based access (Patient READ, Provider/Nurse/Admin FULL), consent-aware
- Billing Agent: role-based access (Patient/Nurse/Provider READ, Staff/Admin FULL)
- Compliance Agent: role-based access (Provider READ, Admin FULL), dashboard, copilot sidebars
- Mobile patient compliance & billing views, automated alerts, scheduled audits with email delivery

### What Worked
- Wave-based plan execution with parallel agents — efficient for independent work streams
- GSD workflow structure kept phases well-scoped and verifiable
- Color theme audit test caught hardcoded Tailwind colors early — allowlist pattern worked well
- Deriving state from tRPC queries instead of syncing through useState — clean pattern
- Build-tag-guarded CGO code — CI works everywhere without native deps
- Role-based access matrix documented early — drove clean implementation across 3 agent phases
- UAT verification after each phase caught real issues before CI

### What Was Inefficient
- REQUIREMENTS.md traceability table went stale — several items marked "Not started" that were completed
- Phase 9/10 WebSocket transport work was superseded by Phase 11 LiveKit — partial rework
- Some lint issues (setState-in-effect, no-explicit-any) only caught in CI, not during development
- Multiple iterations needed for color theme audit allowlist (3 rounds to find all violating paths)

### Patterns Established
- Status-indicator allowlist in color theme audit for components that legitimately use semantic colors
- tRPC router handlers without explicit return types — let TypeScript infer for better downstream DX
- Agent access contract pattern: `AgentAccessLevel()` function + role-based tool filtering
- Compliance copilot sidebar pattern: embedded in provider/admin views with contextual preload
- Mobile service layer pattern: thin tRPC wrappers in `lib/{domain}/service.ts`
- Phase summaries with UAT test counts for traceability

### Key Lessons
1. Document the target access matrix early — it becomes the spec that drives 3+ phases of implementation
2. LiveKit SFU was the right abstraction level — don't build raw WebSocket voice when production SDKs exist
3. CI lint rules should be checked locally before pushing — saves round-trip time
4. Derive state from queries, don't sync — avoids entire classes of React bugs
5. Self-hosted Supabase is viable on DOKS — CloudNativePG handles PG well in-cluster

### Cost Observations
- Model mix: ~60% opus, ~30% sonnet, ~10% haiku (across GSD agents)
- Sessions: 20+ across 14 days
- Notable: Parallel agent execution (research, plan-check, verification) was cost-effective for quality

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | ~10 | 7 | Established GSD workflow, planning structure |
| v2.16 | ~20+ | 18 | Wave-based execution, parallel agents, UAT verification |

### Cumulative Quality

| Milestone | Tests | Coverage | Files Changed |
|-----------|-------|----------|---------------|
| v1.0 | ~180 | Moderate | ~200 |
| v2.16 | 242+ web, 30+ Go | Good | 873 |

### Top Lessons (Verified Across Milestones)

1. Planning structure (ROADMAP → REQUIREMENTS → phases → plans) prevents scope creep and enables parallel work
2. Verify before claiming done — always run lint/typecheck/test/build
3. Archive completed milestones — keeps working documents constant-size
