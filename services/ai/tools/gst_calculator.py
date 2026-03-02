"""GST calculator tools for billing flows."""

from typing import Dict

from models.schemas import UserRole
from tools.registry import registry


@registry.register(
    name="calculate_gst",
    description="Calculate GST split (CGST/SGST or IGST) for a taxable amount",
    required_role=UserRole.STAFF,
    read_only=True,
    category="billing",
    safety_tags=["read_only", "billing"],
)
async def calculate_gst(
    amount: float,
    gst_rate: float = 18.0,
    interstate: bool = False,
) -> Dict[str, float]:
    """Compute GST components from taxable amount."""
    taxable_amount = max(amount, 0.0)
    gst_total = taxable_amount * (gst_rate / 100.0)

    if interstate:
        return {
            "taxable_amount": round(taxable_amount, 2),
            "igst": round(gst_total, 2),
            "cgst": 0.0,
            "sgst": 0.0,
            "total_amount": round(taxable_amount + gst_total, 2),
        }

    cgst = gst_total / 2.0
    sgst = gst_total / 2.0
    return {
        "taxable_amount": round(taxable_amount, 2),
        "igst": 0.0,
        "cgst": round(cgst, 2),
        "sgst": round(sgst, 2),
        "total_amount": round(taxable_amount + gst_total, 2),
    }
