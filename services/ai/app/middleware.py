"""Middleware for logging, error handling, and request correlation."""

import time
import uuid
from typing import Callable

import structlog
from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp

from app.config import get_settings
from models.schemas import ErrorResponse

logger = structlog.get_logger()


class CorrelationIdMiddleware(BaseHTTPMiddleware):
    """Middleware to add correlation ID to each request."""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Get or generate correlation ID
        correlation_id = request.headers.get("X-Correlation-ID", str(uuid.uuid4()))
        request.state.correlation_id = correlation_id
        
        # Process request
        response = await call_next(request)
        
        # Add correlation ID to response headers
        response.headers["X-Correlation-ID"] = correlation_id
        
        return response


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Middleware to log all requests with timing."""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        start_time = time.time()
        correlation_id = getattr(request.state, "correlation_id", str(uuid.uuid4()))
        
        # Bind context for structured logging
        request_logger = logger.bind(
            correlation_id=correlation_id,
            method=request.method,
            path=request.url.path,
            client_host=request.client.host if request.client else None,
        )
        
        # Log request start
        request_logger.info("request_started")
        
        try:
            response = await call_next(request)
            process_time = time.time() - start_time
            
            # Log request completion
            request_logger.info(
                "request_completed",
                status_code=response.status_code,
                duration_ms=round(process_time * 1000, 2),
            )
            
            return response
            
        except Exception as exc:
            process_time = time.time() - start_time
            
            # Log request failure
            request_logger.error(
                "request_failed",
                error=str(exc),
                error_type=type(exc).__name__,
                duration_ms=round(process_time * 1000, 2),
            )
            raise


class ErrorHandlingMiddleware(BaseHTTPMiddleware):
    """Middleware to handle exceptions and return consistent error responses."""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        try:
            return await call_next(request)
            
        except Exception as exc:
            correlation_id = getattr(request.state, "correlation_id", str(uuid.uuid4()))
            settings = get_settings()
            
            # Log the error
            logger.error(
                "unhandled_exception",
                correlation_id=correlation_id,
                error=str(exc),
                error_type=type(exc).__name__,
                path=request.url.path,
                method=request.method,
            )
            
            # Determine status code
            status_code = 500
            if hasattr(exc, "status_code"):
                status_code = exc.status_code
            
            # Create error response
            error_detail = str(exc) if settings.DEBUG else "Internal server error"
            
            error_response = ErrorResponse(
                error=type(exc).__name__,
                message=error_detail,
                request_id=correlation_id,
            )
            
            return JSONResponse(
                status_code=status_code,
                content=error_response.model_dump(mode="json"),
            )


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Middleware to add security headers to all responses."""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        response = await call_next(request)
        
        # Add security headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        
        return response


class TenantContextMiddleware(BaseHTTPMiddleware):
    """Middleware to extract and attach tenant context to request state."""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Skip tenant extraction for health and public endpoints
        public_paths = ["/health", "/docs", "/openapi.json", "/redoc"]
        if any(request.url.path.startswith(path) for path in public_paths):
            return await call_next(request)
        
        try:
            from app.auth import get_current_tenant
            
            # Extract auth header
            auth_header = request.headers.get("Authorization", "")
            if auth_header.startswith("Bearer "):
                from fastapi.security import HTTPAuthorizationCredentials
                credentials = HTTPAuthorizationCredentials(
                    scheme="Bearer",
                    credentials=auth_header[7:],
                )
                tenant = await get_current_tenant(credentials)
                request.state.tenant = tenant
        except Exception:
            # Let the endpoint handle auth errors
            pass
        
        return await call_next(request)


def setup_middleware(app: ASGIApp) -> ASGIApp:
    """
    Configure and add all middleware to the application.
    
    Order matters - middleware is applied in reverse order (last added = first executed).
    """
    # Add middleware (applied in reverse order)
    app.add_middleware(ErrorHandlingMiddleware)
    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(RequestLoggingMiddleware)
    app.add_middleware(CorrelationIdMiddleware)
    app.add_middleware(TenantContextMiddleware)
    
    return app
