"""Feature flag helpers for runtime behavior."""

from dataclasses import dataclass

from app.config import Settings


@dataclass(frozen=True)
class FeatureFlags:
    """Runtime feature flags derived from app settings."""

    agno_enabled: bool
    provider_mode: str
    mcp_enabled: bool
    mcp_standalone: bool
    knowledge_hybrid_enabled: bool
    knowledge_db_sync_enabled: bool

    @classmethod
    def from_settings(cls, settings: Settings) -> "FeatureFlags":
        return cls(
            agno_enabled=settings.AGNO_ENABLED,
            provider_mode=settings.AI_PROVIDER_MODE.lower(),
            mcp_enabled=settings.MCP_ENABLED,
            mcp_standalone=settings.MCP_STANDALONE_MODE,
            knowledge_hybrid_enabled=settings.KNOWLEDGE_HYBRID_ENABLED,
            knowledge_db_sync_enabled=settings.KNOWLEDGE_DB_SYNC_ENABLED,
        )

    @property
    def use_live_providers(self) -> bool:
        """Whether network calls to live providers are allowed."""
        return self.provider_mode in {"live", "hybrid"}

    @property
    def force_mock_providers(self) -> bool:
        """Whether mock providers must be used."""
        return self.provider_mode == "mock"
