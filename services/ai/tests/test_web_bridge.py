"""Tests for internal web bridge dispatch helper."""

import pytest

from app.config import Settings
from integrations.retell import dispatch_booking_confirmation_to_web


def _settings(**overrides) -> Settings:
    base = {
        "APP_NAME": "Khanect AI Service Test",
        "DEBUG": False,
        "ENVIRONMENT": "test",
        "JWT_SECRET": "test-secret",
        "JWT_ALGORITHM": "HS256",
        "JWT_AUDIENCE": "authenticated",
        "JWT_ISSUER": "https://supabase.khanect.in/auth/v1",
    }
    base.update(overrides)
    return Settings(**base)


@pytest.mark.asyncio
async def test_web_bridge_dispatch_requires_config():
    """Bridge dispatch should short-circuit when config is missing."""
    result = await dispatch_booking_confirmation_to_web(
        settings=_settings(WEB_INTERNAL_BASE_URL=None, WEB_INTERNAL_SHARED_SECRET=None),
        payload={"tenantId": "tenant-1"},
    )
    assert result["dispatched"] is False
    assert "reason" in result


@pytest.mark.asyncio
async def test_web_bridge_dispatch_success(monkeypatch):
    """Bridge dispatch should return success for 2xx responses."""
    class _FakeResponse:
        status_code = 200

        @property
        def text(self):
            return "ok"

        def json(self):
            return {"status": "ok"}

    class _FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return None

        async def post(self, *args, **kwargs):
            return _FakeResponse()

    from integrations import retell as retell_module

    monkeypatch.setattr(retell_module.httpx, "AsyncClient", _FakeClient)

    result = await dispatch_booking_confirmation_to_web(
        settings=_settings(
            WEB_INTERNAL_BASE_URL="http://web:3000",
            WEB_INTERNAL_SHARED_SECRET="internal-secret",
        ),
        payload={"tenantId": "tenant-1"},
    )

    assert result["dispatched"] is True
