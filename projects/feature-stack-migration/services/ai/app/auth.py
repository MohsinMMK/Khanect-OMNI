"""Authentication and authorization module."""

from typing import List, Optional

import jwt
from fastapi import Depends, HTTPException, Request, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.config import get_settings
from models.schemas import TenantContext, UserRole

# Security scheme
security = HTTPBearer(auto_error=False)

# JWT exceptions
JWT_EXCEPTIONS = (
    jwt.ExpiredSignatureError,
    jwt.InvalidTokenError,
    jwt.InvalidSignatureError,
    jwt.DecodeError,
    jwt.InvalidAudienceError,
    jwt.InvalidIssuerError,
)


class AuthenticationError(HTTPException):
    """Raised when authentication fails."""
    
    def __init__(self, detail: str = "Authentication failed"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )


class AuthorizationError(HTTPException):
    """Raised when authorization fails."""
    
    def __init__(self, detail: str = "Insufficient permissions"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )


async def get_current_tenant(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(security),
) -> TenantContext:
    """
    Validate JWT and extract tenant context.
    
    Args:
        credentials: HTTP Authorization credentials with Bearer token
        
    Returns:
        TenantContext: The authenticated tenant context
        
    Raises:
        AuthenticationError: If token is missing, expired, or invalid
    """
    settings = get_settings()
    
    if not credentials:
        raise AuthenticationError("Authorization header missing")
    
    token = credentials.credentials
    
    if not token:
        raise AuthenticationError("Token missing")
    
    try:
        # Decode and validate JWT
        payload = jwt.decode(
            token,
            key=settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM],
            audience=settings.JWT_AUDIENCE,
            issuer=settings.JWT_ISSUER,
        )
        
        # Extract tenant information
        tenant_id = payload.get("tenant_id")
        tenant_slug = payload.get("tenant_slug") or payload.get("tenant_id", "")
        tenant_name = payload.get("tenant_name")
        role_str = payload.get("role", "staff")
        user_id = payload.get("sub") or payload.get("user_id")
        permissions = payload.get("permissions", [])
        
        if not tenant_id:
            raise AuthenticationError("Invalid tenant context: tenant_id missing")
        
        # Validate and convert role
        try:
            role = UserRole(role_str.lower())
        except ValueError:
            role = UserRole.STAFF  # Default to staff for unknown roles
        
        return TenantContext(
            id=tenant_id,
            slug=tenant_slug,
            name=tenant_name,
            role=role,
            user_id=user_id,
            permissions=permissions if isinstance(permissions, list) else [],
        )
        
    except jwt.ExpiredSignatureError:
        raise AuthenticationError("Token has expired")
    except jwt.InvalidTokenError as e:
        raise AuthenticationError(f"Invalid token: {str(e)}")
    except Exception as e:
        raise AuthenticationError(f"Authentication failed: {str(e)}")


def require_role(allowed_roles: List[UserRole]):
    """
    Dependency factory for role-based access control.
    
    Args:
        allowed_roles: List of roles allowed to access the endpoint
        
    Returns:
        Callable: FastAPI dependency that validates tenant role
        
    Example:
        @app.get("/admin-only")
        async def admin_endpoint(
            tenant: TenantContext = Depends(require_role([UserRole.ADMIN]))
        ):
            return {"message": "Admin access granted"}
    """
    async def role_checker(
        tenant: TenantContext = Depends(get_current_tenant),
    ) -> TenantContext:
        if tenant.role not in allowed_roles:
            allowed_names = [r.value for r in allowed_roles]
            raise AuthorizationError(
                f"Role '{tenant.role.value}' not in allowed roles: {allowed_names}"
            )
        return tenant
    
    return role_checker


def require_permission(required_permission: str):
    """
    Dependency factory for permission-based access control.
    
    Args:
        required_permission: The required permission string
        
    Returns:
        Callable: FastAPI dependency that validates tenant permission
    """
    async def permission_checker(
        tenant: TenantContext = Depends(get_current_tenant),
    ) -> TenantContext:
        if required_permission not in tenant.permissions:
            raise AuthorizationError(
                f"Missing required permission: {required_permission}"
            )
        return tenant
    
    return permission_checker


async def optional_tenant(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(security),
) -> Optional[TenantContext]:
    """
    Optionally extract tenant context (for public endpoints that may have auth).
    
    Returns None if no valid credentials provided (doesn't raise exception).
    """
    if not credentials:
        return None
    
    try:
        return await get_current_tenant(credentials)
    except AuthenticationError:
        return None
