"""
Base Agent Module for Khanect AI Copilots
Phase 21 Implementation: AI Agents Foundation

Provides the base class for all AI agents with:
- Role-aware behavior
- Safety guardrails
- Human confirmation gates
- PII redaction
- Audit logging integration
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Dict, List, Optional, Callable, TypeVar, Generic
import json
import re
import hashlib
import time
from datetime import datetime

from app.config import get_settings
from runtime.agent_runtime import AgentRuntime


class AgentRole(Enum):
    """Agent roles define permission levels."""
    READ_ONLY = "read_only"
    ASSISTANT = "assistant"  # Can suggest actions, requires confirmation
    OPERATOR = "operator"    # Can perform low-risk actions


class SafetyLevel(Enum):
    """Safety constraint levels."""
    STRICT = "strict"      # All actions require confirmation
    MODERATE = "moderate"  # Medium+ risk requires confirmation
    PERMISSIVE = "permissive"  # Only high risk requires confirmation


class RiskLevel(Enum):
    """Risk levels for agent actions."""
    NONE = 0
    LOW = 1
    MEDIUM = 2
    HIGH = 3
    CRITICAL = 4


@dataclass
class AgentContext:
    """Context for agent execution."""
    tenant_id: str
    user_id: str
    user_role: str  # admin, provider, staff, patient
    session_id: str
    request_id: str
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    confirmed_actions: List[str] = field(default_factory=list)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "tenant_id": self.tenant_id,
            "user_id": self.user_id,
            "user_role": self.user_role,
            "session_id": self.session_id,
            "request_id": self.request_id,
        }


@dataclass
class AgentResponse:
    """Standard agent response format."""
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None
    action_taken: Optional[str] = None
    confirmation_required: bool = False
    confirmation_token: Optional[str] = None
    risk_level: RiskLevel = RiskLevel.NONE
    redacted: bool = False
    processing_time_ms: float = 0.0
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "success": self.success,
            "message": self.message,
            "data": self.data,
            "action_taken": self.action_taken,
            "confirmation_required": self.confirmation_required,
            "risk_level": self.risk_level.value,
            "redacted": self.redacted,
            "processing_time_ms": self.processing_time_ms,
        }


@dataclass
class ToolCall:
    """Represents a tool invocation."""
    tool_name: str
    parameters: Dict[str, Any]
    risk_level: RiskLevel
    requires_confirmation: bool = False
    confirmation_reason: Optional[str] = None


class SafetyException(Exception):
    """Raised when safety constraints are violated."""
    pass


class ConfirmationRequiredException(Exception):
    """Raised when human confirmation is required."""
    def __init__(self, message: str, token: str, action: str):
        super().__init__(message)
        self.token = token
        self.action = action


class BaseAgent(ABC):
    """
    Base class for all Khanect AI agents.
    
    Features:
    - Role-based access control
    - PII redaction in outputs
    - Safety guardrails
    - Human confirmation gates
    - Audit logging hooks
    """
    
    # Agent configuration (override in subclasses)
    AGENT_NAME: str = "base_agent"
    AGENT_ROLE: AgentRole = AgentRole.READ_ONLY
    SAFETY_LEVEL: SafetyLevel = SafetyLevel.STRICT
    REQUIRED_CONFIRMATION: List[str] = []  # Action names that always require confirmation
    FORBIDDEN_ACTIONS: List[str] = []  # Actions this agent can never perform
    
    # PHI/PII patterns for redaction
    PII_PATTERNS = [
        (r'\b\d{12}\b', '[ABHA]'),  # ABHA numbers
        (r'\b[A-Z]{2}[0-9]{2}[0-9A-Z]{7}\b', '[MRN]'),  # Medical record numbers
        (r'\b\d{3}-\d{2}-\d{4}\b', '[SSN]'),  # SSN-like patterns
        (r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', '[EMAIL]'),
        (r'\b\d{10}\b', '[PHONE]'),  # 10-digit phone numbers
        (r'\b\+91[\s-]?\d{10}\b', '[PHONE]'),  # Indian mobile
    ]
    
    def __init__(self, context: AgentContext):
        self.context = context
        self._audit_callback: Optional[Callable] = None
        self._confirmation_callback: Optional[Callable] = None
        
    def set_audit_callback(self, callback: Callable) -> None:
        """Set callback for audit logging."""
        self._audit_callback = callback
        
    def set_confirmation_callback(self, callback: Callable) -> None:
        """Set callback for confirmation requests."""
        self._confirmation_callback = callback
    
    @abstractmethod
    async def process(self, query: str, **kwargs) -> AgentResponse:
        """
        Process a user query.
        
        Args:
            query: The user's natural language query
            **kwargs: Additional context parameters
            
        Returns:
            AgentResponse with results or confirmation request
        """
        pass
    
    def check_permission(self, action: str, resource_type: str) -> bool:
        """
        Check if the agent has permission for the action.
        
        Args:
            action: The action to check (view, create, update, delete)
            resource_type: The type of resource
            
        Returns:
            True if allowed, False otherwise
        """
        # Check forbidden actions
        if action in self.FORBIDDEN_ACTIONS:
            return False
            
        # Role-based checks
        if self.AGENT_ROLE == AgentRole.READ_ONLY:
            return action in ["view", "search", "query", "summarize", "explain"]
        
        if self.AGENT_ROLE == AgentRole.ASSISTANT:
            # Can suggest but not execute sensitive actions
            return True
            
        if self.AGENT_ROLE == AgentRole.OPERATOR:
            # Can execute low-risk actions
            return action not in ["delete", "purge", "revoke"]
            
        return False
    
    def assess_risk(self, tool_name: str, parameters: Dict[str, Any]) -> RiskLevel:
        """
        Assess the risk level of a tool invocation.
        
        Args:
            tool_name: Name of the tool
            parameters: Tool parameters
            
        Returns:
            RiskLevel assessment
        """
        # High-risk operations
        high_risk_tools = [
            "delete_patient", "delete_record", "revoke_consent",
            "modify_billing", "process_refund", "update_insurance"
        ]
        
        medium_risk_tools = [
            "create_appointment", "cancel_appointment", "update_patient",
            "create_invoice", "submit_claim"
        ]
        
        if tool_name in high_risk_tools:
            return RiskLevel.HIGH
        if tool_name in medium_risk_tools:
            return RiskLevel.MEDIUM
            
        # Check for PHI involvement
        phi_keywords = ["patient_id", "mrn", "abha", "diagnosis", "symptoms"]
        for key in parameters.keys():
            if any(phi in key.lower() for phi in phi_keywords):
                return RiskLevel.MEDIUM
                
        return RiskLevel.LOW
    
    def requires_confirmation(self, tool_name: str, risk_level: RiskLevel) -> bool:
        """
        Determine if an action requires human confirmation.
        
        Args:
            tool_name: Name of the tool/action
            risk_level: Assessed risk level
            
        Returns:
            True if confirmation required
        """
        # Always require confirmation for certain actions
        if tool_name in self.REQUIRED_CONFIRMATION:
            return True
            
        # Safety level based
        if self.SAFETY_LEVEL == SafetyLevel.STRICT:
            return risk_level.value >= RiskLevel.LOW.value
        elif self.SAFETY_LEVEL == SafetyLevel.MODERATE:
            return risk_level.value >= RiskLevel.MEDIUM.value
        else:  # PERMISSIVE
            return risk_level.value >= RiskLevel.HIGH.value
    
    def generate_confirmation_token(self, action: str, parameters: Dict[str, Any]) -> str:
        """Generate a unique confirmation token for an action."""
        data = f"{self.context.session_id}:{action}:{json.dumps(parameters, sort_keys=True)}:{time.time()}"
        return hashlib.sha256(data.encode()).hexdigest()[:16]
    
    async def execute_with_safety(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """
        Execute a tool with safety checks and confirmation gates.
        
        Args:
            tool_name: Name of the tool to execute
            parameters: Tool parameters
            
        Returns:
            Tool execution result
            
        Raises:
            SafetyException: If action is not permitted
            ConfirmationRequiredException: If human confirmation needed
        """
        # Check permissions
        action = tool_name.split("_")[0] if "_" in tool_name else tool_name
        if not self.check_permission(action, "*"):
            raise SafetyException(f"Action '{action}' not permitted for {self.AGENT_NAME}")
        
        # Assess risk
        risk = self.assess_risk(tool_name, parameters)
        
        # Check confirmation requirement
        if self.requires_confirmation(tool_name, risk):
            token = self.generate_confirmation_token(tool_name, parameters)
            raise ConfirmationRequiredException(
                f"Confirmation required for {tool_name} (risk: {risk.name})",
                token,
                tool_name
            )
        
        # Log audit event
        await self._log_audit("tool_execute", {
            "tool": tool_name,
            "parameters": self._redact_parameters(parameters),
            "risk_level": risk.name,
        })
        
        # Execute the tool
        return await self._execute_tool(tool_name, parameters)
    
    @abstractmethod
    async def _execute_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute the actual tool (implemented by subclasses)."""
        pass
    
    def redact_pii(self, text: str) -> str:
        """
        Redact PII/PHI from text output.
        
        Args:
            text: Input text that may contain PII
            
        Returns:
            Text with PII redacted
        """
        redacted = text
        for pattern, replacement in self.PII_PATTERNS:
            redacted = re.sub(pattern, replacement, redacted)
        return redacted
    
    def _redact_parameters(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """Redact sensitive values from parameters for logging."""
        sensitive_keys = ["password", "token", "secret", "key", "ssn", "abha"]
        redacted = {}
        for key, value in parameters.items():
            if any(sk in key.lower() for sk in sensitive_keys):
                redacted[key] = "[REDACTED]"
            elif isinstance(value, str):
                redacted[key] = self.redact_pii(value)
            else:
                redacted[key] = value
        return redacted
    
    async def _log_audit(self, action: str, details: Dict[str, Any]) -> None:
        """Log an audit event."""
        if self._audit_callback:
            await self._audit_callback({
                "timestamp": datetime.utcnow().isoformat(),
                "agent": self.AGENT_NAME,
                "action": action,
                "tenant_id": self.context.tenant_id,
                "user_id": self.context.user_id,
                "user_role": self.context.user_role,
                "session_id": self.context.session_id,
                "request_id": self.context.request_id,
                "details": details,
            })
    
    def format_currency(self, amount: float, currency: str = "INR") -> str:
        """Format amount as currency."""
        if currency == "INR":
            return f"₹{amount:,.2f}"
        return f"{currency} {amount:,.2f}"
    
    def format_date(self, date_str: str, input_format: str = "%Y-%m-%d") -> str:
        """Format date for display."""
        try:
            dt = datetime.strptime(date_str, input_format)
            return dt.strftime("%d %B %Y")
        except ValueError:
            return date_str
    
    def create_success_response(
        self,
        message: str,
        data: Optional[Dict[str, Any]] = None,
        action_taken: Optional[str] = None
    ) -> AgentResponse:
        """Create a successful response."""
        return AgentResponse(
            success=True,
            message=message,
            data=data,
            action_taken=action_taken,
            confirmation_required=False,
        )
    
    def create_confirmation_response(
        self,
        message: str,
        token: str,
        action: str,
        risk_level: RiskLevel = RiskLevel.MEDIUM
    ) -> AgentResponse:
        """Create a response requesting confirmation."""
        return AgentResponse(
            success=False,
            message=message,
            action_taken=action,
            confirmation_required=True,
            confirmation_token=token,
            risk_level=risk_level,
        )
    
    def create_error_response(self, message: str, data: Optional[Dict[str, Any]] = None) -> AgentResponse:
        """Create an error response."""
        return AgentResponse(
            success=False,
            message=message,
            data=data,
        )


class ReadOnlyAgent(BaseAgent):
    """
    Base class for read-only agents (e.g., ClinicalAgent, ComplianceAgent).
    
    These agents can only query and summarize - no mutations allowed.
    """
    AGENT_ROLE = AgentRole.READ_ONLY
    FORBIDDEN_ACTIONS = ["create", "update", "delete", "modify", "cancel"]
    
    async def _execute_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute read-only tools only."""
        if any(action in tool_name for action in self.FORBIDDEN_ACTIONS):
            raise SafetyException(f"Tool '{tool_name}' is not permitted for read-only agents")
        return await self._execute_read_tool(tool_name, parameters)
    
    @abstractmethod
    async def _execute_read_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute a read-only tool."""
        pass


class AssistantAgent(BaseAgent):
    """
    Base class for assistant agents (e.g., BillingAgent).
    
    These agents can suggest actions and execute low-risk operations.
    Sensitive actions require confirmation.
    """
    AGENT_ROLE = AgentRole.ASSISTANT
    SAFETY_LEVEL = SafetyLevel.MODERATE
    
    async def _execute_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute tools with confirmation for sensitive operations."""
        return await self._execute_assistant_tool(tool_name, parameters)
    
    @abstractmethod
    async def _execute_assistant_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute an assistant tool."""
        pass


class EchoAgent(BaseAgent):
    """
    Simple echo agent for testing and debugging.
    
    Returns the query as the response without calling external AI.
    """
    
    AGENT_NAME = "echo_agent"
    AGENT_ROLE = AgentRole.READ_ONLY
    
    def __init__(self, tenant_context: Any = None, session_id: str = None):
        """Initialize echo agent."""
        context = AgentContext(
            tenant_id=getattr(tenant_context, 'id', 'test-tenant'),
            user_id=getattr(tenant_context, 'user_id', 'test-user'),
            user_role=getattr(tenant_context, 'role', 'patient'),
            session_id=session_id or 'test-session',
            request_id='test-request',
        )
        super().__init__(context)
    
    async def process(self, query: str, **kwargs) -> AgentResponse:
        """Process query by echoing it back."""
        import time
        start = time.time()
        
        return AgentResponse(
            success=True,
            message=f"Echo: {query}",
            data={"query": query},
            processing_time_ms=(time.time() - start) * 1000,
        )
    
    async def process_request(self, request: Any) -> Any:
        """Process an agent query request."""
        from models.schemas import AgentQueryResponse
        import time
        import uuid
        
        start = time.time()
        trace_id = str(uuid.uuid4())
        
        return AgentQueryResponse(
            content=f"Echo: {request.query}",
            session_id=request.session_id or self.context.session_id,
            model="echo",
            agent_name=self.AGENT_NAME,
            provider="echo",
            provider_model="echo",
            trace_id=trace_id,
            processing_time_ms=(time.time() - start) * 1000,
        )
    
    async def stream(self, query: str, context: Dict = None):
        """Stream response (yields single chunk)."""
        from models.schemas import StreamChunk
        
        yield StreamChunk(
            type="content",
            content=f"Echo: {query}",
        )
    
    async def _execute_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute tool (echo mode - just returns parameters)."""
        return {"tool": tool_name, "parameters": parameters}


class AgnoAgent(BaseAgent):
    """
    AI-powered agent using external LLM (placeholder for Agno framework integration).
    
    This is a stub implementation. In production, this would integrate
    with the Agno AI framework or similar for LLM-powered responses.
    """
    
    AGENT_NAME = "agno_agent"
    AGENT_ROLE = AgentRole.ASSISTANT
    
    def __init__(self, tenant_context: Any = None, session_id: str = None):
        """Initialize Agno agent."""
        context = AgentContext(
            tenant_id=getattr(tenant_context, 'id', 'test-tenant'),
            user_id=getattr(tenant_context, 'user_id', 'test-user'),
            user_role=getattr(tenant_context, 'role', 'patient'),
            session_id=session_id or 'test-session',
            request_id='test-request',
        )
        super().__init__(context)
        self.runtime = AgentRuntime(settings=get_settings())
    
    async def process(self, query: str, **kwargs) -> AgentResponse:
        """Process query using runtime-backed provider orchestration."""
        response = await self.runtime.query(
            agent_name=kwargs.get("agent_name", self.AGENT_NAME),
            query=query,
            session_id=kwargs.get("session_id") or self.context.session_id,
            context=kwargs.get("context", {}),
            tenant_id=self.context.tenant_id,
            user_id=self.context.user_id,
        )
        return AgentResponse(
            success=True,
            message=response.content,
            data={
                "model": response.model,
                "provider": response.provider,
                "trace_id": response.trace_id,
                "agent_name": response.agent_name,
            },
            processing_time_ms=response.processing_time_ms,
        )
    
    async def process_request(self, request: Any) -> Any:
        """Process an agent query request via runtime."""
        context = request.context or {}
        target_agent = context.get("agent_name", self.AGENT_NAME)
        return await self.runtime.query(
            agent_name=target_agent,
            query=request.query,
            session_id=request.session_id or self.context.session_id,
            context=context,
            tenant_id=self.context.tenant_id,
            user_id=self.context.user_id,
        )
    
    async def stream(self, query: str, context: Dict = None):
        """Stream runtime chunks for the requested agent."""
        target_agent = (context or {}).get("agent_name", self.AGENT_NAME)
        async for chunk in self.runtime.stream(
            agent_name=target_agent,
            query=query,
            context=context,
        ):
            yield chunk
    
    async def _execute_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute tool via AI reasoning (stub)."""
        return {"tool": tool_name, "parameters": parameters, "result": "Stub execution"}
