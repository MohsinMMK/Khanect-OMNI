# AI Runtime Feature-Flag Runbook

## Goals

- Roll out provider-backed runtime safely.
- Keep rollback paths immediate.
- Default CI/test behavior to mock/offline mode.

## Critical Flags

- `AI_PROVIDER_MODE`
  - `mock`: no live provider calls (default for CI/test).
  - `live`: use configured provider keys.
  - `hybrid`: live providers enabled with fallback behavior handled by adapters.
- `AGNO_ENABLED`
  - Enables runtime-backed `AgnoAgent` execution path.
- `MCP_ENABLED`
  - Enables MCP adapter registration in runtime.
- `MCP_STANDALONE_MODE`
  - Signals standalone MCP deployment mode.
- `KNOWLEDGE_DB_SYNC_ENABLED`
  - Enables DB sync path for knowledge layer.

## Recommended Rollout

1. Deploy with:
   - `AI_PROVIDER_MODE=mock`
   - `MCP_ENABLED=true`
   - `KNOWLEDGE_DB_SYNC_ENABLED=false`
2. Verify:
   - `/api/ai/query` returns additive metadata.
   - Existing triage/booking/auth tests stay green.
3. Enable live providers per environment:
   - set provider API keys.
   - switch `AI_PROVIDER_MODE=live` (or `hybrid`).
4. Enable Retell webhook only after:
   - `RETELL_WEBHOOK_SECRET` configured
   - `WEB_INTERNAL_BASE_URL` and `WEB_INTERNAL_SHARED_SECRET` configured.

## Rollback Steps

Provider failures:

1. Set `AI_PROVIDER_MODE=mock`.
2. Restart AI service.
3. Confirm `/api/ai/query` still responds using mock provider adapters.

Retell/bridge failures:

1. Remove `RETELL_WEBHOOK_SECRET` or block webhook route upstream.
2. Remove `WEB_INTERNAL_BASE_URL` to disable internal bridge dispatch.
3. Confirm endpoint returns non-dispatched bridge status.

MCP issues:

1. Set `MCP_ENABLED=false`.
2. Restart AI service.
3. Confirm query path works without MCP context calls.

## Operational Checks

- Signature mismatch rate for `/api/ai/booking/retell-webhook`.
- Duplicate event handling rate (`duplicate_event` responses).
- Provider routing metrics by `agent_name`, `provider`, `provider_model`.
- Error count spikes in `/api/ai/admin/stats`.
