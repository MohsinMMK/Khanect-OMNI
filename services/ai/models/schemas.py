"""Pydantic schemas for the AI Service."""

from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class UserRole(str, Enum):
    """User roles for RBAC."""
    ADMIN = "admin"
    PROVIDER = "provider"
    NURSE = "nurse"
    STAFF = "staff"
    PATIENT = "patient"


class TenantContext(BaseModel):
    """Tenant context extracted from JWT."""
    id: str = Field(..., description="Tenant ID")
    slug: str = Field(..., description="Tenant slug/identifier")
    name: Optional[str] = Field(None, description="Tenant name")
    role: UserRole = Field(..., description="User role in tenant")
    user_id: Optional[str] = Field(None, description="User ID")
    permissions: List[str] = Field(default_factory=list, description="User permissions")
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "tenant-123",
                "slug": "city-hospital",
                "name": "City Hospital",
                "role": "provider",
                "user_id": "user-456",
                "permissions": ["read:patients", "write:notes"]
            }
        }


class HealthResponse(BaseModel):
    """Health check response."""
    status: str = "healthy"
    version: str
    timestamp: datetime
    environment: str
    uptime_seconds: Optional[float] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "status": "healthy",
                "version": "1.0.0",
                "timestamp": "2026-02-28T14:00:00Z",
                "environment": "production",
                "uptime_seconds": 3600.0
            }
        }


class AgentQueryRequest(BaseModel):
    """Request schema for agent queries."""
    query: str = Field(..., min_length=1, max_length=10000, description="User query")
    context: Optional[Dict[str, Any]] = Field(None, description="Additional context")
    session_id: Optional[str] = Field(None, description="Session ID for conversation continuity")
    stream: bool = Field(False, description="Whether to stream the response")
    
    class Config:
        json_schema_extra = {
            "example": {
                "query": "What are the patient's recent vitals?",
                "context": {"patient_id": "pat-123"},
                "session_id": "sess-456",
                "stream": False
            }
        }


class ToolCall(BaseModel):
    """Tool call record."""
    tool_name: str
    arguments: Dict[str, Any]
    result: Optional[Any] = None
    error: Optional[str] = None
    execution_time_ms: Optional[float] = None


class AgentQueryResponse(BaseModel):
    """Response schema for agent queries."""
    content: str = Field(..., description="Agent response content")
    session_id: str = Field(..., description="Session ID")
    tool_calls: List[ToolCall] = Field(default_factory=list)
    tokens_used: int = Field(0, description="Total tokens used")
    prompt_tokens: int = Field(0, description="Prompt tokens")
    completion_tokens: int = Field(0, description="Completion tokens")
    model: str = Field(..., description="Model used")
    agent_name: Optional[str] = Field(None, description="Resolved agent name")
    provider: Optional[str] = Field(None, description="Model provider")
    provider_model: Optional[str] = Field(None, description="Resolved provider model")
    trace_id: Optional[str] = Field(None, description="Runtime trace identifier")
    safety_checks_passed: bool = Field(True, description="Whether all safety checks passed")
    processing_time_ms: float = Field(..., description="Total processing time")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_schema_extra = {
            "example": {
                "content": "The patient's recent vitals show...",
                "session_id": "sess-456",
                "tool_calls": [],
                "tokens_used": 150,
                "model": "gpt-4o",
                "safety_checks_passed": True,
                "processing_time_ms": 1250.0
            }
        }


class ErrorResponse(BaseModel):
    """Error response schema."""
    error: str = Field(..., description="Error type")
    message: str = Field(..., description="Error message")
    details: Optional[Dict[str, Any]] = None
    request_id: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_schema_extra = {
            "example": {
                "error": "AuthenticationError",
                "message": "Invalid or expired token",
                "request_id": "req-789",
                "timestamp": "2026-02-28T14:00:00Z"
            }
        }


class ToolInfo(BaseModel):
    """Tool information schema."""
    name: str
    description: str
    required_role: Optional[UserRole] = None
    read_only: bool = True
    parameters: Optional[Dict[str, Any]] = None


class ToolsListResponse(BaseModel):
    """Response schema for tools listing."""
    tools: List[ToolInfo]
    total: int


class StreamChunk(BaseModel):
    """Streaming response chunk."""
    type: str = Field(..., description="Chunk type: content, tool_call, error, done")
    content: Optional[str] = None
    tool_call: Optional[ToolCall] = None
    error: Optional[str] = None


# =============================================================================
# Triage Schemas
# =============================================================================

class TriageRequest(BaseModel):
    """Request schema for triage assessment."""
    symptoms: List[str] = Field(
        ...,
        min_items=1,
        max_items=10,
        description="List of symptoms reported by patient"
    )
    patient_context: Optional[Dict[str, Any]] = Field(
        None,
        description="Additional patient context (age, gender, conditions, medications)"
    )
    
    class Config:
        json_schema_extra = {
            "example": {
                "symptoms": ["chest pain", "difficulty breathing"],
                "patient_context": {
                    "age": 65,
                    "gender": "male",
                    "conditions": ["hypertension"],
                }
            }
        }


class DepartmentRecommendation(BaseModel):
    """Department recommendation result."""
    recommended_department: str
    alternative_departments: List[str]
    confidence: float = Field(..., ge=0, le=1)
    rationale: str


class TriageResponse(BaseModel):
    """Response schema for triage assessment."""
    urgency: str = Field(
        ...,
        pattern="^(emergency|urgent|routine|self_care)$",
        description="Urgency classification"
    )
    confidence: float = Field(..., ge=0, le=1, description="Confidence score")
    routing_recommendation: str = Field(
        ...,
        description="Routing recommendation (ER_IMMEDIATE, URGENT_CARE_SAME_DAY, etc.)"
    )
    red_flags: List[str] = Field(default_factory=list, description="Identified red flags")
    disclaimer: str = Field(..., description="Medical disclaimer")
    department_recommendation: Optional[DepartmentRecommendation] = None
    processing_time_ms: float = Field(default=0.0)
    
    class Config:
        json_schema_extra = {
            "example": {
                "urgency": "emergency",
                "confidence": 0.92,
                "routing_recommendation": "ER_IMMEDIATE",
                "red_flags": ["Emergency indicator: chest pain", "Emergency indicator: difficulty breathing"],
                "disclaimer": "This assessment is for informational purposes only...",
            }
        }


# =============================================================================
# Booking Schemas
# =============================================================================

class SlotsRequest(BaseModel):
    """Request schema for finding available slots."""
    department: str = Field(..., description="Department or specialty")
    date: str = Field(..., description="Date in ISO format (YYYY-MM-DD)")
    doctor_id: Optional[str] = Field(None, description="Specific doctor ID (optional)")
    duration_minutes: int = Field(30, ge=15, le=480, description="Required duration in minutes")
    
    class Config:
        json_schema_extra = {
            "example": {
                "department": "cardiology",
                "date": "2026-03-15",
                "duration_minutes": 30,
            }
        }


class SlotInfo(BaseModel):
    """Information about an available slot."""
    slot_id: str
    doctor_id: str
    doctor_name: str
    department: str
    start_time: str
    end_time: str
    duration_minutes: int
    date: str


class SlotsResponse(BaseModel):
    """Response schema for available slots."""
    slots: List[SlotInfo]
    total: int
    department: str
    date: str


class BookingRequest(BaseModel):
    """Request schema for creating a booking."""
    patient_id: str = Field(..., description="Patient ID")
    slot: SlotInfo = Field(..., description="Selected slot")
    reason: str = Field(
        ...,
        min_length=5,
        max_length=500,
        description="Reason for appointment"
    )
    confirmation_required: bool = Field(
        True,
        description="Whether to require explicit confirmation before booking"
    )
    notes: Optional[str] = Field(None, max_length=2000, description="Additional notes")
    
    class Config:
        json_schema_extra = {
            "example": {
                "patient_id": "patient-123",
                "slot": {
                    "slot_id": "slot-456",
                    "doctor_id": "doc-789",
                    "doctor_name": "Dr. Smith",
                    "department": "cardiology",
                    "start_time": "2026-03-15T10:00:00Z",
                    "end_time": "2026-03-15T10:30:00Z",
                    "duration_minutes": 30,
                    "date": "2026-03-15",
                },
                "reason": "Annual heart checkup",
                "confirmation_required": True,
            }
        }


class BookingResponse(BaseModel):
    """Response schema for booking creation."""
    status: str = Field(
        ...,
        pattern="^(pending_confirmation|booked|cancelled|error)$",
        description="Booking status"
    )
    appointment_id: Optional[str] = Field(None, description="Appointment ID if booked")
    confirmation_token: Optional[str] = Field(None, description="Token for confirmation")
    draft: Optional[Dict[str, Any]] = Field(None, description="Draft booking details")
    message: str = Field(..., description="Human-readable message")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional details")
    
    class Config:
        json_schema_extra = {
            "example": {
                "status": "pending_confirmation",
                "confirmation_token": "abc123xyz",
                "draft": {
                    "doctor_name": "Dr. Smith",
                    "scheduled_at": "2026-03-15T10:00:00Z",
                    "reason": "Annual heart checkup",
                },
                "message": "Please confirm your appointment with Dr. Smith...",
            }
        }


class CancelBookingRequest(BaseModel):
    """Request schema for cancelling a booking."""
    appointment_id: str = Field(..., description="Appointment ID to cancel")
    reason: str = Field("Patient request", description="Reason for cancellation")
    
    class Config:
        json_schema_extra = {
            "example": {
                "appointment_id": "appt-123",
                "reason": "Schedule conflict",
            }
        }


class RescheduleRequest(BaseModel):
    """Request schema for rescheduling an appointment."""
    appointment_id: str = Field(..., description="Current appointment ID")
    new_slot: SlotInfo = Field(..., description="New slot to reschedule to")
    confirmation_required: bool = Field(True, description="Whether to require confirmation")
    
    class Config:
        json_schema_extra = {
            "example": {
                "appointment_id": "appt-123",
                "new_slot": {
                    "slot_id": "slot-789",
                    "doctor_id": "doc-456",
                    "doctor_name": "Dr. Jones",
                    "department": "cardiology",
                    "start_time": "2026-03-16T14:00:00Z",
                    "end_time": "2026-03-16T14:30:00Z",
                    "duration_minutes": 30,
                    "date": "2026-03-16",
                },
                "confirmation_required": True,
            }
        }


class ConfirmationRequest(BaseModel):
    """Request schema for confirming a pending action."""
    confirmation_token: str = Field(..., description="Token from pending action")
    confirmed: bool = Field(True, description="Whether to confirm or cancel")
    
    class Config:
        json_schema_extra = {
            "example": {
                "confirmation_token": "abc123xyz",
                "confirmed": True,
            }
        }
