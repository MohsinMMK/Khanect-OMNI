"""Configuration management for Khanect AI Service."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )
    
    # App Settings
    APP_NAME: str = "Khanect AI Service"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "production"
    
    # Server Settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # Auth Settings
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_AUDIENCE: str = "authenticated"
    JWT_ISSUER: str = "https://supabase.khanect.in/auth/v1"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # CORS Settings
    ALLOWED_ORIGINS: List[str] = ["https://app.khanect.in"]
    
    # OpenAI Settings
    OPENAI_API_KEY: str | None = None
    OPENAI_MODEL: str = "gpt-4o"
    OPENAI_TEMPERATURE: float = 0.7
    OPENAI_MAX_TOKENS: int = 4000

    # Claude Settings (optional)
    ANTHROPIC_API_KEY: str | None = None
    ANTHROPIC_MODEL: str = "claude-3-5-sonnet-20241022"

    # AI Runtime and Agno
    AGNO_ENABLED: bool = True
    AGNO_VERSION: str = "2.5.5"
    AI_PROVIDER_MODE: str = "mock"  # mock | live | hybrid

    # Provider model overrides (agent + provider specific)
    AI_MODEL_BOOKING_OPENAI: str | None = None
    AI_MODEL_BILLING_OPENAI: str | None = None
    AI_MODEL_TRIAGE_ANTHROPIC: str | None = None
    AI_MODEL_CLINICAL_ANTHROPIC: str | None = None
    AI_MODEL_COMPLIANCE_ANTHROPIC: str | None = None
    AI_MODEL_BOOKING_ANTHROPIC: str | None = None
    AI_MODEL_BILLING_ANTHROPIC: str | None = None
    AI_MODEL_TRIAGE_OPENAI: str | None = None
    AI_MODEL_CLINICAL_OPENAI: str | None = None
    AI_MODEL_COMPLIANCE_OPENAI: str | None = None

    # Backend and integrations
    BACKEND_URL: str = "http://backend:8080"
    RETELL_API_KEY: str | None = None
    RETELL_WEBHOOK_SECRET: str | None = None
    RETELL_DEFAULT_LANGUAGES: str = "en,hi,te"
    WEB_INTERNAL_BASE_URL: str | None = None
    WEB_INTERNAL_SHARED_SECRET: str | None = None

    # MCP runtime toggles
    MCP_ENABLED: bool = True
    MCP_STANDALONE_MODE: bool = False
    MCP_FHIR_ENABLED: bool = True
    MCP_BILLING_ENABLED: bool = True
    MCP_REQUEST_TIMEOUT_SECONDS: int = 20

    # Knowledge base mode toggles
    KNOWLEDGE_HYBRID_ENABLED: bool = True
    KNOWLEDGE_DB_SYNC_ENABLED: bool = False

    # Safety Settings
    MAX_TOKENS_PER_REQUEST: int = 4000
    PII_REDACTION_ENABLED: bool = True
    MAX_TOOL_EXECUTION_TIME: int = 30  # seconds
    MAX_TOOLS_PER_REQUEST: int = 10
    
    # Rate Limiting
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW: int = 60  # seconds
    
    # Logging
    LOG_LEVEL: str = "INFO"
    STRUCTURED_LOGGING: bool = True
    
    @property
    def cors_origins(self) -> List[str]:
        """Get CORS origins as list."""
        if isinstance(self.ALLOWED_ORIGINS, str):
            return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]
        return self.ALLOWED_ORIGINS


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
