"""Tests for AI runtime routing and provider metadata."""

import pytest

from app.config import Settings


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
    }
    base.update(overrides)
    return Settings(**base)


@pytest.mark.asyncio
async def test_runtime_defaults_use_domain_provider_split():
    """Triage should default to Anthropic, booking to OpenAI."""
    from runtime.agent_runtime import AgentRuntime

    runtime = AgentRuntime(settings=_settings())

    assert runtime.route_provider("triage_agent") == "anthropic"
    assert runtime.route_provider("booking_agent") == "openai"


@pytest.mark.asyncio
async def test_runtime_allows_model_overrides():
    """Per-agent model overrides should be respected."""
    from runtime.agent_runtime import AgentRuntime

    runtime = AgentRuntime(
        settings=_settings(
            AI_MODEL_BOOKING_OPENAI="gpt-4o-mini",
            AI_MODEL_TRIAGE_ANTHROPIC="claude-3-5-haiku-20241022",
        )
    )

    assert runtime.route_model("booking_agent", "openai") == "gpt-4o-mini"
    assert (
        runtime.route_model("triage_agent", "anthropic")
        == "claude-3-5-haiku-20241022"
    )


@pytest.mark.asyncio
async def test_runtime_response_includes_additive_metadata_fields():
    """Runtime responses should include additive metadata fields."""
    from runtime.agent_runtime import AgentRuntime

    runtime = AgentRuntime(settings=_settings())

    response = await runtime.query(
        agent_name="booking_agent",
        query="Book me for tomorrow",
        session_id="sess-rt-1",
        context={"department": "cardiology"},
        tenant_id="tenant-123",
        user_id="user-456",
    )

    assert response.session_id == "sess-rt-1"
    assert response.model
    assert response.agent_name == "booking_agent"
    assert response.provider in {"openai", "anthropic"}
    assert response.provider_model
    assert response.trace_id
