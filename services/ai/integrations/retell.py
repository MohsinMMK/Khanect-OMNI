"""Retell integration helpers for webhook verification and booking bridge."""

import hashlib
import hmac
import json
import time
from typing import Any, Dict, Optional

import httpx

from app.config import Settings


class RetellWebhookVerifier:
    """Verifies Retell webhook signatures."""

    def __init__(self, secret: Optional[str]):
        self.secret = secret or ""

    def verify(self, *, payload: bytes, signature: Optional[str]) -> bool:
        """Validate payload HMAC signature."""
        if not self.secret:
            return False
        if not signature:
            return False

        digest = hmac.new(
            self.secret.encode("utf-8"),
            msg=payload,
            digestmod=hashlib.sha256,
        ).hexdigest()
        expected = f"sha256={digest}"
        return hmac.compare_digest(expected, signature)


class RetellEventDeduplicator:
    """In-memory dedupe with short TTL for replay protection."""

    def __init__(self, ttl_seconds: int = 300):
        self.ttl_seconds = ttl_seconds
        self._seen: Dict[str, float] = {}

    def seen_or_mark(self, event_id: str) -> bool:
        """Return True if already seen in TTL window, else mark and return False."""
        now = time.time()
        self._compact(now)

        expires_at = self._seen.get(event_id)
        if expires_at and expires_at > now:
            return True

        self._seen[event_id] = now + self.ttl_seconds
        return False

    def _compact(self, now: float) -> None:
        expired = [key for key, expiry in self._seen.items() if expiry <= now]
        for key in expired:
            self._seen.pop(key, None)


def map_retell_event_to_booking_action(event: Dict[str, Any]) -> Dict[str, Any]:
    """Map Retell webhook event payload into booking action primitives."""
    intent = (
        event.get("intent")
        or event.get("data", {}).get("intent")
        or event.get("event_type")
        or "unknown"
    )

    payload = event.get("data", {})
    action = "query"
    if "book" in str(intent).lower():
        action = "book"
    elif "cancel" in str(intent).lower():
        action = "cancel"
    elif "reschedule" in str(intent).lower():
        action = "reschedule"

    return {
        "action": action,
        "tenant_id": event.get("tenant_id") or payload.get("tenant_id"),
        "patient_id": payload.get("patient_id"),
        "department": payload.get("department", "general_medicine"),
        "date": payload.get("date"),
        "phone": payload.get("phone"),
        "language": payload.get("language", "en"),
        "raw_intent": intent,
        "event_id": event.get("event_id") or payload.get("event_id"),
    }


async def dispatch_booking_confirmation_to_web(
    *,
    settings: Settings,
    payload: Dict[str, Any],
    timeout_seconds: int = 8,
) -> Dict[str, Any]:
    """Dispatch booking confirmation signal to internal web bridge endpoint."""
    if not settings.WEB_INTERNAL_BASE_URL:
        return {"dispatched": False, "reason": "WEB_INTERNAL_BASE_URL not configured"}
    if not settings.WEB_INTERNAL_SHARED_SECRET:
        return {"dispatched": False, "reason": "WEB_INTERNAL_SHARED_SECRET not configured"}

    url = settings.WEB_INTERNAL_BASE_URL.rstrip("/") + "/internal/ai/booking-confirmation"
    headers = {
        "content-type": "application/json",
        "x-internal-shared-secret": settings.WEB_INTERNAL_SHARED_SECRET,
    }

    async with httpx.AsyncClient(timeout=timeout_seconds) as client:
        response = await client.post(url, headers=headers, content=json.dumps(payload))
        if response.status_code >= 400:
            return {
                "dispatched": False,
                "reason": f"bridge_http_{response.status_code}",
                "body": response.text,
            }
        return {"dispatched": True, "status_code": response.status_code, "body": response.json()}
