"""Pytest configuration and fixtures for AI Service tests."""

import os
import sys
from datetime import datetime, timedelta
from typing import Generator

import jwt
import pytest
from fastapi.testclient import TestClient

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.config import Settings, get_settings
from app.main import app
from models.schemas import TenantContext, UserRole


# Test configuration
TEST_JWT_SECRET = "test-secret-key-for-unit-tests-only"
TEST_TENANT_ID = "test-tenant-123"
TEST_TENANT_SLUG = "test-hospital"
TEST_USER_ID = "test-user-456"


def get_test_settings() -> Settings:
    """Get test settings."""
    return Settings(
        APP_NAME="Khanect AI Service Test",
        DEBUG=True,
        ENVIRONMENT="test",
        JWT_SECRET=TEST_JWT_SECRET,
        JWT_ALGORITHM="HS256",
        JWT_AUDIENCE="authenticated",
        JWT_ISSUER="https://supabase.khanect.in/auth/v1",
        PII_REDACTION_ENABLED=True,
        LOG_LEVEL="DEBUG",
    )


# Override settings for tests
app.dependency_overrides[get_settings] = get_test_settings


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    """Create a test client."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def test_settings() -> Settings:
    """Get test settings."""
    return get_test_settings()


@pytest.fixture
def valid_token() -> str:
    """Generate a valid JWT token for testing."""
    payload = {
        "sub": TEST_USER_ID,
        "tenant_id": TEST_TENANT_ID,
        "tenant_slug": TEST_TENANT_SLUG,
        "tenant_name": "Test Hospital",
        "role": "provider",
        "permissions": ["read:patients", "write:notes"],
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(hours=1),
        "aud": "authenticated",
        "iss": "https://supabase.khanect.in/auth/v1",
    }
    
    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")


@pytest.fixture
def expired_token() -> str:
    """Generate an expired JWT token for testing."""
    payload = {
        "sub": TEST_USER_ID,
        "tenant_id": TEST_TENANT_ID,
        "tenant_slug": TEST_TENANT_SLUG,
        "role": "provider",
        "iat": datetime.utcnow() - timedelta(hours=2),
        "exp": datetime.utcnow() - timedelta(hours=1),
        "aud": "authenticated",
        "iss": "https://supabase.khanect.in/auth/v1",
    }
    
    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")


@pytest.fixture
def invalid_token() -> str:
    """Generate an invalid JWT token for testing."""
    return "invalid.token.here"


@pytest.fixture
def admin_token() -> str:
    """Generate an admin JWT token for testing."""
    payload = {
        "sub": TEST_USER_ID,
        "tenant_id": TEST_TENANT_ID,
        "tenant_slug": TEST_TENANT_SLUG,
        "tenant_name": "Test Hospital",
        "role": "admin",
        "permissions": ["*"],
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(hours=1),
        "aud": "authenticated",
        "iss": "https://supabase.khanect.in/auth/v1",
    }
    
    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")


@pytest.fixture
def patient_token() -> str:
    """Generate a patient JWT token for testing."""
    payload = {
        "sub": TEST_USER_ID,
        "tenant_id": TEST_TENANT_ID,
        "tenant_slug": TEST_TENANT_SLUG,
        "tenant_name": "Test Hospital",
        "role": "patient",
        "permissions": ["read:own_records"],
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(hours=1),
        "aud": "authenticated",
        "iss": "https://supabase.khanect.in/auth/v1",
    }
    
    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")


@pytest.fixture
def auth_headers(valid_token: str) -> dict:
    """Get authorization headers with valid token."""
    return {"Authorization": f"Bearer {valid_token}"}


@pytest.fixture
def admin_headers(admin_token: str) -> dict:
    """Get authorization headers with admin token."""
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture
def tenant_context() -> TenantContext:
    """Create a test tenant context."""
    return TenantContext(
        id=TEST_TENANT_ID,
        slug=TEST_TENANT_SLUG,
        name="Test Hospital",
        role=UserRole.PROVIDER,
        user_id=TEST_USER_ID,
        permissions=["read:patients", "write:notes"],
    )


@pytest.fixture
def admin_context() -> TenantContext:
    """Create an admin tenant context."""
    return TenantContext(
        id=TEST_TENANT_ID,
        slug=TEST_TENANT_SLUG,
        name="Test Hospital",
        role=UserRole.ADMIN,
        user_id=TEST_USER_ID,
        permissions=["*"],
    )


@pytest.fixture(autouse=True)
def reset_registry():
    """Reset tool registry before each test."""
    from tools.registry import registry
    
    # Store original state
    original_tools = registry._tools.copy()
    original_metadata = registry._metadata.copy()
    original_counts = registry._execution_count.copy()
    
    yield
    
    # Restore original state after test
    registry._tools = original_tools
    registry._metadata = original_metadata
    registry._execution_count = original_counts
