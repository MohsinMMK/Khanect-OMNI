"""Tests for runtime MCP and knowledge integration behavior."""

import pytest

from app.config import Settings
from runtime.agent_runtime import AgentRuntime
from runtime.errors import MCPExecutionError


def _settings(**overrides) -> Settings:
    base = {
        "APP_NAME": "Khanect AI Service Test",
        "DEBUG": False,
        "ENVIRONMENT": "test",
        "JWT_SECRET": "test-secret",
        "JWT_ALGORITHM": "HS256",
        "JWT_AUDIENCE": "authenticated",
        "JWT_ISSUER": "https://supabase.khanect.in/auth/v1",
        "AI_PROVIDER_MODE": "mock",
        "MCP_ENABLED": True,
    }
    base.update(overrides)
    return Settings(**base)


def test_hybrid_knowledge_local_seed_lookup():
    """Local seed lookup should return deterministic ICD-11 results."""
    runtime = AgentRuntime(settings=_settings())
    result = runtime.knowledge.search("icd11", "hypertension", limit=3)
    assert len(result) >= 1
    assert any("hypertension" in str(item).lower() for item in result)


@pytest.mark.asyncio
async def test_runtime_mcp_cross_tenant_protection():
    """MCP calls should reject cross-tenant requests."""
    runtime = AgentRuntime(settings=_settings())
    with pytest.raises(MCPExecutionError):
        await runtime.query(
            agent_name="triage_agent",
            query="Fetch patient summary",
            session_id="sess-mcp-1",
            context={
                "mcp_calls": [
                    {
                        "server": "fhir",
                        "tool": "fhir_get_patient_summary",
                        "arguments": {"tenant_id": "other-tenant", "patient_id": "pat-1"},
                    }
                ]
            },
            tenant_id="tenant-1",
            user_id="user-1",
        )
