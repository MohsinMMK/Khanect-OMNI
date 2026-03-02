"""Knowledge base contracts."""

from abc import ABC, abstractmethod
from typing import Any, Dict, List, Protocol


class KnowledgeLookup(Protocol):
    """Lookup contract for knowledge providers."""

    def search(self, namespace: str, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Search knowledge entries in namespace."""


class KnowledgeSyncAdapter(ABC):
    """Optional sync contract for database-backed refresh paths."""

    @abstractmethod
    async def sync(self, namespace: str) -> int:
        """Run sync for namespace and return number of records synced."""
