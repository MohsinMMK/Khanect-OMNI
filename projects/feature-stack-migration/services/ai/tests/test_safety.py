"""Tests for safety guardrails."""

import pytest

from models.schemas import TenantContext, UserRole
from tools.safety import (
    ContentBlockedError,
    SafetyGuardrails,
)


class TestPIIRedaction:
    """Tests for PII redaction."""
    
    def test_redact_abha(self):
        """Test ABHA number redaction."""
        text = "Patient ABHA is 12345678901234 for the record"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[ABHA REDACTED]" in result
        assert "12345678901234" not in result
    
    def test_redact_aadhaar(self):
        """Test Aadhaar number redaction."""
        text = "Aadhaar: 1234 5678 9012"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[AADHAAR REDACTED]" in result
        assert "1234" not in result
    
    def test_redact_phone_indian(self):
        """Test Indian mobile number redaction."""
        text = "Contact +91 9876543210 for details"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[PHONE REDACTED]" in result
        assert "9876543210" not in result
    
    def test_redact_phone_without_country_code(self):
        """Test phone number without country code."""
        text = "Call 9876543210"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[PHONE REDACTED]" in result
        assert "9876543210" not in result
    
    def test_redact_email(self):
        """Test email redaction."""
        text = "Email: patient@example.com"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[EMAIL REDACTED]" in result
        assert "patient@example.com" not in result
    
    def test_redact_pan(self):
        """Test PAN number redaction."""
        text = "PAN: ABCDE1234F"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[PAN REDACTED]" in result
        assert "ABCDE1234F" not in result
    
    def test_redact_passport(self):
        """Test passport number redaction."""
        text = "Passport: A1234567"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[PASSPORT REDACTED]" in result
        assert "A1234567" not in result
    
    def test_redact_upi(self):
        """Test UPI ID redaction."""
        text = "UPI: user@upi"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[UPI REDACTED]" in result
        assert "user@upi" not in result
    
    def test_redact_multiple_pii(self):
        """Test redaction of multiple PII types."""
        text = "Contact: +91 9876543210, Email: test@example.com, ABHA: 12345678901234"
        result = SafetyGuardrails.redact_pii(text)
        
        assert "[PHONE REDACTED]" in result
        assert "[EMAIL REDACTED]" in result
        assert "[ABHA REDACTED]" in result
    
    def test_no_pii_no_change(self):
        """Test that text without PII remains unchanged."""
        text = "This is a normal medical note with no PII"
        result = SafetyGuardrails.redact_pii(text)
        
        assert result == text
    
    def test_empty_string(self):
        """Test redaction of empty string."""
        result = SafetyGuardrails.redact_pii("")
        
        assert result == ""
    
    def test_contains_pii_true(self):
        """Test contains_pii with PII present."""
        text = "ABHA: 12345678901234"
        
        assert SafetyGuardrails.contains_pii(text) is True
    
    def test_contains_pii_false(self):
        """Test contains_pii with no PII."""
        text = "Normal medical text"
        
        assert SafetyGuardrails.contains_pii(text) is False


class TestToolCallValidation:
    """Tests for tool call validation."""
    
    @pytest.fixture
    def tenant_context(self):
        """Create test tenant context."""
        return TenantContext(
            id="tenant-1",
            slug="hospital-1",
            name="Test Hospital",
            role=UserRole.PROVIDER,
            user_id="user-1",
            permissions=["read:patients"],
        )
    
    def test_cross_tenant_access_blocked(self, tenant_context):
        """Test that cross-tenant access is blocked."""
        is_safe, reason = SafetyGuardrails.validate_tool_call(
            "get_patient",
            {"tenant_id": "tenant-2", "patient_id": "123"},
            tenant_context,
        )
        
        assert is_safe is False
        assert "Cross-tenant" in reason
    
    def test_same_tenant_access_allowed(self, tenant_context):
        """Test that same-tenant access is allowed."""
        is_safe, reason = SafetyGuardrails.validate_tool_call(
            "get_patient",
            {"tenant_id": "tenant-1", "patient_id": "123"},
            tenant_context,
        )
        
        assert is_safe is True
        assert reason == ""
    
    def test_no_tenant_id_allowed(self, tenant_context):
        """Test that missing tenant_id is allowed."""
        is_safe, reason = SafetyGuardrails.validate_tool_call(
            "get_stats",
            {"metric": "count"},
            tenant_context,
        )
        
        assert is_safe is True
    
    def test_cross_tenant_nested_blocked(self, tenant_context):
        """Test cross-tenant detection in nested arguments."""
        is_safe, reason = SafetyGuardrails.validate_tool_call(
            "update_record",
            {
                "record": {
                    "tenant_id": "tenant-2",
                    "data": "value",
                }
            },
            tenant_context,
        )
        
        assert is_safe is False
        assert "Cross-tenant" in reason
    
    def test_pii_in_arguments_logged(self, tenant_context):
        """Test that PII in arguments is detected but not blocked."""
        is_safe, reason = SafetyGuardrails.validate_tool_call(
            "create_patient",
            {
                "name": "John Doe",
                "phone": "+91 9876543210",
            },
            tenant_context,
        )
        
        # Should be allowed but logged
        assert is_safe is True


class TestContentDetection:
    """Tests for content detection."""
    
    def test_detect_pii(self):
        """Test detection of PII in content."""
        text = "Patient ABHA is 12345678901234"
        result = SafetyGuardrails.detect_sensitive_content(text)
        
        assert result["has_pii"] is True
        assert len(result["warnings"]) > 0
    
    def test_detect_blocked_content_sql(self):
        """Test detection of SQL injection."""
        text = "SELECT * FROM users WHERE id = 1"
        result = SafetyGuardrails.detect_sensitive_content(text)
        
        assert result["has_blocked_content"] is True
        assert any("malicious" in w for w in result["warnings"])
    
    def test_detect_blocked_content_script(self):
        """Test detection of script tags."""
        text = "<script>alert('xss')</script>"
        result = SafetyGuardrails.detect_sensitive_content(text)
        
        assert result["has_blocked_content"] is True
    
    def test_detect_sensitive_keywords(self):
        """Test detection of sensitive keywords."""
        text = "My password is secret123"
        result = SafetyGuardrails.detect_sensitive_content(text)
        
        assert "password" in result["sensitive_keywords"]
    
    def test_clean_content(self):
        """Test detection with clean content."""
        text = "Normal medical note"
        result = SafetyGuardrails.detect_sensitive_content(text)
        
        assert result["has_pii"] is False
        assert result["has_blocked_content"] is False
        assert len(result["sensitive_keywords"]) == 0
    
    def test_empty_content(self):
        """Test detection with empty content."""
        result = SafetyGuardrails.detect_sensitive_content("")
        
        assert result["has_pii"] is False
        assert result["has_blocked_content"] is False


class TestInputSanitization:
    """Tests for input sanitization."""
    
    def test_sanitize_normal_input(self):
        """Test sanitization of normal input."""
        text = "Hello world"
        result = SafetyGuardrails.sanitize_input(text)
        
        assert result == "Hello world"
    
    def test_sanitize_removes_null_bytes(self):
        """Test removal of null bytes."""
        text = "Hello\x00world"
        result = SafetyGuardrails.sanitize_input(text)
        
        assert "\x00" not in result
    
    def test_sanitize_removes_control_chars(self):
        """Test removal of control characters."""
        text = "Hello\x01\x02\x03world"
        result = SafetyGuardrails.sanitize_input(text)
        
        assert "\x01" not in result
        assert "\x02" not in result
    
    def test_sanitize_preserves_newlines(self):
        """Test that newlines are preserved."""
        text = "Line 1\nLine 2"
        result = SafetyGuardrails.sanitize_input(text)
        
        assert "\n" in result
    
    def test_sanitize_preserves_tabs(self):
        """Test that tabs are preserved."""
        text = "Column1\tColumn2"
        result = SafetyGuardrails.sanitize_input(text)
        
        assert "\t" in result
    
    def test_sanitize_blocks_sql_injection(self):
        """Test blocking of SQL injection attempts."""
        text = "SELECT * FROM passwords"
        
        with pytest.raises(ContentBlockedError):
            SafetyGuardrails.sanitize_input(text)
    
    def test_sanitize_blocks_script_tags(self):
        """Test blocking of script tags."""
        text = "<script>steal_cookies()</script>"
        
        with pytest.raises(ContentBlockedError):
            SafetyGuardrails.sanitize_input(text)
    
    def test_sanitize_strips_whitespace(self):
        """Test that whitespace is stripped."""
        text = "  hello world  "
        result = SafetyGuardrails.sanitize_input(text)
        
        assert result == "hello world"


class TestCreateSafeResponse:
    """Tests for creating safe responses."""
    
    @pytest.fixture
    def tenant_context(self):
        """Create test tenant context."""
        return TenantContext(
            id="tenant-1",
            slug="hospital-1",
            name="Test Hospital",
            role=UserRole.PROVIDER,
            user_id="user-1",
            permissions=[],
        )
    
    def test_safe_response_redacts_pii(self, tenant_context):
        """Test that PII is redacted in safe response."""
        content = "Contact: +91 9876543210"
        result = SafetyGuardrails.create_safe_response(
            content=content,
            tenant_context=tenant_context,
            redact_pii=True,
        )
        
        assert "[PHONE REDACTED]" in result
    
    def test_safe_response_no_redaction(self, tenant_context):
        """Test that redaction can be disabled."""
        content = "Contact: +91 9876543210"
        result = SafetyGuardrails.create_safe_response(
            content=content,
            tenant_context=tenant_context,
            redact_pii=False,
        )
        
        assert "9876543210" in result
    
    def test_safe_response_empty_content(self, tenant_context):
        """Test safe response with empty content."""
        result = SafetyGuardrails.create_safe_response(
            content="",
            tenant_context=tenant_context,
        )
        
        assert result == ""


class TestRateLimiting:
    """Tests for rate limiting."""
    
    def test_rate_limit_check(self):
        """Test rate limit check."""
        allowed, metadata = SafetyGuardrails.check_rate_limit(
            tenant_id="tenant-1",
            operation="query",
        )
        
        # Placeholder always returns True
        assert allowed is True
        assert "limit" in metadata
        assert "remaining" in metadata


class TestIntegration:
    """Integration tests for safety features."""
    
    @pytest.fixture
    def tenant_context(self):
        """Create test tenant context."""
        return TenantContext(
            id="tenant-1",
            slug="hospital-1",
            name="Test Hospital",
            role=UserRole.PROVIDER,
            user_id="user-1",
            permissions=["read:patients"],
        )
    
    def test_full_pipeline_with_pii(self, tenant_context):
        """Test full safety pipeline with PII-containing content."""
        # Input with PII
        raw_input = "Patient contact: +91 9876543210, ABHA: 12345678901234"
        
        # Sanitize
        sanitized = SafetyGuardrails.sanitize_input(raw_input)
        
        # Detect
        detection = SafetyGuardrails.detect_sensitive_content(sanitized)
        assert detection["has_pii"] is True
        
        # Create safe response
        safe_response = SafetyGuardrails.create_safe_response(
            content=sanitized,
            tenant_context=tenant_context,
        )
        
        # Verify redaction
        assert "[PHONE REDACTED]" in safe_response
        assert "[ABHA REDACTED]" in safe_response
    
    def test_tool_call_with_cross_tenant(self, tenant_context):
        """Test tool call validation with cross-tenant attempt."""
        is_safe, reason = SafetyGuardrails.validate_tool_call(
            "get_patient",
            {"tenant_id": "other-tenant", "patient_id": "123"},
            tenant_context,
        )
        
        assert is_safe is False
        assert "Cross-tenant" in reason
