"""
Khanect AI Service - FastAPI Application

Multi-tenant AI service for Khanect Omni Health platform.
Provides AI agent capabilities with tenant isolation and safety guardrails.
"""

import time
from contextlib import asynccontextmanager
from datetime import datetime
from typing import AsyncGenerator, Optional

import structlog
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

from agents.base import AgnoAgent, BaseAgent, EchoAgent
from agents.triage import TriageAgent
from agents.booking import BookingAgent
from app.auth import (
    AuthenticationError,
    AuthorizationError,
    get_current_tenant,
    optional_tenant,
    require_role,
)
from app.config import get_settings
from app.dependencies import get_logger
from app.middleware import setup_middleware
from models.schemas import (
    AgentQueryRequest,
    AgentQueryResponse,
    BookingRequest,
    BookingResponse,
    CancelBookingRequest,
    ConfirmationRequest,
    ErrorResponse,
    HealthResponse,
    RescheduleRequest,
    SlotsRequest,
    SlotsResponse,
    StreamChunk,
    TenantContext,
    ToolInfo,
    ToolsListResponse,
    TriageRequest,
    TriageResponse,
    UserRole,
)
from tools.registry import registry
from tools.safety import SafetyGuardrails

# Configure structured logging
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.UnicodeDecoder(),
        structlog.processors.JSONRenderer(),
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    wrapper_class=structlog.stdlib.BoundLogger,
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()

# Application state
app_state = {
    "start_time": None,
    "request_count": 0,
    "error_count": 0,
}


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator:
    """
    Application lifespan handler.
    
    Handles startup and shutdown events.
    """
    # Startup
    settings = get_settings()
    app_state["start_time"] = time.time()
    
    logger.info(
        "application_startup",
        app_name=settings.APP_NAME,
        version=settings.VERSION,
        environment=settings.ENVIRONMENT,
        debug=settings.DEBUG,
    )
    
    # Register example tools
    _register_example_tools()
    
    yield
    
    # Shutdown
    uptime = time.time() - app_state["start_time"]
    logger.info(
        "application_shutdown",
        uptime_seconds=round(uptime, 2),
        total_requests=app_state["request_count"],
        total_errors=app_state["error_count"],
    )


def _register_example_tools() -> None:
    """Register example tools for demonstration."""
    
    @registry.register(
        name="get_patient_count",
        description="Get the total count of patients in the tenant",
        required_role=UserRole.STAFF,
        read_only=True,
        category="patients",
    )
    async def get_patient_count() -> dict:
        """Get patient count (placeholder)."""
        return {"count": 150, "tenant_aware": True}
    
    @registry.register(
        name="get_appointment_schedule",
        description="Get today's appointment schedule",
        required_role=UserRole.STAFF,
        read_only=True,
        category="appointments",
    )
    async def get_appointment_schedule() -> dict:
        """Get appointment schedule (placeholder)."""
        return {
            "date": datetime.now().isoformat(),
            "appointments": [
                {"time": "09:00", "patient": "John Doe", "type": "Checkup"},
                {"time": "10:30", "patient": "Jane Smith", "type": "Follow-up"},
            ]
        }
    
    @registry.register(
        name="create_task",
        description="Create a new task for staff",
        required_role=UserRole.PROVIDER,
        read_only=False,
        category="tasks",
    )
    async def create_task(title: str, assignee: str, priority: str = "normal") -> dict:
        """Create a task (placeholder)."""
        return {
            "task_id": "task-123",
            "title": title,
            "assignee": assignee,
            "priority": priority,
            "status": "created",
        }
    
    logger.info(
        "example_tools_registered",
        count=len(registry.list_tools()),
    )


# Create FastAPI application
app = FastAPI(
    title="Khanect AI Service",
    description="AI-powered service for Khanect Omni Health platform",
    version="1.0.0",
    docs_url="/docs" if get_settings().DEBUG else None,
    redoc_url="/redoc" if get_settings().DEBUG else None,
    openapi_url="/openapi.json" if get_settings().DEBUG else None,
    lifespan=lifespan,
)

# Setup middleware
setup_middleware(app)

# Add CORS middleware
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Correlation-ID"],
)


# Exception handlers
@app.exception_handler(AuthenticationError)
async def auth_exception_handler(request: Request, exc: AuthenticationError):
    """Handle authentication errors."""
    app_state["error_count"] += 1
    correlation_id = getattr(request.state, "correlation_id", "unknown")
    
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error="AuthenticationError",
            message=exc.detail,
            request_id=correlation_id,
        ).model_dump(),
    )


@app.exception_handler(AuthorizationError)
async def authorization_exception_handler(request: Request, exc: AuthorizationError):
    """Handle authorization errors."""
    app_state["error_count"] += 1
    correlation_id = getattr(request.state, "correlation_id", "unknown")
    
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error="AuthorizationError",
            message=exc.detail,
            request_id=correlation_id,
        ).model_dump(),
    )


# Health check endpoint
@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """
    Health check endpoint for Kubernetes probes.
    
    Returns:
        HealthResponse with service status
    """
    uptime = 0.0
    if app_state["start_time"]:
        uptime = time.time() - app_state["start_time"]
    
    settings = get_settings()
    
    return HealthResponse(
        status="healthy",
        version=settings.VERSION,
        timestamp=datetime.utcnow(),
        environment=settings.ENVIRONMENT,
        uptime_seconds=round(uptime, 2),
    )


@app.get("/ready", tags=["Health"])
async def readiness_check() -> dict:
    """
    Readiness check for Kubernetes.
    
    Returns 200 when service is ready to accept traffic.
    """
    return {"ready": True}


# Tenant context endpoint
@app.get("/api/ai/tenant", response_model=dict, tags=["Authentication"])
async def get_tenant_context(
    current_tenant: TenantContext = Depends(get_current_tenant),
) -> dict:
    """
    Get current tenant context.
    
    Returns the authenticated tenant's information.
    Requires valid JWT token.
    """
    app_state["request_count"] += 1
    
    return {
        "tenant_id": current_tenant.id,
        "tenant_slug": current_tenant.slug,
        "tenant_name": current_tenant.name,
        "role": current_tenant.role.value,
        "user_id": current_tenant.user_id,
        "permissions": current_tenant.permissions,
    }


# Tools endpoints
@app.get("/api/ai/tools", response_model=ToolsListResponse, tags=["Tools"])
async def list_available_tools(
    category: Optional[str] = None,
    read_only: Optional[bool] = None,
    current_tenant: TenantContext = Depends(get_current_tenant),
) -> ToolsListResponse:
    """
    List available tools for the current tenant.
    
    Returns tools filtered by tenant role and optional query parameters.
    """
    app_state["request_count"] += 1
    
    tools_data = registry.list_tools(
        role=current_tenant.role,
        category=category,
        read_only=read_only,
    )
    
    tools = [
        ToolInfo(
            name=t["name"],
            description=t["description"],
            required_role=UserRole(t["required_role"]) if t["required_role"] else None,
            read_only=t["read_only"],
        )
        for t in tools_data
    ]
    
    return ToolsListResponse(tools=tools, total=len(tools))


@app.get("/api/ai/tools/categories", response_model=list, tags=["Tools"])
async def list_tool_categories(
    current_tenant: TenantContext = Depends(get_current_tenant),
) -> list:
    """Get all tool categories."""
    app_state["request_count"] += 1
    
    return registry.get_all_categories()


# Agent endpoints
@app.post("/api/ai/query", response_model=AgentQueryResponse, tags=["Agent"])
async def query_agent(
    request: AgentQueryRequest,
    current_tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> AgentQueryResponse:
    """
    Query the AI agent.
    
    Processes a natural language query and returns an AI-generated response.
    Supports tool calling and maintains conversation context via session_id.
    """
    app_state["request_count"] += 1
    
    log.info("agent_query_received", query_length=len(request.query))
    
    # Create agent instance
    if get_settings().DEBUG:
        agent: BaseAgent = EchoAgent(
            tenant_context=current_tenant,
            session_id=request.session_id,
        )
    else:
        agent = AgnoAgent(
            tenant_context=current_tenant,
            session_id=request.session_id,
        )
    
    # Process request
    response = await agent.process_request(request)
    
    log.info(
        "agent_query_completed",
        tokens_used=response.tokens_used,
        processing_time_ms=response.processing_time_ms,
    )
    
    return response


@app.post("/api/ai/query/stream", tags=["Agent"])
async def query_agent_stream(
    request: AgentQueryRequest,
    current_tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> StreamingResponse:
    """
    Query the AI agent with streaming response.
    
    Streams response chunks as they are generated.
    """
    app_state["request_count"] += 1
    
    log.info("agent_stream_query_received", query_length=len(request.query))
    
    # Create agent instance
    agent: BaseAgent = EchoAgent(
        tenant_context=current_tenant,
        session_id=request.session_id,
    )
    
    async def event_stream() -> AsyncGenerator[str, None]:
        """Generate SSE events."""
        async for chunk in agent.stream(request.query, request.context):
            data = chunk.model_dump_json()
            yield f"data: {data}\n\n"
        
        yield "data: [DONE]\n\n"
    
    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


# Admin endpoints (restricted)
@app.get(
    "/api/ai/admin/stats",
    tags=["Admin"],
    dependencies=[Depends(require_role([UserRole.ADMIN]))],
)
async def get_service_stats(
    current_tenant: TenantContext = Depends(get_current_tenant),
) -> dict:
    """
    Get service statistics (admin only).
    
    Returns:
        Service metrics including request counts and tool registry stats.
    """
    app_state["request_count"] += 1
    
    uptime = 0.0
    if app_state["start_time"]:
        uptime = time.time() - app_state["start_time"]
    
    return {
        "service": {
            "version": get_settings().VERSION,
            "uptime_seconds": round(uptime, 2),
            "total_requests": app_state["request_count"],
            "total_errors": app_state["error_count"],
        },
        "tools": registry.get_stats(),
        "tenant": {
            "id": current_tenant.id,
            "slug": current_tenant.slug,
        },
    }


# Safety check endpoint
@app.post("/api/ai/safety/check", tags=["Safety"])
async def check_content_safety(
    content: str,
    current_tenant: TenantContext = Depends(get_current_tenant),
) -> dict:
    """
    Check content for PII and safety issues.
    
    Useful for client-side validation before sending sensitive data.
    """
    app_state["request_count"] += 1
    
    detection_result = SafetyGuardrails.detect_sensitive_content(content)
    redacted = SafetyGuardrails.redact_pii(content)
    
    return {
        "original_length": len(content),
        "has_pii": detection_result["has_pii"],
        "has_blocked_content": detection_result["has_blocked_content"],
        "sensitive_keywords": detection_result["sensitive_keywords"],
        "warnings": detection_result["warnings"],
        "redacted": redacted if detection_result["has_pii"] else None,
    }


# Root endpoint
@app.get("/")
async def root() -> dict:
    """Root endpoint - redirects to docs or returns basic info."""
    settings = get_settings()
    
    return {
        "service": settings.APP_NAME,
        "version": settings.VERSION,
        "status": "running",
        "docs": "/docs" if settings.DEBUG else None,
        "health": "/health",
    }


# =============================================================================
# Triage Endpoints
# =============================================================================

@app.post("/api/ai/triage/assess", response_model=TriageResponse, tags=["Triage"])
async def triage_assess(
    request: TriageRequest,
    tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> TriageResponse:
    """
    Assess symptom urgency and recommend routing.
    
    This endpoint performs medical triage without providing a diagnosis.
    It classifies urgency into: emergency, urgent, routine, or self_care.
    
    Safety notes:
    - NEVER provides diagnosis
    - ALWAYS includes medical disclaimer
    - Emergency symptoms trigger immediate ER recommendation
    """
    app_state["request_count"] += 1
    
    log.info(
        "triage_assessment_request",
        symptom_count=len(request.symptoms),
    )
    
    import time
    start_time = time.time()
    
    # Create triage agent
    agent = TriageAgent(tenant.__dict__)
    
    # Perform assessment
    assessment = await agent.assess_urgency(
        symptoms=request.symptoms,
        patient_context=request.patient_context,
    )
    
    # Get department recommendation
    dept_rec = await agent.recommend_department(
        symptoms=request.symptoms,
        urgency=assessment["urgency"],
    )
    
    processing_time = (time.time() - start_time) * 1000
    
    log.info(
        "triage_assessment_complete",
        urgency=assessment["urgency"],
        confidence=assessment["confidence"],
        processing_time_ms=processing_time,
    )
    
    from models.schemas import DepartmentRecommendation
    
    return TriageResponse(
        urgency=assessment["urgency"],
        confidence=assessment["confidence"],
        routing_recommendation=assessment["routing_recommendation"],
        red_flags=assessment["red_flags"],
        disclaimer=assessment["disclaimer"],
        department_recommendation=DepartmentRecommendation(
            recommended_department=dept_rec["recommended_department"],
            alternative_departments=dept_rec["alternative_departments"],
            confidence=dept_rec["confidence"],
            rationale=dept_rec["rationale"],
        ),
        processing_time_ms=processing_time,
    )


@app.post("/api/ai/triage/department", tags=["Triage"])
async def triage_department(
    symptoms: List[str],
    urgency: str = "routine",
    tenant: TenantContext = Depends(get_current_tenant),
) -> dict:
    """Recommend appropriate department based on symptoms."""
    app_state["request_count"] += 1
    
    agent = TriageAgent(tenant.__dict__)
    result = await agent.recommend_department(symptoms, urgency)
    
    return result


# =============================================================================
# Booking Endpoints
# =============================================================================

@app.post("/api/ai/booking/slots", response_model=SlotsResponse, tags=["Booking"])
async def booking_slots(
    request: SlotsRequest,
    tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> SlotsResponse:
    """
    Find available appointment slots.
    
    Returns available time slots for the specified department and date.
    Optionally filter by specific doctor.
    """
    app_state["request_count"] += 1
    
    log.info(
        "booking_slots_request",
        department=request.department,
        date=request.date,
    )
    
    from datetime import date as dt_date
    
    try:
        parsed_date = dt_date.fromisoformat(request.date)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date format. Use ISO format (YYYY-MM-DD)."
        )
    
    agent = BookingAgent(tenant.__dict__)
    
    slots = await agent.find_available_slots(
        department=request.department,
        doctor_id=request.doctor_id,
        date=parsed_date,
        duration_minutes=request.duration_minutes,
    )
    
    log.info(
        "booking_slots_response",
        slots_found=len(slots),
    )
    
    # Convert to SlotInfo models
    from models.schemas import SlotInfo
    slot_infos = [SlotInfo(**slot) for slot in slots]
    
    return SlotsResponse(
        slots=slot_infos,
        total=len(slot_infos),
        department=request.department,
        date=request.date,
    )


@app.post("/api/ai/booking/create", response_model=BookingResponse, tags=["Booking"])
async def booking_create(
    request: BookingRequest,
    tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> BookingResponse:
    """
    Create a new appointment booking.
    
    If confirmation_required is True (default), returns a draft with 
    confirmation_token that must be confirmed via /api/ai/booking/confirm.
    
    Safety: Patient identity is verified via JWT before booking.
    """
    app_state["request_count"] += 1
    
    log.info(
        "booking_create_request",
        patient_id=request.patient_id,
        doctor_id=request.slot.doctor_id,
        confirmation_required=request.confirmation_required,
    )
    
    # Verify patient_id matches authenticated user (unless admin)
    if tenant.role != UserRole.ADMIN and request.patient_id != tenant.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Can only book appointments for yourself"
        )
    
    agent = BookingAgent(tenant.__dict__)
    
    result = await agent.book_appointment(
        patient_id=request.patient_id,
        slot=request.slot.__dict__,
        reason=request.reason,
        confirmation_required=request.confirmation_required,
    )
    
    log.info(
        "booking_create_response",
        status=result["status"],
    )
    
    return BookingResponse(**result)


@app.post("/api/ai/booking/confirm", response_model=BookingResponse, tags=["Booking"])
async def booking_confirm(
    request: ConfirmationRequest,
    tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> BookingResponse:
    """
    Confirm a pending booking.
    
    Use the confirmation_token from a previous pending booking to confirm
    or cancel the action.
    """
    app_state["request_count"] += 1
    
    log.info("booking_confirm_request", confirmed=request.confirmed)
    
    # In production, this would validate the token and execute the pending action
    # For now, return success
    if request.confirmed:
        return BookingResponse(
            status="booked",
            appointment_id="appt-confirmed-123",  # Would be from actual booking
            message="Appointment confirmed successfully!",
        )
    else:
        return BookingResponse(
            status="cancelled",
            message="Booking request cancelled.",
        )


@app.post("/api/ai/booking/cancel", tags=["Booking"])
async def booking_cancel(
    request: CancelBookingRequest,
    tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> dict:
    """
    Cancel an existing appointment.
    
    Requires ownership of the appointment or admin role.
    """
    app_state["request_count"] += 1
    
    log.info(
        "booking_cancel_request",
        appointment_id=request.appointment_id,
    )
    
    agent = BookingAgent(tenant.__dict__)
    
    result = await agent.cancel_appointment(
        appointment_id=request.appointment_id,
        reason=request.reason,
    )
    
    log.info("booking_cancelled", status=result["status"])
    
    return result


@app.post("/api/ai/booking/reschedule", tags=["Booking"])
async def booking_reschedule(
    request: RescheduleRequest,
    tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> dict:
    """
    Reschedule an existing appointment.
    
    If confirmation_required, returns a draft for confirmation.
    Otherwise, performs the reschedule immediately.
    """
    app_state["request_count"] += 1
    
    log.info(
        "booking_reschedule_request",
        appointment_id=request.appointment_id,
        new_time=request.new_slot.start_time,
    )
    
    agent = BookingAgent(tenant.__dict__)
    
    result = await agent.reschedule_appointment(
        appointment_id=request.appointment_id,
        new_slot=request.new_slot.__dict__,
        confirmation_required=request.confirmation_required,
    )
    
    return result


@app.get("/api/ai/booking/appointments", tags=["Booking"])
async def booking_list(
    patient_id: Optional[str] = None,
    status: Optional[str] = "scheduled,confirmed",
    tenant: TenantContext = Depends(get_current_tenant),
    log=Depends(get_logger),
) -> dict:
    """
    List appointments for the current patient.
    
    Patients can only view their own appointments.
    Admins can view any patient's appointments.
    """
    app_state["request_count"] += 1
    
    # Default to current user if no patient_id specified
    target_patient = patient_id or tenant.user_id
    
    # Check permissions
    if tenant.role != UserRole.ADMIN and target_patient != tenant.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Can only view your own appointments"
        )
    
    log.info("booking_list_request", patient_id=target_patient)
    
    agent = BookingAgent(tenant.__dict__)
    
    status_list = status.split(",") if status else ["scheduled", "confirmed"]
    
    appointments = await agent.get_patient_appointments(
        patient_id=target_patient,
        status=status_list,
    )
    
    return {
        "appointments": appointments,
        "total": len(appointments),
        "patient_id": target_patient,
    }


if __name__ == "__main__":
    import uvicorn
    
    settings = get_settings()
    
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower(),
    )
