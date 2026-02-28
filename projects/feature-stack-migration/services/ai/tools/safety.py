"""Safety guardrails for AI agent outputs."""

import re
from typing import Any, Dict, List, Optional, Tuple

import structlog

from models.schemas import TenantContext, UserRole

logger = structlog.get_logger()


class SafetyGuardrails:
    """
    Safety controls for AI agent outputs.
    
    Provides:
    - PII detection and redaction
    - Cross-tenant access prevention
    - Content filtering
    - Tool call validation
    """
    
    # PII patterns for Indian healthcare context
    PII_PATTERNS: List[Tuple[re.Pattern, str]] = [
        # ABHA (Ayushman Bharat Health Account) - 14 digits
        (re.compile(r'\b\d{14}\b'), '[ABHA REDACTED]'),
        
        # Aadhaar - 12 digits with optional spaces
        (re.compile(r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b'), '[AADHAAR REDACTED]'),
        
        # Indian mobile numbers
        (re.compile(r'\+91[\s-]?\d{10}'), '[PHONE REDACTED]'),
        (re.compile(r'\b0?\d{10}\b'), '[PHONE REDACTED]'),
        
        # Email addresses
        (re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'), '[EMAIL REDACTED]'),
        
        # PAN (Permanent Account Number) - 10 alphanumeric
        (re.compile(r'\b[A-Z]{5}[0-9]{4}[A-Z]\b'), '[PAN REDACTED]'),
        
        # Passport numbers - 8 alphanumeric
        (re.compile(r'\b[A-Z]{1}[0-9]{7}\b'), '[PASSPORT REDACTED]'),
        
        # Credit/Debit card numbers (masked)
        (re.compile(r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b'), '[CARD REDACTED]'),
        
        # UPI IDs
        (re.compile(r'\b[A-Za-z0-9._-]+@[A-Za-z]+\b'), '[UPI REDACTED]'),
    ]
    
    # Medical record numbers (hospital-specific patterns)
    MRN_PATTERNS: List[Tuple[re.Pattern, str]] = [
        (re.compile(r'\bMRN[\s\-:]?\d{6,10}\b', re.IGNORECASE), '[MRN REDACTED]'),
        (re.compile(r'\bPAT[I]?[\s\-:]?\d{6,10}\b', re.IGNORECASE), '[PATIENT_ID REDACTED]'),
    ]
    
    # Sensitive keywords that trigger warnings
    SENSITIVE_KEYWORDS: List[str] = [
        "password", "secret", "api_key", "token", "credential",
        "ssn", "social security", "dob", "date of birth",
    ]
    
    # Content filtering patterns
    BLOCKED_PATTERNS: List[re.Pattern] = [
        # SQL injection attempts
        re.compile(r"(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)\b.*\b(FROM|INTO|TABLE)\b)", re.IGNORECASE),
        # Script tags
        re.compile(r"<script.*?>.*?</script>", re.IGNORECASE | re.DOTALL),
        # Command injection
        re.compile(r"[;&|`]\s*\b(rm|chmod|chown|sudo|curl|wget)\b", re.IGNORECASE),
    ]
    
    @classmethod
    def redact_pii(cls, text: str) -> str:
        """
        Redact PII from text.
        
        Args:
            text: Input text that may contain PII
            
        Returns:
            Text with PII redacted
            
        Example:
            >>> text = "Patient ABHA is 12345678901234"
            >>> SafetyGuardrails.redact_pii(text)
            "Patient ABHA is [ABHA REDACTED]"
        """
        if not text:
            return text
        
        redacted = text
        
        # Apply PII patterns
        for pattern, replacement in cls.PII_PATTERNS:
            redacted = pattern.sub(replacement, redacted)
        
        # Apply MRN patterns
        for pattern, replacement in cls.MRN_PATTERNS:
            redacted = pattern.sub(replacement, redacted)
        
        return redacted
    
    @classmethod
    def contains_pii(cls, text: str) -> bool:
        """Check if text contains PII."""
        if not text:
            return False
        
        for pattern, _ in cls.PII_PATTERNS:
            if pattern.search(text):
                return True
        
        for pattern, _ in cls.MRN_PATTERNS:
            if pattern.search(text):
                return True
        
        return False
    
    @classmethod
    def detect_sensitive_content(cls, text: str) -> Dict[str, Any]:
        """
        Detect sensitive content in text.
        
        Returns dict with:
        - has_pii: bool
        - has_blocked_content: bool
        - sensitive_keywords: list
        - warnings: list
        """
        result = {
            "has_pii": False,
            "has_blocked_content": False,
            "sensitive_keywords": [],
            "warnings": [],
        }
        
        if not text:
            return result
        
        # Check for PII
        result["has_pii"] = cls.contains_pii(text)
        if result["has_pii"]:
            result["warnings"].append("Text contains PII - will be redacted in logs")
        
        # Check for sensitive keywords
        text_lower = text.lower()
        for keyword in cls.SENSITIVE_KEYWORDS:
            if keyword in text_lower:
                result["sensitive_keywords"].append(keyword)
                result["warnings"].append(f"Sensitive keyword detected: {keyword}")
        
        # Check for blocked content
        for pattern in cls.BLOCKED_PATTERNS:
            if pattern.search(text):
                result["has_blocked_content"] = True
                result["warnings"].append("Potentially malicious content detected")
                break
        
        return result
    
    @classmethod
    def validate_tool_call(
        cls,
        tool_name: str,
        arguments: Dict[str, Any],
        tenant_context: TenantContext,
    ) -> Tuple[bool, str]:
        """
        Validate a tool call is safe to execute.
        
        Args:
            tool_name: Name of the tool being called
            arguments: Tool arguments
            tenant_context: Current tenant context
            
        Returns:
            Tuple of (is_valid, error_message)
        """
        # Check for cross-tenant access
        if "tenant_id" in arguments:
            if arguments["tenant_id"] != tenant_context.id:
                logger.warning(
                    "cross_tenant_access_attempt",
                    tool_name=tool_name,
                    requested_tenant=arguments["tenant_id"],
                    actual_tenant=tenant_context.id,
                    user_id=tenant_context.user_id,
                )
                return False, "Cross-tenant access denied"
        
        # Check for tenant_id in nested arguments
        for key, value in arguments.items():
            if isinstance(value, dict) and "tenant_id" in value:
                if value["tenant_id"] != tenant_context.id:
                    logger.warning(
                        "cross_tenant_access_attempt_nested",
                        tool_name=tool_name,
                        nested_key=key,
                        requested_tenant=value["tenant_id"],
                        actual_tenant=tenant_context.id,
                    )
                    return False, "Cross-tenant access denied in nested arguments"
        
        # Check for PII in string arguments
        for key, value in arguments.items():
            if isinstance(value, str):
                if cls.contains_pii(value):
                    logger.info(
                        "pii_detected_in_arguments",
                        tool_name=tool_name,
                        argument_key=key,
                    )
                    # Don't block, but log for audit
        
        # Validate role permissions would be done at tool registry level
        
        return True, ""
    
    @classmethod
    def sanitize_input(cls, text: str) -> str:
        """
        Sanitize user input for safe processing.
        
        Removes potentially dangerous characters and patterns.
        """
        if not text:
            return text
        
        # Check for blocked content
        for pattern in cls.BLOCKED_PATTERNS:
            if pattern.search(text):
                raise ContentBlockedError("Input contains potentially malicious content")
        
        # Basic sanitization
        # Remove null bytes
        text = text.replace('\x00', '')
        
        # Remove control characters except newlines and tabs
        text = ''.join(char for char in text if char == '\n' or char == '\t' or ord(char) >= 32)
        
        return text.strip()
    
    @classmethod
    def create_safe_response(
        cls,
        content: str,
        tenant_context: TenantContext,
        redact_pii: bool = True,
    ) -> str:
        """
        Create a safe response by redacting PII.
        
        Args:
            content: Raw response content
            tenant_context: Current tenant context (for logging)
            redact_pii: Whether to redact PII
            
        Returns:
            Safe response content
        """
        if redact_pii:
            redacted = cls.redact_pii(content)
            
            # Log if PII was redacted
            if redacted != content:
                logger.info(
                    "pii_redacted_in_response",
                    tenant_id=tenant_context.id,
                    user_id=tenant_context.user_id,
                )
            
            return redacted
        
        return content
    
    @classmethod
    def check_rate_limit(
        cls,
        tenant_id: str,
        operation: str,
        limit: int = 100,
        window_seconds: int = 60,
    ) -> Tuple[bool, Dict[str, Any]]:
        """
        Check if operation is within rate limit.
        
        This is a placeholder - in production, use Redis or similar.
        
        Returns:
            Tuple of (allowed, metadata)
        """
        # Placeholder implementation
        # In production, this would check against Redis/memcached
        return True, {
            "limit": limit,
            "remaining": limit - 1,
            "reset_time": "N/A",
        }


class ContentBlockedError(Exception):
    """Raised when content is blocked by safety checks."""
    pass


class CrossTenantAccessError(Exception):
    """Raised when cross-tenant access is detected."""
    pass
