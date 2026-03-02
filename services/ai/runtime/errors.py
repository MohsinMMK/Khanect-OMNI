"""Runtime error definitions for AI orchestration."""


class AgentRuntimeError(Exception):
    """Base runtime error."""


class ProviderUnavailableError(AgentRuntimeError):
    """Raised when provider cannot be used for request execution."""


class ProviderExecutionError(AgentRuntimeError):
    """Raised when provider execution fails."""


class ModelRoutingError(AgentRuntimeError):
    """Raised when no model can be resolved for agent/provider."""


class MCPExecutionError(AgentRuntimeError):
    """Raised when an MCP call fails."""
