"""Drug interaction reference tools."""

from typing import Any, Dict, List

from knowledge.store import HybridKnowledgeService
from models.schemas import UserRole
from tools.registry import registry

knowledge_service = HybridKnowledgeService()


def _normalize_drug(value: str) -> str:
    return value.strip().lower()


@registry.register(
    name="check_drug_interactions",
    description="Check known drug interactions between two medicines",
    required_role=UserRole.PROVIDER,
    read_only=True,
    category="medication_safety",
    safety_tags=["read_only", "medication"],
)
async def check_drug_interactions(drug_a: str, drug_b: str) -> Dict[str, Any]:
    """Return interaction matches for the provided pair."""
    first = _normalize_drug(drug_a)
    second = _normalize_drug(drug_b)
    candidates: List[Dict[str, Any]] = knowledge_service.search(
        "drug_interactions", f"{first} {second}", limit=20
    )

    matches = [
        item
        for item in candidates
        if {first, second} == {_normalize_drug(item.get("drug_a", "")), _normalize_drug(item.get("drug_b", ""))}
    ]

    return {
        "drug_a": drug_a,
        "drug_b": drug_b,
        "has_interaction": len(matches) > 0,
        "matches": matches,
    }
