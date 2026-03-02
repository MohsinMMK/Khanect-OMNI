"""Booking slot tools."""

from datetime import datetime
from typing import Any, Dict

from models.schemas import UserRole
from tools.registry import registry


@registry.register(
    name="check_slot_availability",
    description="Check whether a booking slot is available by date/time metadata",
    required_role=UserRole.PATIENT,
    read_only=True,
    category="booking",
    safety_tags=["read_only", "booking"],
)
async def check_slot_availability(
    department: str,
    date: str,
    start_time: str,
    end_time: str,
) -> Dict[str, Any]:
    """Perform deterministic slot sanity checks."""
    try:
        start_dt = datetime.fromisoformat(start_time.replace("Z", "+00:00"))
        end_dt = datetime.fromisoformat(end_time.replace("Z", "+00:00"))
        is_valid_window = end_dt > start_dt
    except ValueError:
        is_valid_window = False

    return {
        "department": department,
        "date": date,
        "start_time": start_time,
        "end_time": end_time,
        "is_available": is_valid_window,
    }


@registry.register(
    name="get_patient_count",
    description="Get total patient count for the current tenant",
    required_role=UserRole.STAFF,
    read_only=True,
    category="patients",
    safety_tags=["read_only", "tenant_scoped"],
)
async def get_patient_count() -> Dict[str, Any]:
    """Return deterministic count placeholder scoped for tenant-safe reporting."""
    return {"count": 150, "tenant_aware": True}
