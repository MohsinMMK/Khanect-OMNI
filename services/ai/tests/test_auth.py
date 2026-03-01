"""Tests for authentication and authorization."""

import pytest
from fastapi.testclient import TestClient

from app.auth import require_role
from models.schemas import UserRole


class TestHealthEndpoint:
    """Tests for health check endpoint."""
    
    def test_health_check_success(self, client: TestClient):
        """Test health check returns 200."""
        response = client.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["version"] == "1.0.0"
        assert "timestamp" in data
        assert "environment" in data
    
    def test_health_check_no_auth_required(self, client: TestClient):
        """Test health check doesn't require authentication."""
        response = client.get("/health")
        
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"
    
    def test_readiness_check(self, client: TestClient):
        """Test readiness check endpoint."""
        response = client.get("/ready")
        
        assert response.status_code == 200
        assert response.json()["ready"] is True


class TestAuthentication:
    """Tests for JWT authentication."""
    
    def test_tenant_context_with_valid_token(self, client: TestClient, auth_headers: dict):
        """Test getting tenant context with valid token."""
        response = client.get("/api/ai/tenant", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["tenant_id"] == "test-tenant-123"
        assert data["tenant_slug"] == "test-hospital"
        assert data["role"] == "provider"
        assert data["user_id"] == "test-user-456"
        assert "permissions" in data
    
    def test_tenant_context_without_auth(self, client: TestClient):
        """Test that tenant context requires authentication."""
        response = client.get("/api/ai/tenant")
        
        assert response.status_code == 403
        data = response.json()
        assert "error" in data
    
    def test_tenant_context_with_invalid_token(self, client: TestClient, invalid_token: str):
        """Test that invalid token returns 401."""
        headers = {"Authorization": f"Bearer {invalid_token}"}
        response = client.get("/api/ai/tenant", headers=headers)
        
        assert response.status_code == 401
        data = response.json()
        assert data["error"] == "AuthenticationError"
        assert "Invalid token" in data["message"]
    
    def test_tenant_context_with_expired_token(self, client: TestClient, expired_token: str):
        """Test that expired token returns 401."""
        headers = {"Authorization": f"Bearer {expired_token}"}
        response = client.get("/api/ai/tenant", headers=headers)
        
        assert response.status_code == 401
        data = response.json()
        assert data["error"] == "AuthenticationError"
        assert "expired" in data["message"].lower()
    
    def test_tenant_context_with_wrong_secret(self, client: TestClient):
        """Test that token with wrong secret fails."""
        import jwt
        
        # Create token with wrong secret
        token = jwt.encode(
            {"sub": "user", "tenant_id": "tenant", "role": "staff"},
            "wrong-secret",
            algorithm="HS256",
        )
        
        headers = {"Authorization": f"Bearer {token}"}
        response = client.get("/api/ai/tenant", headers=headers)
        
        assert response.status_code == 401
    
    def test_correlation_id_header(self, client: TestClient):
        """Test that correlation ID is returned in response headers."""
        response = client.get("/health")
        
        assert "X-Correlation-ID" in response.headers
        assert len(response.headers["X-Correlation-ID"]) > 0
    
    def test_correlation_id_preserved(self, client: TestClient):
        """Test that provided correlation ID is preserved."""
        custom_id = "test-correlation-123"
        response = client.get("/health", headers={"X-Correlation-ID": custom_id})
        
        assert response.headers["X-Correlation-ID"] == custom_id


class TestAuthorization:
    """Tests for role-based access control."""
    
    def test_admin_stats_requires_admin(self, client: TestClient, auth_headers: dict):
        """Test that admin stats endpoint requires admin role."""
        response = client.get("/api/ai/admin/stats", headers=auth_headers)
        
        assert response.status_code == 403
        data = response.json()
        assert data["error"] == "AuthorizationError"
    
    def test_admin_stats_with_admin_token(self, client: TestClient, admin_headers: dict):
        """Test that admin can access stats endpoint."""
        response = client.get("/api/ai/admin/stats", headers=admin_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert "service" in data
        assert "tools" in data
        assert "tenant" in data
        assert data["service"]["version"] == "1.0.0"
    
    def test_tools_listing_requires_auth(self, client: TestClient):
        """Test that tools listing requires authentication."""
        response = client.get("/api/ai/tools")
        
        assert response.status_code == 403
    
    def test_tools_listing_with_valid_token(self, client: TestClient, auth_headers: dict):
        """Test listing tools with valid authentication."""
        response = client.get("/api/ai/tools", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert "tools" in data
        assert "total" in data
        assert isinstance(data["tools"], list)


class TestRoleHierarchy:
    """Tests for role hierarchy and permissions."""
    
    def test_provider_can_access_staff_tools(self, client: TestClient, auth_headers: dict):
        """Test that provider role can access staff-level tools."""
        response = client.get("/api/ai/tools", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        
        # Provider should see tools requiring staff or provider role
        tool_names = [t["name"] for t in data["tools"]]
        assert "get_patient_count" in tool_names
    
    def test_patient_role_limited_access(self, client: TestClient, patient_token: str):
        """Test that patient role has limited tool access."""
        headers = {"Authorization": f"Bearer {patient_token}"}
        response = client.get("/api/ai/tools", headers=headers)
        
        assert response.status_code == 200
        data = response.json()
        
        # Patient should see fewer tools
        for tool in data["tools"]:
            if tool["required_role"]:
                assert tool["required_role"] == "patient"


class TestQueryEndpoints:
    """Tests for agent query endpoints."""
    
    def test_query_requires_auth(self, client: TestClient):
        """Test that query endpoint requires authentication."""
        response = client.post("/api/ai/query", json={"query": "test"})
        
        assert response.status_code == 422  # Missing required fields or auth
    
    def test_query_with_valid_request(self, client: TestClient, auth_headers: dict):
        """Test valid query request."""
        request_data = {
            "query": "What is the patient count?",
            "context": {"department": "cardiology"},
        }
        
        response = client.post("/api/ai/query", json=request_data, headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert "content" in data
        assert "session_id" in data
        assert "tool_calls" in data
        assert "tokens_used" in data
        assert "safety_checks_passed" in data
    
    def test_query_with_session_id(self, client: TestClient, auth_headers: dict):
        """Test query with session ID for conversation continuity."""
        request_data = {
            "query": "Hello",
            "session_id": "test-session-123",
        }
        
        response = client.post("/api/ai/query", json=request_data, headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["session_id"] == "test-session-123"


class TestSafetyEndpoints:
    """Tests for safety-related endpoints."""
    
    def test_safety_check_requires_auth(self, client: TestClient):
        """Test that safety check endpoint requires authentication."""
        response = client.post("/api/ai/safety/check?content=test")
        
        assert response.status_code == 403
    
    def test_safety_check_with_pii(self, client: TestClient, auth_headers: dict):
        """Test safety check detects PII."""
        content = "Contact me at +91 9876543210"
        
        response = client.post(
            f"/api/ai/safety/check?content={content}",
            headers=auth_headers,
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["has_pii"] is True
        assert data["redacted"] is not None
        assert "[PHONE REDACTED]" in data["redacted"]
    
    def test_safety_check_without_pii(self, client: TestClient, auth_headers: dict):
        """Test safety check with clean content."""
        content = "Hello world"
        
        response = client.post(
            f"/api/ai/safety/check?content={content}",
            headers=auth_headers,
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["has_pii"] is False
        assert data["redacted"] is None


class TestRootEndpoint:
    """Tests for root endpoint."""
    
    def test_root_endpoint(self, client: TestClient):
        """Test root endpoint returns service info."""
        response = client.get("/")
        
        assert response.status_code == 200
        data = response.json()
        assert data["service"] == "Khanect AI Service"
        assert data["version"] == "1.0.0"
        assert data["status"] == "running"
