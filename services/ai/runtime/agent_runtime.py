"""Core runtime for provider routing and request orchestration."""

import time
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

import structlog

from app.config import Settings, get_settings
from knowledge.store import HybridKnowledgeService
from mcp_servers.billing_server import BillingMCPServer
from mcp_servers.fhir_server import FHIRMCPServer
from models.schemas import AgentQueryResponse, StreamChunk
from runtime.anthropic_provider import AnthropicProvider
from runtime.errors import MCPExecutionError, ModelRoutingError, ProviderUnavailableError
from runtime.feature_flags import FeatureFlags
from runtime.openai_provider import OpenAIProvider
from runtime.provider_base import BaseLLMProvider, LLMMessage
from tools.safety import ContentBlockedError, SafetyGuardrails

logger = structlog.get_logger()


class AgentRuntime:
    """Routes requests to model providers based on agent intent."""

    DEFAULT_PROVIDER_BY_AGENT = {
        "triage_agent": "anthropic",
        "compliance_copilot": "anthropic",
        "clinical_copilot": "anthropic",
        "booking_agent": "openai",
        "billing_copilot": "openai",
    }

    MODEL_OVERRIDE_FIELDS = {
        ("booking_agent", "openai"): "AI_MODEL_BOOKING_OPENAI",
        ("billing_copilot", "openai"): "AI_MODEL_BILLING_OPENAI",
        ("triage_agent", "anthropic"): "AI_MODEL_TRIAGE_ANTHROPIC",
        ("clinical_copilot", "anthropic"): "AI_MODEL_CLINICAL_ANTHROPIC",
        ("compliance_copilot", "anthropic"): "AI_MODEL_COMPLIANCE_ANTHROPIC",
        ("booking_agent", "anthropic"): "AI_MODEL_BOOKING_ANTHROPIC",
        ("billing_copilot", "anthropic"): "AI_MODEL_BILLING_ANTHROPIC",
        ("triage_agent", "openai"): "AI_MODEL_TRIAGE_OPENAI",
        ("clinical_copilot", "openai"): "AI_MODEL_CLINICAL_OPENAI",
        ("compliance_copilot", "openai"): "AI_MODEL_COMPLIANCE_OPENAI",
    }

    AGENT_MCP_CAPABILITIES = {
        "triage_agent": ["fhir"],
        "clinical_copilot": ["fhir"],
        "compliance_copilot": ["fhir", "billing"],
        "billing_copilot": ["billing"],
        "booking_agent": [],
        "agno_agent": [],
    }

    def __init__(self, settings: Optional[Settings] = None):
        self.settings = settings or get_settings()
        self.flags = FeatureFlags.from_settings(self.settings)
        self.logger = logger.bind(component="AgentRuntime")
        self.providers: Dict[str, BaseLLMProvider] = {
            "openai": OpenAIProvider(self.settings, self.flags),
            "anthropic": AnthropicProvider(self.settings, self.flags),
        }
        self.knowledge = HybridKnowledgeService(settings=self.settings)
        self.mcp_servers: Dict[str, Any] = {}
        if self.flags.mcp_enabled:
            if self.settings.MCP_FHIR_ENABLED:
                self.mcp_servers["fhir"] = FHIRMCPServer()
            if self.settings.MCP_BILLING_ENABLED:
                self.mcp_servers["billing"] = BillingMCPServer()
        if self.flags.mcp_standalone:
            self.logger.info(
                "mcp_standalone_mode_enabled",
                note="standalone MCP launch should be handled by deployment runtime",
            )

    def route_provider(self, agent_name: str) -> str:
        """Resolve provider for agent."""
        normalized = self._normalize_agent_name(agent_name)
        provider = self.DEFAULT_PROVIDER_BY_AGENT.get(normalized, "openai")

        if provider == "openai" and not self.settings.OPENAI_API_KEY:
            self.logger.info("openai_key_missing_using_mock")
        if provider == "anthropic" and not self.settings.ANTHROPIC_API_KEY:
            self.logger.info("anthropic_key_missing_using_mock")

        return provider

    def route_model(self, agent_name: str, provider: str) -> str:
        """Resolve model for agent/provider pair with env overrides."""
        normalized = self._normalize_agent_name(agent_name)
        override_field = self.MODEL_OVERRIDE_FIELDS.get((normalized, provider))
        if override_field:
            override_value = getattr(self.settings, override_field, None)
            if override_value:
                return override_value

        if provider == "anthropic":
            return self.settings.ANTHROPIC_MODEL
        if provider == "openai":
            return self.settings.OPENAI_MODEL

        raise ModelRoutingError(f"Unsupported provider for model routing: {provider}")

    async def query(
        self,
        *,
        agent_name: str,
        query: str,
        session_id: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None,
        tenant_id: Optional[str] = None,
        user_id: Optional[str] = None,
    ) -> AgentQueryResponse:
        """Execute a query through routed provider and return API schema."""
        started_at = time.time()
        trace_id = str(uuid.uuid4())
        normalized_agent = self._normalize_agent_name(agent_name)
        safe_query = self._sanitize_query(query)

        provider_name = self.route_provider(normalized_agent)
        provider = self.providers.get(provider_name)
        if provider is None:
            raise ProviderUnavailableError(f"Provider '{provider_name}' is unavailable")

        model = self.route_model(normalized_agent, provider_name)
        runtime_context = context or {}
        knowledge_context = self._resolve_knowledge_context(runtime_context)
        mcp_context = await self._resolve_mcp_context(
            agent_name=normalized_agent,
            context=runtime_context,
            tenant_id=tenant_id or "",
        )
        messages = self._build_messages(
            agent_name=normalized_agent,
            query=safe_query,
            context={
                **runtime_context,
                "knowledge": knowledge_context,
                "mcp": mcp_context,
            },
        )

        result = await provider.generate(
            messages=messages,
            model=model,
            temperature=self.settings.OPENAI_TEMPERATURE,
            max_tokens=self.settings.OPENAI_MAX_TOKENS,
        )

        elapsed_ms = (time.time() - started_at) * 1000
        resolved_session_id = session_id or str(uuid.uuid4())

        self.logger.info(
            "agent_runtime_query_complete",
            trace_id=trace_id,
            agent_name=normalized_agent,
            provider=provider_name,
            provider_model=model,
            tenant_id=tenant_id,
            user_id=user_id,
            processing_time_ms=round(elapsed_ms, 2),
        )

        return AgentQueryResponse(
            content=result.content,
            session_id=resolved_session_id,
            tool_calls=[],
            tokens_used=result.usage.total_tokens,
            prompt_tokens=result.usage.prompt_tokens,
            completion_tokens=result.usage.completion_tokens,
            model=result.model,
            safety_checks_passed=True,
            processing_time_ms=elapsed_ms,
            created_at=datetime.utcnow(),
            agent_name=normalized_agent,
            provider=result.provider,
            provider_model=model,
            trace_id=trace_id,
        )

    async def stream(
        self,
        *,
        agent_name: str,
        query: str,
        context: Optional[Dict[str, Any]] = None,
    ):
        """Stream a provider response as StreamChunk objects."""
        safe_query = self._sanitize_query(query)
        normalized_agent = self._normalize_agent_name(agent_name)
        provider_name = self.route_provider(normalized_agent)
        provider = self.providers.get(provider_name)
        if provider is None:
            raise ProviderUnavailableError(f"Provider '{provider_name}' is unavailable")

        model = self.route_model(normalized_agent, provider_name)
        messages = self._build_messages(agent_name=normalized_agent, query=safe_query, context=context)

        async for token in provider.stream(
            messages=messages,
            model=model,
            temperature=self.settings.OPENAI_TEMPERATURE,
            max_tokens=self.settings.OPENAI_MAX_TOKENS,
        ):
            yield StreamChunk(type="content", content=token)

    def _build_messages(
        self,
        *,
        agent_name: str,
        query: str,
        context: Optional[Dict[str, Any]],
    ) -> List[LLMMessage]:
        context_payload = context or {}
        system = (
            "You are Khanect Omni AI runtime. "
            f"Current agent: {self._normalize_agent_name(agent_name)}. "
            "Preserve patient safety, avoid diagnosis claims, and respect tenant isolation."
        )
        return [
            LLMMessage(role="system", content=system),
            LLMMessage(role="user", content=f"Context: {context_payload}\nQuery: {query}"),
        ]

    def _sanitize_query(self, query: str) -> str:
        try:
            return SafetyGuardrails.sanitize_input(query)
        except ContentBlockedError:
            return "Request blocked by safety filters."

    def _normalize_agent_name(self, agent_name: str) -> str:
        normalized = (agent_name or "agno_agent").strip().lower()
        aliases = {
            "triage": "triage_agent",
            "booking": "booking_agent",
            "billing": "billing_copilot",
            "clinical": "clinical_copilot",
            "compliance": "compliance_copilot",
            "agno": "agno_agent",
        }
        return aliases.get(normalized, normalized)

    def _resolve_knowledge_context(self, context: Dict[str, Any]) -> Dict[str, Any]:
        namespace = context.get("knowledge_namespace")
        query = context.get("knowledge_query")
        if not namespace or not query:
            return {}
        return {
            "namespace": namespace,
            "query": query,
            "matches": self.knowledge.search(namespace, query, limit=5),
        }

    async def _resolve_mcp_context(
        self,
        *,
        agent_name: str,
        context: Dict[str, Any],
        tenant_id: str,
    ) -> Dict[str, Any]:
        calls = context.get("mcp_calls")
        if not calls or not isinstance(calls, list):
            return {}

        allowed_servers = set(self.AGENT_MCP_CAPABILITIES.get(agent_name, []))
        responses: List[Dict[str, Any]] = []

        for call in calls:
            server_name = call.get("server")
            tool_name = call.get("tool")
            arguments = call.get("arguments") or {}
            if server_name not in allowed_servers:
                raise MCPExecutionError(f"MCP server '{server_name}' not allowed for {agent_name}")

            server = self.mcp_servers.get(server_name)
            if server is None:
                raise MCPExecutionError(f"MCP server '{server_name}' not configured")

            try:
                result = await server.call(tool_name, arguments, tenant_id=tenant_id)
            except Exception as exc:
                raise MCPExecutionError(
                    f"MCP call failed for server '{server_name}' and tool '{tool_name}': {exc}"
                ) from exc
            responses.append(
                {
                    "server": server_name,
                    "tool": tool_name,
                    "result": result,
                }
            )

        return {"calls": responses}
