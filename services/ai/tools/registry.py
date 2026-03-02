"""Tool registry for AI agent tools with safety controls."""

import asyncio
import inspect
import time
from functools import wraps
from typing import Any, Callable, Dict, List, Optional, Protocol

import structlog

from models.schemas import ToolCall, UserRole

logger = structlog.get_logger()


class ToolMetadata:
    """Metadata for a registered tool."""
    
    def __init__(
        self,
        name: str,
        description: str,
        required_role: Optional[UserRole] = None,
        read_only: bool = True,
        timeout_seconds: int = 30,
        category: str = "general",
        risk_level: str = "low",
        safety_tags: Optional[List[str]] = None,
    ):
        self.name = name
        self.description = description
        self.required_role = required_role
        self.read_only = read_only
        self.timeout_seconds = timeout_seconds
        self.category = category
        self.risk_level = risk_level
        self.safety_tags = safety_tags or []
        self.signature = inspect.signature(self._get_dummy_func())
        self.created_at = time.time()
    
    def _get_dummy_func(self) -> Callable:
        """Return a dummy function for signature inspection."""
        def dummy(*args, **kwargs) -> Any:
            pass
        return dummy
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert metadata to dictionary."""
        return {
            "name": self.name,
            "description": self.description,
            "required_role": self.required_role.value if self.required_role else None,
            "read_only": self.read_only,
            "timeout_seconds": self.timeout_seconds,
            "category": self.category,
            "risk_level": self.risk_level,
            "safety_tags": self.safety_tags,
        }


class ToolRegistry:
    """
    Registry for AI agent tools with safety controls.
    
    Provides:
    - Tool registration with metadata
    - Role-based access control
    - Execution timeouts
    - Audit logging
    """
    
    def __init__(self):
        self._tools: Dict[str, Callable] = {}
        self._metadata: Dict[str, ToolMetadata] = {}
        self._execution_count: Dict[str, int] = {}
        self._logger = logger.bind(component="ToolRegistry")
    
    def register(
        self,
        name: str,
        description: str,
        required_role: Optional[UserRole] = None,
        read_only: bool = True,
        timeout_seconds: int = 30,
        category: str = "general",
        risk_level: str = "low",
        safety_tags: Optional[List[str]] = None,
    ) -> Callable:
        """
        Decorator to register a tool.
        
        Args:
            name: Unique tool name
            description: Human-readable description
            required_role: Minimum role required to use this tool
            read_only: Whether the tool only reads data (no mutations)
            timeout_seconds: Maximum execution time
            category: Tool category for organization
            
        Returns:
            Callable: The decorated function
            
        Example:
            @registry.register(
                name="get_patient_vitals",
                description="Get patient vital signs",
                required_role=UserRole.PROVIDER,
                read_only=True,
            )
            async def get_patient_vitals(patient_id: str) -> dict:
                return {"heart_rate": 72, "bp": "120/80"}
        """
        def decorator(func: Callable) -> Callable:
            # Store tool
            self._tools[name] = func
            
            # Create metadata
            metadata = ToolMetadata(
                name=name,
                description=description,
                required_role=required_role,
                read_only=read_only,
                timeout_seconds=timeout_seconds,
                category=category,
                risk_level=risk_level,
                safety_tags=safety_tags,
            )
            
            # Extract function signature
            try:
                metadata.signature = inspect.signature(func)
            except (ValueError, TypeError):
                pass
            
            self._metadata[name] = metadata
            self._execution_count[name] = 0
            
            self._logger.info(
                "tool_registered",
                tool_name=name,
                category=category,
                read_only=read_only,
            )
            
            @wraps(func)
            async def wrapper(*args, **kwargs) -> Any:
                return await self._execute_with_timeout(name, func, *args, **kwargs)
            
            return wrapper
        
        return decorator
    
    async def _execute_with_timeout(
        self,
        tool_name: str,
        func: Callable,
        *args,
        **kwargs
    ) -> Any:
        """Execute tool with timeout and logging."""
        metadata = self._metadata[tool_name]
        start_time = time.time()
        
        self._execution_count[tool_name] += 1
        
        tool_logger = self._logger.bind(
            tool_name=tool_name,
            execution_number=self._execution_count[tool_name],
        )
        
        tool_logger.info("tool_execution_started")
        
        try:
            # Handle both sync and async functions
            if asyncio.iscoroutinefunction(func):
                result = await asyncio.wait_for(
                    func(*args, **kwargs),
                    timeout=metadata.timeout_seconds,
                )
            else:
                # Run sync function in thread pool
                loop = asyncio.get_event_loop()
                result = await asyncio.wait_for(
                    loop.run_in_executor(None, lambda: func(*args, **kwargs)),
                    timeout=metadata.timeout_seconds,
                )
            
            execution_time = time.time() - start_time
            tool_logger.info(
                "tool_execution_completed",
                execution_time_ms=round(execution_time * 1000, 2),
            )
            
            return result
            
        except asyncio.TimeoutError:
            execution_time = time.time() - start_time
            tool_logger.error(
                "tool_execution_timeout",
                timeout_seconds=metadata.timeout_seconds,
                execution_time_ms=round(execution_time * 1000, 2),
            )
            raise ToolExecutionError(
                f"Tool '{tool_name}' exceeded timeout of {metadata.timeout_seconds}s"
            )
            
        except Exception as e:
            execution_time = time.time() - start_time
            tool_logger.error(
                "tool_execution_failed",
                error=str(e),
                error_type=type(e).__name__,
                execution_time_ms=round(execution_time * 1000, 2),
            )
            raise ToolExecutionError(f"Tool '{tool_name}' failed: {str(e)}")
    
    def get_tool(self, name: str) -> Optional[Callable]:
        """Get a tool by name."""
        return self._tools.get(name)
    
    def get_metadata(self, name: str) -> Optional[ToolMetadata]:
        """Get tool metadata by name."""
        return self._metadata.get(name)
    
    def list_tools(
        self,
        role: Optional[UserRole] = None,
        category: Optional[str] = None,
        read_only: Optional[bool] = None,
    ) -> List[Dict[str, Any]]:
        """
        List tools filtered by criteria.
        
        Args:
            role: Filter by role access
            category: Filter by category
            read_only: Filter by read-only status
            
        Returns:
            List of tool metadata dictionaries
        """
        tools = []
        
        for name, metadata in self._metadata.items():
            # Filter by role
            if role and metadata.required_role:
                role_hierarchy = [UserRole.PATIENT, UserRole.STAFF, UserRole.NURSE, 
                                 UserRole.PROVIDER, UserRole.ADMIN]
                if role not in role_hierarchy:
                    continue
                required_idx = role_hierarchy.index(metadata.required_role)
                user_idx = role_hierarchy.index(role) if role in role_hierarchy else -1
                if user_idx < required_idx:
                    continue
            
            # Filter by category
            if category and metadata.category != category:
                continue
            
            # Filter by read_only
            if read_only is not None and metadata.read_only != read_only:
                continue
            
            tools.append(metadata.to_dict())
        
        return tools
    
    def get_all_categories(self) -> List[str]:
        """Get all tool categories."""
        categories = set()
        for metadata in self._metadata.values():
            categories.add(metadata.category)
        return sorted(list(categories))
    
    def unregister(self, name: str) -> bool:
        """Unregister a tool."""
        if name in self._tools:
            del self._tools[name]
            del self._metadata[name]
            del self._execution_count[name]
            self._logger.info("tool_unregistered", tool_name=name)
            return True
        return False
    
    def clear(self) -> None:
        """Clear all registered tools."""
        self._tools.clear()
        self._metadata.clear()
        self._execution_count.clear()
        self._logger.info("registry_cleared")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get registry statistics."""
        return {
            "total_tools": len(self._tools),
            "categories": self.get_all_categories(),
            "read_only_tools": sum(
                1 for m in self._metadata.values() if m.read_only
            ),
            "mutation_tools": sum(
                1 for m in self._metadata.values() if not m.read_only
            ),
            "execution_counts": self._execution_count.copy(),
        }


class ToolExecutionError(Exception):
    """Raised when tool execution fails."""
    pass


# Global registry instance
registry = ToolRegistry()


# Convenience decorator
register_tool = registry.register
