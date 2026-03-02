"""OpenAI provider adapter."""

from typing import AsyncGenerator, List

import structlog
from openai import AsyncOpenAI

from app.config import Settings
from runtime.errors import ProviderExecutionError
from runtime.feature_flags import FeatureFlags
from runtime.provider_base import BaseLLMProvider, LLMMessage, LLMResult, LLMUsage

logger = structlog.get_logger()


class OpenAIProvider(BaseLLMProvider):
    """Adapter for OpenAI chat models with mock fallback."""

    provider_name = "openai"

    def __init__(self, settings: Settings, flags: FeatureFlags):
        self.settings = settings
        self.flags = flags
        self._client = (
            AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
            if settings.OPENAI_API_KEY and flags.use_live_providers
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
            response = await self._client.chat.completions.create(
                model=model,
                messages=[{"role": m.role, "content": m.content} for m in messages],
                temperature=temperature,
                max_tokens=max_tokens,
            )
            content = response.choices[0].message.content or ""
            usage = LLMUsage(
                prompt_tokens=(response.usage.prompt_tokens if response.usage else 0),
                completion_tokens=(
                    response.usage.completion_tokens if response.usage else 0
                ),
            )
            return LLMResult(
                content=content,
                provider=self.provider_name,
                model=model,
                usage=usage,
                raw={"id": response.id},
            )
        except Exception as exc:
            logger.error("openai_provider_error", error=str(exc), model=model)
            raise ProviderExecutionError(f"OpenAI generation failed: {exc}") from exc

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
        content = f"[mock-openai] Processed request: {user_input[:220]}"
        usage = LLMUsage(prompt_tokens=max(1, len(user_input) // 4), completion_tokens=20)
        return LLMResult(
            content=content,
            provider=self.provider_name,
            model=model,
            usage=usage,
            raw={"mode": "mock"},
        )
