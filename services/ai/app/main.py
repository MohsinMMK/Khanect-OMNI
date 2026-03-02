"""
Khanect AI Service - FastAPI Application

Multi-tenant AI service for Khanect Omni Health platform.
Provides AI agent capabilities with tenant isolation and safety guardrails.
"""

import time
from contextlib import asynccontextmanager
from datetime import datetime
from typing import AsyncGenerator, List, Optional

import structlog
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

from agents.base import AgnoAgent, BaseAgent, EchoAgent
from agents.billing import BillingAgent
from agents.triage import TriageAgent
from agents.booking import BookingAgent
from agents.clinical import ClinicalAgent
from agents.compliance import ComplianceAgent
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
from integrations.retell import (
    RetellEventDeduplicator,
    RetellWebhookVerifier,
    dispatch_booking_confirmation_to_web,
    map_retell_event_to_booking_action,
)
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
from tools.bootstrap import bootstrap_domain_tools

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
    "retell_deduplicator": RetellEventDeduplicator(),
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
    
    # Register domain tools (idempotent bootstrap)
    bootstrap_domain_tools()
    
    yield
    
    # Shutdown
    uptime = time.time() - app_state["start_time"]
    logger.info(
        "application_shutdown",
        uptime_seconds=round(uptime, 2),
        total_requests=app_state["request_count"],
        total_errors=app_state["error_count"],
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
        ).model_dump(mode="json"),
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
        ).model_dump(mode="json"),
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
    current_tenant: Optional[TenantContext] = Depends(optional_tenant),
    log=Depends(get_logger),
) -> AgentQueryResponse:
    """
    Query the AI agent.
    
    Processes a natural language query and returns an AI-generated response.
    Supports tool calling and maintains conversation context via session_id.
    """
    app_state["request_count"] += 1
    if current_tenant is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Authentication required",
        )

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
        agent_name=response.agent_name,
        provider=response.provider,
        trace_id=response.trace_id,
    )
    
    return response


@app.post("/api/ai/query/stream", tags=["Agent"])
async def query_agent_stream(
    request: AgentQueryRequest,
    current_tenant: Optional[TenantContext] = Depends(optional_tenant),
    log=Depends(get_logger),
) -> StreamingResponse:
    """
    Query the AI agent with streaming response.
    
    Streams response chunks as they are generated.
    """
    app_state["request_count"] += 1
    if current_tenant is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Authentication required",
        )

    log.info("agent_stream_query_received", query_length=len(request.query))
    
    # Create agent instance
    if get_settings().DEBUG:
        agent: BaseAgent = EchoAgent(
            tenant_context=current_tenant,
            session_id=request.session_id,
        )
    else:
        target_agent_name = (request.context or {}).get("agent_name", "agno_agent")
        context_payload = {
            "id": current_tenant.id,
            "slug": current_tenant.slug,
            "role": current_tenant.role.value,
            "user_id": current_tenant.user_id,
            "session_id": request.session_id,
            "request_id": getattr(log, "correlation_id", "api-query"),
        }

        if target_agent_name in {"triage", "triage_agent"}:
            agent = TriageAgent(context_payload)
        elif target_agent_name in {"booking", "booking_agent"}:
            agent = BookingAgent(context_payload)
        elif target_agent_name in {"billing", "billing_copilot"}:
            from agents.base import AgentContext

            agent = BillingAgent(AgentContext(**{
                "tenant_id": context_payload["id"],
                "user_id": context_payload["user_id"] or "unknown",
                "user_role": context_payload["role"],
                "session_id": context_payload["session_id"] or "api-session",
                "request_id": context_payload["request_id"],
            }))
        elif target_agent_name in {"clinical", "clinical_copilot"}:
            from agents.base import AgentContext

            agent = ClinicalAgent(AgentContext(**{
                "tenant_id": context_payload["id"],
                "user_id": context_payload["user_id"] or "unknown",
                "user_role": context_payload["role"],
                "session_id": context_payload["session_id"] or "api-session",
                "request_id": context_payload["request_id"],
            }))
        elif target_agent_name in {"compliance", "compliance_copilot"}:
            from agents.base import AgentContext

            agent = ComplianceAgent(AgentContext(**{
                "tenant_id": context_payload["id"],
                "user_id": context_payload["user_id"] or "unknown",
                "user_role": context_payload["role"],
                "session_id": context_payload["session_id"] or "api-session",
                "request_id": context_payload["request_id"],
            }))
        else:
            agent = AgnoAgent(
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


@app.post("/api/ai/booking/retell-webhook", tags=["Booking"])
async def booking_retell_webhook(
    request: Request,
    tenant: Optional[TenantContext] = Depends(optional_tenant),
) -> dict:
    """
    Retell webhook endpoint for voice/omni-channel booking events.

    Validates signature, blocks replayed event IDs, maps intent, and
    bridges successful booking confirmations to the internal web endpoint.
    """
    app_state["request_count"] += 1
    settings = get_settings()

    payload_bytes = await request.body()
    signature = request.headers.get("x-retell-signature")

    if settings.RETELL_WEBHOOK_SECRET:
        verifier = RetellWebhookVerifier(settings.RETELL_WEBHOOK_SECRET)
        if not verifier.verify(payload=payload_bytes, signature=signature):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Retell webhook signature",
            )

    try:
        event_payload = await request.json()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid JSON payload",
        )

    mapped = map_retell_event_to_booking_action(event_payload)
    event_id = mapped.get("event_id")
    if event_id:
        deduplicator: RetellEventDeduplicator = app_state["retell_deduplicator"]
        if deduplicator.seen_or_mark(event_id):
            return {"status": "ignored", "reason": "duplicate_event", "event_id": event_id}

    tenant_context = {
        "id": mapped.get("tenant_id") or (tenant.id if tenant else "retell-tenant"),
        "slug": tenant.slug if tenant else mapped.get("tenant_slug", "retell"),
        "role": tenant.role.value if tenant else "patient",
        "user_id": mapped.get("patient_id") or (tenant.user_id if tenant else "retell-user"),
    }
    agent = BookingAgent(tenant_context)

    action = mapped.get("action", "query")
    action_result: dict
    if action == "book":
        from datetime import date as dt_date

        try:
            booking_date = (
                dt_date.fromisoformat(mapped["date"])
                if mapped.get("date")
                else dt_date.today()
            )
        except ValueError:
            booking_date = dt_date.today()

        slots = await agent.find_available_slots(
            department=mapped.get("department", "general_medicine"),
            date=booking_date,
        )
        selected_slot = slots[0] if slots else {}
        action_result = await agent.book_appointment(
            patient_id=mapped.get("patient_id") or tenant_context["user_id"],
            slot=selected_slot,
            reason=f"Retell voice booking ({mapped.get('language', 'en')})",
            confirmation_required=False,
        )
    elif action == "cancel":
        appointment_id = event_payload.get("data", {}).get("appointment_id")
        if not appointment_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="appointment_id is required for cancel action",
            )
        action_result = await agent.cancel_appointment(
            appointment_id=appointment_id,
            reason="Retell cancellation request",
        )
    elif action == "reschedule":
        appointment_id = event_payload.get("data", {}).get("appointment_id")
        new_slot = event_payload.get("data", {}).get("new_slot") or {}
        if not appointment_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="appointment_id is required for reschedule action",
            )
        action_result = await agent.reschedule_appointment(
            appointment_id=appointment_id,
            new_slot=new_slot,
            confirmation_required=False,
        )
    else:
        response = await agent.process(
            query=event_payload.get("data", {}).get("transcript", "Booking assistance request"),
            context={"patient_id": tenant_context["user_id"]},
        )
        action_result = {"status": "processed", "message": response.message}

    bridge_payload = {
        "tenantId": tenant_context["id"],
        "initiatedBy": "ai-retell",
        "reason": "retell-booking-confirmation",
        "channels": ["whatsapp"],
    }
    bridge_result = await dispatch_booking_confirmation_to_web(
        settings=settings,
        payload=bridge_payload,
    )

    return {
        "status": "ok",
        "event_id": event_id,
        "action": action,
        "languages_supported": [lang.strip() for lang in settings.RETELL_DEFAULT_LANGUAGES.split(",") if lang.strip()],
        "result": action_result,
        "bridge": bridge_result,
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
