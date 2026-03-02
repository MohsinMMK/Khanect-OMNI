"""Integration tests for Retell webhook endpoint."""

import hashlib
import hmac
import json

from app.config import Settings
from app.main import app_state


def _settings_with_retell_secret(secret: str) -> Settings:
    return Settings(
        APP_NAME="Khanect AI Service Test",
        DEBUG=True,
        ENVIRONMENT="test",
        JWT_SECRET="test-secret-key-for-unit-tests-only",
        JWT_ALGORITHM="HS256",
        JWT_AUDIENCE="authenticated",
        JWT_ISSUER="https://supabase.khanect.in/auth/v1",
        RETELL_WEBHOOK_SECRET=secret,
        AI_PROVIDER_MODE="mock",
        WEB_INTERNAL_BASE_URL="",
        WEB_INTERNAL_SHARED_SECRET="",
    )


def _sign(secret: str, payload: dict) -> str:
    body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    digest = hmac.new(secret.encode("utf-8"), msg=body, digestmod=hashlib.sha256).hexdigest()
    return f"sha256={digest}"


def test_retell_webhook_rejects_invalid_signature(client, monkeypatch):
    """Invalid signature should be rejected."""
    from app import main as app_main
    from integrations.retell import RetellEventDeduplicator

    monkeypatch.setattr(app_main, "get_settings", lambda: _settings_with_retell_secret("retell-secret"))
    app_state["retell_deduplicator"] = RetellEventDeduplicator(ttl_seconds=300)

    payload = {
        "event_id": "evt-invalid-sig",
        "event_type": "booking_request",
        "data": {"patient_id": "patient-1", "department": "cardiology"},
    }

    response = client.post(
        "/api/ai/booking/retell-webhook",
        json=payload,
        headers={"x-retell-signature": "sha256=invalid"},
    )

    assert response.status_code == 401


def test_retell_webhook_replay_protection(client, monkeypatch):
    """Replayed event IDs should be ignored."""
    from app import main as app_main
    from integrations.retell import RetellEventDeduplicator

    secret = "retell-secret"
    monkeypatch.setattr(app_main, "get_settings", lambda: _settings_with_retell_secret(secret))
    app_state["retell_deduplicator"] = RetellEventDeduplicator(ttl_seconds=300)

    payload = {
        "event_id": "evt-replay-1",
        "event_type": "book_appointment",
        "intent": "book",
        "tenant_id": "tenant-123",
        "data": {
            "patient_id": "patient-123",
            "department": "cardiology",
            "date": "2026-03-03",
            "language": "en",
        },
    }
    signature = _sign(secret, payload)

    body = json.dumps(payload, separators=(",", ":"))
    first = client.post(
        "/api/ai/booking/retell-webhook",
        content=body,
        headers={
            "x-retell-signature": signature,
            "content-type": "application/json",
        },
    )
    assert first.status_code == 200
    assert first.json()["status"] == "ok"

    second = client.post(
        "/api/ai/booking/retell-webhook",
        content=body,
        headers={
            "x-retell-signature": signature,
            "content-type": "application/json",
        },
    )
    assert second.status_code == 200
    assert second.json()["status"] == "ignored"
    assert second.json()["reason"] == "duplicate_event"
