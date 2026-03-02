# Priority 3 Implementation Plan: AI Runtime + MCP + Tools + Knowledge + Retell Omni-Channel

## Summary
Implement only Priority 3 (`3.1` to `3.5`) in phased PRs, using a core-runtime-first approach. Keep all existing `/api/ai/*` contracts backward compatible (additive-only), replace stubs with real provider-backed logic behind feature flags, and deliver full voice plus WhatsApp flow with Hindi, English, and Telugu.

## Execution Status (2026-03-02)

### Completed
- Phase 1 complete:
  - Added `services/ai/runtime/` modules:
    - `provider_base.py`
    - `openai_provider.py`
    - `anthropic_provider.py`
    - `agent_runtime.py`
    - `feature_flags.py`
    - `errors.py`
  - Refactored `agents/base.py`:
    - `AgnoAgent` now runtime-backed.
    - `EchoAgent` retained for debug/test mode.
  - Added pinned `agno==2.5.5` in `services/ai/requirements.txt`.
  - Added runtime/env config fields in `services/ai/app/config.py` and `services/ai/.env.example`.
  - Added additive query metadata fields in `models/schemas.py`:
    - `agent_name`, `provider`, `provider_model`, `trace_id`.

- Phase 2 complete:
  - Migrated `triage`, `booking`, `billing`, `clinical`, `compliance` agents with runtime-backed `process_request`.
  - `app/main.py` query endpoint now routes by `context.agent_name`.
  - Removed placeholder/example tool registration.
  - Added centralized domain tool bootstrap:
    - `services/ai/tools/bootstrap.py`.

- Phase 3 complete:
  - Added domain tools:
    - `services/ai/tools/icd11.py`
    - `services/ai/tools/drug_interactions.py`
    - `services/ai/tools/slot_checker.py`
    - `services/ai/tools/gst_calculator.py`
  - Added hybrid knowledge layer:
    - `services/ai/knowledge/contracts.py`
    - `services/ai/knowledge/store.py`
    - local seed datasets under `services/ai/knowledge/seeds/`.
  - Extended `ToolRegistry` metadata (additive):
    - `risk_level`
    - `safety_tags`.

- Phase 4 complete:
  - Added MCP servers:
    - `services/ai/mcp_servers/fhir_server.py`
    - `services/ai/mcp_servers/billing_server.py`
  - Runtime MCP integration added in `services/ai/runtime/agent_runtime.py`:
    - per-agent capability mapping,
    - in-process default adapters,
    - standalone-mode flag handling,
    - strict tenant-aware context checks.

- Phase 5 complete:
  - Added Retell integration module:
    - `services/ai/integrations/retell.py`.
  - Added endpoint:
    - `POST /api/ai/booking/retell-webhook`.
  - Added webhook signature verification and replay protection (TTL dedupe).
  - Added internal bridge route in web app:
    - `apps/web/src/app/internal/ai/booking-confirmation/route.ts`.
  - Bridge route triggers `runAppointmentRemindersJob`.
  - Language defaults configured via `RETELL_DEFAULT_LANGUAGES` (`en,hi,te`).

- Phase 6 complete:
  - Updated docs:
    - `services/ai/README.md`
    - `services/ai/docs/feature-flag-runbook.md`.
  - Normalized corrupted user-facing text in touched agent files to plain text.

### Verification Run
- `cd services/ai && python -m pytest` -> PASS (`116 passed`).
- New tests added and passing:
  - `tests/test_runtime.py`
  - `tests/test_runtime_integrations.py`
  - `tests/test_retell_webhook.py`
  - `tests/test_web_bridge.py`
- Attempted `pnpm nx run web:typecheck` from repo root:
  - Could not run in current environment because `pnpm` is not installed on PATH.

## Public APIs, Interfaces, and Types (Additive-Only)
1. Keep existing endpoints unchanged in path and required fields:
   - `/api/ai/query`
   - `/api/ai/query/stream`
   - `/api/ai/triage/*`
   - `/api/ai/booking/*`
   - `/api/ai/tools*`
   - `/api/ai/safety/check`
   - `/api/ai/admin/stats`
2. Add new AI endpoint:
   - `POST /api/ai/booking/retell-webhook` for Retell event intake.
3. Add internal web bridge endpoint (private):
   - `POST /internal/ai/booking-confirmation` in `apps/web` to trigger existing reminder job pipeline.
4. Extend response metadata additively in `AgentQueryResponse`:
   - `agent_name`
   - `provider`
   - `provider_model`
   - `trace_id`
   (optional fields only).
5. Add new config and environment fields in `services/ai/app/config.py` and `services/ai/.env.example`:
   - `AGNO_ENABLED`
   - `AGNO_VERSION`
   - `AI_PROVIDER_MODE`
   - per-agent model overrides
   - `RETELL_API_KEY`
   - `RETELL_WEBHOOK_SECRET`
   - `RETELL_DEFAULT_LANGUAGES`
   - `WEB_INTERNAL_BASE_URL`
   - `WEB_INTERNAL_SHARED_SECRET`
   - MCP runtime toggles
6. Add provider and runtime interfaces:
   - `services/ai/runtime/` with typed contracts for LLM providers, MCP adapters, tool execution, and knowledge lookup.

## Implementation Plan (Phased PRs)

### Phase 1: Core Runtime and Provider Adapters (Priority 3.1 foundation)
1. Create `services/ai/runtime/` modules:
   - `provider_base.py`
   - `openai_provider.py`
   - `anthropic_provider.py`
   - `agent_runtime.py`
   - `feature_flags.py`
   - `errors.py`
2. Add Agno dependency and adapter:
   - update `services/ai/requirements.txt` to include pinned `agno` and runtime dependencies for MCP and Retell integration.
3. Refactor `agents/base.py`:
   - retain safety and confirmation model,
   - replace `AgnoAgent` stub with runtime-backed implementation,
   - keep `EchoAgent` for debug and test mode.
4. Wire model routing defaults:
   - triage, compliance, clinical -> Anthropic
   - booking, billing -> OpenAI
   - all overridable by environment variables.
5. Keep existing auth and safety middleware behavior unchanged.

### Phase 2: Agent Migration to Real Runtime (Priority 3.1 completion)
1. Migrate `agents/triage.py`, `agents/booking.py`, `agents/billing.py`, `agents/clinical.py`, `agents/compliance.py` to runtime orchestration.
2. Preserve existing endpoint-level behavior and schema expectations.
3. Remove placeholder and example tool registration from `app/main.py` and register real domain tools via centralized registry bootstrap.

### Phase 3: AI Tools and Knowledge Bases (Priorities 3.3 and 3.4)
1. Add tools:
   - `services/ai/tools/icd11.py`
   - `services/ai/tools/drug_interactions.py`
   - `services/ai/tools/slot_checker.py`
   - `services/ai/tools/gst_calculator.py`
2. Add knowledge layer (hybrid):
   - `services/ai/knowledge/` with local seed datasets and loader/sync contracts.
3. Implement hybrid mode:
   - local deterministic reads by default,
   - optional database-backed refresh/sync path behind feature flag.
4. Register tools with role and safety metadata in existing `ToolRegistry`.

### Phase 4: MCP Servers (Priority 3.2, Hybrid runtime)
1. Add:
   - `services/ai/mcp_servers/fhir_server.py`
   - `services/ai/mcp_servers/billing_server.py`
2. Support hybrid operation:
   - in-process adapters by default,
   - optional standalone MCP launch mode for scale-out.
3. Add runtime registration:
   - `agent_runtime` attaches MCP tools per agent capability set.
4. Add strict tenant-aware request context propagation into MCP calls.

### Phase 5: Retell and Omni-Channel (Priority 3.5)
1. Add `services/ai/integrations/retell.py` and webhook verification utilities.
2. Implement `POST /api/ai/booking/retell-webhook` in `services/ai/app/main.py`:
   - parse event,
   - map intent,
   - call booking runtime,
   - return Retell-compliant payload.
3. Language support:
   - Hindi, English, Telugu in first release,
   - configurable per tenant and default locale.
4. WhatsApp reuse path:
   - AI service calls new internal endpoint in `apps/web` (`/internal/ai/booking-confirmation`) secured by shared secret;
   - web triggers existing `runAppointmentRemindersJob`.
5. Add idempotency and replay protection for webhook events using event IDs and short TTL storage.

### Phase 6: Hardening, Docs, and Cleanup
1. Update `services/ai/README.md` and endpoint docs for new runtime, MCP, Retell flow, and environment variables.
2. Add operational runbook for feature flags and rollback toggles.
3. Normalize user-facing text output in touched agent files to valid UTF-8/plain text where corrupted symbols currently appear.

## Test Cases and Verification Scenarios
1. Existing tests remain green:
   - `services/ai/tests/test_auth.py`
   - `services/ai/tests/test_safety.py`
   - `services/ai/tests/test_triage.py`
   - `services/ai/tests/test_booking.py`
2. New unit tests:
   - provider adapters,
   - runtime routing,
   - tool registry integration,
   - MCP adapter behavior,
   - knowledge loader/sync logic.
3. New integration tests:
   - `/api/ai/query` with provider mocks,
   - `/api/ai/booking/retell-webhook` signature validation and idempotency,
   - internal web bridge call contract.
4. Contract tests:
   - additive response fields do not break existing schema consumers.
5. Security tests:
   - cross-tenant attempts blocked across MCP and tool calls,
   - webhook secret mismatch rejected,
   - replayed webhook events ignored.
6. Offline-first CI behavior:
   - default test mode uses mocks and feature flags;
   - optional live integration tests gated by explicit environment flags.
7. Commands for verification:
   - `cd services/ai && pytest`
   - targeted test subsets for runtime, MCP, and Retell modules.

## Assumptions and Defaults Locked
1. Scope is Priority 3 only, full `3.1` to `3.5`.
2. Delivery is phased PRs, not a single large PR.
3. Runtime strategy is core runtime first.
4. External APIs are feature-flagged with mocked defaults in tests.
5. Model strategy is domain-specific split across Anthropic and OpenAI with environment overrides.
6. API compatibility is additive-only for existing `/api/ai/*`.
7. Retell first release is full omni-channel with Hindi, English, Telugu.
8. WhatsApp dispatch reuses existing web reminder infrastructure via internal secured bridge endpoint.
9. MCP runtime is hybrid: in-process default, standalone-capable.
10. Knowledge base is hybrid: local seeded datasets plus optional database sync path.
