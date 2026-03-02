"""Hybrid knowledge service with local deterministic reads and optional DB sync."""

import json
from pathlib import Path
from typing import Any, Dict, List

from app.config import Settings, get_settings
from knowledge.contracts import KnowledgeSyncAdapter


class NoopKnowledgeSyncAdapter(KnowledgeSyncAdapter):
    """No-op sync adapter used when DB sync is disabled."""

    async def sync(self, namespace: str) -> int:
        return 0


class LocalKnowledgeStore:
    """Local deterministic seed-backed knowledge store."""

    def __init__(self, seed_dir: Path):
        self.seed_dir = seed_dir
        self._cache: Dict[str, List[Dict[str, Any]]] = {}

    def search(self, namespace: str, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        dataset = self._load_namespace(namespace)
        q = query.lower().strip()
        if not q:
            return dataset[:limit]

        scored = []
        for item in dataset:
            text = json.dumps(item, ensure_ascii=True).lower()
            score = text.count(q)
            if score > 0:
                scored.append((score, item))

        scored.sort(key=lambda pair: pair[0], reverse=True)
        return [item for _, item in scored[:limit]]

    def _load_namespace(self, namespace: str) -> List[Dict[str, Any]]:
        if namespace in self._cache:
            return self._cache[namespace]

        file_path = self.seed_dir / f"{namespace}_seed.json"
        if not file_path.exists():
            self._cache[namespace] = []
            return self._cache[namespace]

        with file_path.open("r", encoding="utf-8") as handle:
            data = json.load(handle)
            records = data if isinstance(data, list) else []
            self._cache[namespace] = records
            return records


class HybridKnowledgeService:
    """Hybrid local + optional DB-sync knowledge service."""

    def __init__(
        self,
        settings: Settings | None = None,
        sync_adapter: KnowledgeSyncAdapter | None = None,
    ):
        self.settings = settings or get_settings()
        seed_dir = Path(__file__).parent / "seeds"
        self.local_store = LocalKnowledgeStore(seed_dir=seed_dir)
        self.sync_adapter = sync_adapter or NoopKnowledgeSyncAdapter()

    def search(self, namespace: str, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Read from local deterministic store by default."""
        return self.local_store.search(namespace=namespace, query=query, limit=limit)

    async def sync(self, namespace: str) -> int:
        """Optionally run DB sync when enabled."""
        if not self.settings.KNOWLEDGE_DB_SYNC_ENABLED:
            return 0
        return await self.sync_adapter.sync(namespace)
