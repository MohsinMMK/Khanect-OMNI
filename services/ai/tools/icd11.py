"""ICD-11 lookup tools."""

from typing import Any, Dict, List

from knowledge.store import HybridKnowledgeService
from models.schemas import UserRole
from tools.registry import registry

knowledge_service = HybridKnowledgeService()


@registry.register(
    name="lookup_icd11_code",
    description="Lookup likely ICD-11 codes from symptom or condition text",
    required_role=UserRole.PROVIDER,
    read_only=True,
    category="clinical_coding",
    safety_tags=["read_only", "clinical_reference"],
)
async def lookup_icd11_code(query: str, limit: int = 5) -> Dict[str, Any]:
    """Find ICD-11 candidates by text query."""
    matches: List[Dict[str, Any]] = knowledge_service.search("icd11", query, limit=limit)
    return {"query": query, "matches": matches, "total": len(matches)}
