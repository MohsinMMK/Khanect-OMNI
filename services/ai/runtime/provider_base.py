"""Typed contracts for model provider adapters."""

from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any, AsyncGenerator, Dict, List, Optional


@dataclass
class LLMMessage:
    """Provider-agnostic message."""

    role: str
    content: str


@dataclass
class LLMUsage:
    """Token usage metadata."""

    prompt_tokens: int = 0
    completion_tokens: int = 0

    @property
    def total_tokens(self) -> int:
        return self.prompt_tokens + self.completion_tokens


@dataclass
class LLMResult:
    """Provider execution result."""

    content: str
    provider: str
    model: str
    usage: LLMUsage
    raw: Optional[Dict[str, Any]] = None


class BaseLLMProvider(ABC):
    """Abstract base class for provider adapters."""

    provider_name: str

    @abstractmethod
    async def generate(
        self,
        *,
        messages: List[LLMMessage],
        model: str,
        temperature: float,
        max_tokens: int,
    ) -> LLMResult:
        """Generate a single completion."""

    @abstractmethod
    async def stream(
        self,
        *,
        messages: List[LLMMessage],
        model: str,
        temperature: float,
        max_tokens: int,
    ) -> AsyncGenerator[str, None]:
        """Stream completion chunks."""
