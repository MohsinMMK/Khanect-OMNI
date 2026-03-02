# Khanect AI Service

FastAPI AI service for Khanect Omni Health with tenant-safe runtime orchestration, tool execution, MCP adapters, and Retell webhook support.

## Key Capabilities

- Multi-tenant JWT auth with role-based access control.
- Runtime provider routing:
  - `triage`, `clinical`, `compliance` -> Anthropic (default)
  - `booking`, `billing` -> OpenAI (default)
  - Per-agent model overrides via environment variables.
- Additive metadata on query responses: `agent_name`, `provider`, `provider_model`, `trace_id`.
- Tool registry with role, category, risk, and safety tags.
- Hybrid knowledge base:
  - Local deterministic seed datasets by default
  - Optional DB sync path behind feature flag.
- MCP server adapters (hybrid mode):
  - In-process default
  - Standalone-capable mode via runtime toggle.
- Retell booking webhook with signature validation and replay protection.
- Internal bridge to `apps/web` for booking-confirmation reminder dispatch.

## Project Structure

```text
services/ai/
  app/
    main.py
    auth.py
    config.py
    middleware.py
  agents/
    base.py
    triage.py
    booking.py
    billing.py
    clinical.py
    compliance.py
  runtime/
    agent_runtime.py
    provider_base.py
    openai_provider.py
    anthropic_provider.py
    feature_flags.py
    errors.py
  tools/
    registry.py
    bootstrap.py
    icd11.py
    drug_interactions.py
    slot_checker.py
    gst_calculator.py
  knowledge/
    store.py
    contracts.py
    seeds/
  mcp_servers/
    fhir_server.py
    billing_server.py
  integrations/
    retell.py
  tests/
```

## API Endpoints

- `GET /health`
- `GET /ready`
- `GET /api/ai/tenant`
- `POST /api/ai/query`
- `POST /api/ai/query/stream`
- `GET /api/ai/tools`
- `GET /api/ai/tools/categories`
- `POST /api/ai/safety/check`
- `GET /api/ai/admin/stats`
- `POST /api/ai/triage/assess`
- `POST /api/ai/triage/department`
- `POST /api/ai/booking/slots`
- `POST /api/ai/booking/create`
- `POST /api/ai/booking/confirm`
- `POST /api/ai/booking/cancel`
- `POST /api/ai/booking/reschedule`
- `GET /api/ai/booking/appointments`
- `POST /api/ai/booking/retell-webhook`

## Environment Variables

Core:

- `JWT_SECRET` (required)
- `OPENAI_API_KEY` (optional in mock mode)
- `ANTHROPIC_API_KEY` (optional in mock mode)
- `AI_PROVIDER_MODE` (`mock` | `live` | `hybrid`)
- `AGNO_ENABLED`
- `AGNO_VERSION`

Model routing overrides:

- `AI_MODEL_BOOKING_OPENAI`
- `AI_MODEL_BILLING_OPENAI`
- `AI_MODEL_TRIAGE_ANTHROPIC`
- `AI_MODEL_CLINICAL_ANTHROPIC`
- `AI_MODEL_COMPLIANCE_ANTHROPIC`
- `AI_MODEL_BOOKING_ANTHROPIC`
- `AI_MODEL_BILLING_ANTHROPIC`
- `AI_MODEL_TRIAGE_OPENAI`
- `AI_MODEL_CLINICAL_OPENAI`
- `AI_MODEL_COMPLIANCE_OPENAI`

Retell and bridge:

- `RETELL_API_KEY`
- `RETELL_WEBHOOK_SECRET`
- `RETELL_DEFAULT_LANGUAGES`
- `WEB_INTERNAL_BASE_URL`
- `WEB_INTERNAL_SHARED_SECRET`

MCP and knowledge:

- `MCP_ENABLED`
- `MCP_STANDALONE_MODE`
- `MCP_FHIR_ENABLED`
- `MCP_BILLING_ENABLED`
- `MCP_REQUEST_TIMEOUT_SECONDS`
- `KNOWLEDGE_HYBRID_ENABLED`
- `KNOWLEDGE_DB_SYNC_ENABLED`

## Verification

```bash
cd services/ai
python -m pytest tests/test_auth.py
python -m pytest tests/test_runtime.py tests/test_runtime_integrations.py
python -m pytest tests/test_retell_webhook.py tests/test_web_bridge.py
```

## Runbook

See `services/ai/docs/feature-flag-runbook.md`.
