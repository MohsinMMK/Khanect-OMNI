"""Anthropic provider adapter."""

from typing import AsyncGenerator, List

import structlog
from anthropic import AsyncAnthropic

from app.config import Settings
from runtime.errors import ProviderExecutionError
from runtime.feature_flags import FeatureFlags
from runtime.provider_base import BaseLLMProvider, LLMMessage, LLMResult, LLMUsage

logger = structlog.get_logger()


class AnthropicProvider(BaseLLMProvider):
    """Adapter for Anthropic models with mock fallback."""

    provider_name = "anthropic"

    def __init__(self, settings: Settings, flags: FeatureFlags):
        self.settings = settings
        self.flags = flags
        self._client = (
            AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
            if settings.ANTHROPIC_API_KEY and flags.use_live_providers
            else None
        )

    async def generate(
        self,
        *,
        messages: List[LLMMessage],
        model: str,
        temperature: float,
        max_tokens: int,
    ) -> LLMResult:
        if self._client is None or self.flags.force_mock_providers:
            return self._mock_response(messages=messages, model=model)

        try:
            system_parts = [m.content for m in messages if m.role == "system"]
            user_content = "\n".join(m.content for m in messages if m.role != "system")
            response = await self._client.messages.create(
                model=model,
                max_tokens=max_tokens,
                temperature=temperature,
                system="\n\n".join(system_parts) if system_parts else None,
                messages=[{"role": "user", "content": user_content}],
            )
            text_parts = [part.text for part in response.content if hasattr(part, "text")]
            content = "".join(text_parts)
            usage = LLMUsage(
                prompt_tokens=(response.usage.input_tokens if response.usage else 0),
                completion_tokens=(response.usage.output_tokens if response.usage else 0),
            )
            return LLMResult(
                content=content,
                provider=self.provider_name,
                model=model,
                usage=usage,
                raw={"id": response.id},
            )
        except Exception as exc:
            logger.error("anthropic_provider_error", error=str(exc), model=model)
            raise ProviderExecutionError(f"Anthropic generation failed: {exc}") from exc

    async def stream(
        self,
        *,
        messages: List[LLMMessage],
        model: str,
        temperature: float,
        max_tokens: int,
    ) -> AsyncGenerator[str, None]:
        result = await self.generate(
            messages=messages,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        for token in result.content.split():
            yield f"{token} "

    def _mock_response(self, *, messages: List[LLMMessage], model: str) -> LLMResult:
        user_input = next((m.content for m in reversed(messages) if m.role == "user"), "")
        content = f"[mock-anthropic] Processed request: {user_input[:220]}"
        usage = LLMUsage(prompt_tokens=max(1, len(user_input) // 4), completion_tokens=24)
        return LLMResult(
            content=content,
            provider=self.provider_name,
            model=model,
            usage=usage,
            raw={"mode": "mock"},
        )
