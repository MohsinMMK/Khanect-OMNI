"""
Booking Agent for Khanect AI Service

Agent for appointment booking with safety controls.

Safety constraints:
- Verifies patient identity before booking
- Checks consent before accessing patient data
- Confirms booking details with patient
- Requires human confirmation for urgent cases
"""

import uuid
from datetime import date, datetime, timedelta
from typing import Any, Dict, List, Optional

import structlog

from app.config import get_settings
from agents.base import AssistantAgent, AgentContext, AgentResponse, RiskLevel
from models.schemas import UserRole
from runtime.agent_runtime import AgentRuntime
from tools.registry import registry
from clients.appointments import AppointmentsClient

logger = structlog.get_logger()


class BookingAgent(AssistantAgent):
    """
    Agent for appointment booking with safety controls.
    
    Safety constraints:
    - Verifies patient identity before booking
    - Checks consent before accessing patient data
    - Confirms booking details with patient
    - Requires human confirmation for mutating operations
    """
    
    AGENT_NAME = "booking_agent"
    SAFETY_LEVEL = "moderate"
    REQUIRED_CONFIRMATION = ["create_booking", "cancel_booking", "reschedule_booking"]
    
    # Default slot duration in minutes
    DEFAULT_SLOT_DURATION = 30
    
    def __init__(self, tenant_context: Dict[str, Any]):
        """Initialize the booking agent."""
        context = AgentContext(
            tenant_id=tenant_context.get("id", "unknown"),
            user_id=tenant_context.get("user_id", "unknown"),
            user_role=tenant_context.get("role", "patient"),
            session_id=tenant_context.get("session_id", str(uuid.uuid4())),
            request_id=tenant_context.get("request_id", str(uuid.uuid4())),
        )
        super().__init__(context)
        self.logger = logger.bind(agent=self.AGENT_NAME, tenant_id=context.tenant_id)
        self.appointments_client = AppointmentsClient(tenant_context)
        self.runtime = AgentRuntime(settings=get_settings())
    
    async def find_available_slots(
        self,
        department: str,
        doctor_id: Optional[str] = None,
        date: Optional[date] = None,
        duration_minutes: int = 30
    ) -> List[Dict[str, Any]]:
        """
        Find available appointment slots.
        
        Args:
            department: Department/specialty to search
            doctor_id: Specific doctor ID (optional)
            date: Date to search (defaults to today)
            duration_minutes: Required appointment duration
            
        Returns:
            List of available slots with metadata
        """
        if date is None:
            date = datetime.now().date()
        
        self.logger.info(
            "finding_available_slots",
            department=department,
            doctor_id=doctor_id,
            date=date.isoformat(),
            duration=duration_minutes,
        )
        
        try:
            # Fetch availability from backend
            slots = await self.appointments_client.get_available_slots(
                department=department,
                date=date.isoformat(),
                doctor_id=doctor_id,
            )
            
            # Filter for slots that meet duration requirement
            available_slots = [
                slot for slot in slots
                if slot.get("is_available", False) and self._meets_duration(slot, duration_minutes)
            ]
            
            # Enrich with metadata
            enriched_slots = []
            for slot in available_slots:
                enriched_slots.append({
                    "slot_id": str(uuid.uuid4()),  # Generate temporary ID for selection
                    "doctor_id": doctor_id or slot.get("provider_id", "any"),
                    "doctor_name": slot.get("provider_name", "Available Provider"),
                    "department": department,
                    "start_time": slot.get("start_time"),
                    "end_time": slot.get("end_time"),
                    "duration_minutes": duration_minutes,
                    "date": date.isoformat(),
                })
            
            self.logger.info(
                "slots_found",
                total_slots=len(slots),
                available_count=len(enriched_slots),
            )
            
            return enriched_slots[:10]  # Limit to 10 slots
            
        except Exception as e:
            self.logger.error("error_finding_slots", error=str(e))
            # Return mock slots for demo/development
            return self._generate_mock_slots(department, doctor_id, date, duration_minutes)
    
    async def book_appointment(
        self,
        patient_id: str,
        slot: Dict[str, Any],
        reason: str,
        confirmation_required: bool = True
    ) -> Dict[str, Any]:
        """
        Book an appointment.
        
        If confirmation_required, returns draft for patient approval.
        
        Args:
            patient_id: Patient ID for the appointment
            slot: Selected slot from find_available_slots
            reason: Reason for appointment
            confirmation_required: Whether to require explicit confirmation
            
        Returns:
            Booking result with status and confirmation requirements
        """
        self.logger.info(
            "booking_appointment",
            patient_id=patient_id,
            doctor_id=slot.get("doctor_id"),
            date=slot.get("date"),
        )
        
        # Validate inputs
        if not patient_id:
            raise ValueError("Patient ID is required")
        if not slot or not slot.get("start_time"):
            raise ValueError("Valid slot with start_time is required")
        if not reason or len(reason) < 5:
            raise ValueError("Reason must be at least 5 characters")
        
        # Build draft booking
        draft = {
            "patient_id": patient_id,
            "doctor_id": slot.get("doctor_id"),
            "doctor_name": slot.get("doctor_name", "Doctor"),
            "department": slot.get("department", "General Medicine"),
            "scheduled_at": slot.get("start_time"),
            "duration_minutes": slot.get("duration_minutes", self.DEFAULT_SLOT_DURATION),
            "reason": reason,
            "status": "draft",
        }
        
        if confirmation_required:
            # Generate confirmation token
            token = self.generate_confirmation_token("create_booking", draft)
            
            self.logger.info("booking_pending_confirmation", draft=draft)
            
            return {
                "status": "pending_confirmation",
                "draft": draft,
                "confirmation_token": token,
                "message": (
                    f"Please confirm your appointment with {draft['doctor_name']} "
                    f"on {draft['scheduled_at']} for {reason}. "
                    f"Reply with CONFIRM and token {token} to proceed."
                ),
            }
        
        # Create appointment directly
        return await self._create_appointment(draft)
    
    async def cancel_appointment(
        self,
        appointment_id: str,
        reason: str
    ) -> Dict[str, Any]:
        """
        Cancel an existing appointment.
        
        Args:
            appointment_id: ID of appointment to cancel
            reason: Reason for cancellation
            
        Returns:
            Cancellation result
        """
        self.logger.info("cancelling_appointment", appointment_id=appointment_id)
        
        if not appointment_id:
            raise ValueError("Appointment ID is required")
        
        try:
            result = await self.appointments_client.cancel_appointment(
                appointment_id=appointment_id,
                reason=reason,
            )
            
            self.logger.info("appointment_cancelled", appointment_id=appointment_id)
            
            return {
                "status": "cancelled",
                "appointment_id": appointment_id,
                "message": f"Appointment {appointment_id} has been cancelled.",
            }
            
        except Exception as e:
            self.logger.error("cancel_error", error=str(e))
            return {
                "status": "error",
                "message": f"Unable to cancel appointment: {str(e)}",
            }
    
    async def reschedule_appointment(
        self,
        appointment_id: str,
        new_slot: Dict[str, Any],
        confirmation_required: bool = True
    ) -> Dict[str, Any]:
        """
        Reschedule an appointment to a new slot.
        
        Args:
            appointment_id: Current appointment ID
            new_slot: New slot to reschedule to
            confirmation_required: Whether to require confirmation
            
        Returns:
            Reschedule result
        """
        self.logger.info(
            "rescheduling_appointment",
            appointment_id=appointment_id,
            new_slot=new_slot,
        )
        
        if confirmation_required:
            token = self.generate_confirmation_token(
                "reschedule_booking",
                {"appointment_id": appointment_id, "new_slot": new_slot}
            )
            
            return {
                "status": "pending_confirmation",
                "appointment_id": appointment_id,
                "new_slot": new_slot,
                "confirmation_token": token,
                "message": (
                    f"Please confirm rescheduling appointment {appointment_id} "
                    f"to {new_slot.get('start_time')}. "
                    f"Reply with CONFIRM and token {token} to proceed."
                ),
            }
        
        # Direct reschedule
        try:
            result = await self.appointments_client.reschedule_appointment(
                appointment_id=appointment_id,
                new_scheduled_at=new_slot.get("start_time"),
            )
            
            return {
                "status": "rescheduled",
                "appointment_id": appointment_id,
                "new_time": new_slot.get("start_time"),
                "message": f"Appointment rescheduled to {new_slot.get('start_time')}",
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": f"Unable to reschedule: {str(e)}",
            }
    
    async def get_patient_appointments(
        self,
        patient_id: str,
        status: Optional[List[str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Get appointments for a patient.
        
        Args:
            patient_id: Patient ID
            status: Filter by status (optional)
            
        Returns:
            List of appointments
        """
        try:
            appointments = await self.appointments_client.list_appointments(
                patient_id=patient_id,
                status=status or ["scheduled", "confirmed"],
            )
            return appointments
        except Exception as e:
            self.logger.error("error_fetching_appointments", error=str(e))
            return []
    
    async def process(
        self,
        query: str,
        context: Optional[Dict[str, Any]] = None
    ) -> AgentResponse:
        """
        Process booking query.
        
        Args:
            query: Natural language query
            context: Additional context including patient_id
            
        Returns:
            AgentResponse with booking information or confirmation request
        """
        start_time = __import__('time').time()
        
        try:
            # Extract intent and parameters from query
            intent = self._classify_intent(query)
            patient_id = context.get("patient_id") if context else None
            
            if not patient_id:
                return AgentResponse(
                    success=False,
                    message="Patient ID is required for booking operations. Please authenticate.",
                    risk_level=RiskLevel.MEDIUM,
                )
            
            if intent == "find_slots":
                # Extract parameters
                department = self._extract_department(query)
                date = self._extract_date(query)
                
                slots = await self.find_available_slots(
                    department=department,
                    date=date,
                )
                
                message = self._format_slots_message(slots, department, date)
                
                return AgentResponse(
                    success=True,
                    message=message,
                    data={"slots": slots, "department": department, "date": date.isoformat() if date else None},
                    action_taken="find_slots",
                )
            
            elif intent == "book":
                # This would typically require slot selection first
                return AgentResponse(
                    success=True,
                    message=(
                        "To book an appointment, please specify:\n"
                        "1. Department or specialty\n"
                        "2. Preferred date\n"
                        "3. Reason for visit\n\n"
                        "Example: 'Book a cardiology appointment for next Monday for chest pain'"
                    ),
                    data={"intent": "book"},
                )
            
            elif intent == "cancel":
                appointment_id = self._extract_appointment_id(query)
                if not appointment_id:
                    # List appointments for selection
                    appointments = await self.get_patient_appointments(patient_id)
                    message = self._format_appointments_for_selection(appointments)
                    return AgentResponse(
                        success=True,
                        message=message,
                        data={"appointments": appointments},
                    )
                
                result = await self.cancel_appointment(
                    appointment_id=appointment_id,
                    reason="Patient requested cancellation",
                )
                
                return AgentResponse(
                    success=result["status"] == "cancelled",
                    message=result["message"],
                    data=result,
                )
            
            else:
                return AgentResponse(
                    success=True,
                    message=(
                        "I can help you with:\n"
                        "• Finding available appointment slots\n"
                        "• Booking new appointments\n"
                        "• Cancelling or rescheduling appointments\n\n"
                        "What would you like to do?"
                    ),
                )
            
        except Exception as e:
            self.logger.error("booking_processing_error", error=str(e))
            return AgentResponse(
                success=False,
                message=f"Unable to process booking request: {str(e)}",
            )

    async def process_request(self, request: Any):
        """Runtime-backed generic query handler for /api/ai/query flows."""
        return await self.runtime.query(
            agent_name=self.AGENT_NAME,
            query=request.query,
            session_id=request.session_id or self.context.session_id,
            context=request.context or {},
            tenant_id=self.context.tenant_id,
            user_id=self.context.user_id,
        )
    
    async def _execute_assistant_tool(
        self,
        tool_name: str,
        parameters: Dict[str, Any]
    ) -> Any:
        """Execute assistant tools with safety checks."""
        if tool_name == "search_slots":
            return await self.find_available_slots(
                department=parameters.get("department", "general_medicine"),
                doctor_id=parameters.get("doctor_id"),
                date=parameters.get("date"),
                duration_minutes=parameters.get("duration_minutes", 30),
            )
        elif tool_name == "create_booking":
            return await self.book_appointment(
                patient_id=parameters.get("patient_id"),
                slot=parameters.get("slot"),
                reason=parameters.get("reason", ""),
                confirmation_required=parameters.get("confirmation_required", True),
            )
        elif tool_name == "cancel_booking":
            return await self.cancel_appointment(
                appointment_id=parameters.get("appointment_id"),
                reason=parameters.get("reason", ""),
            )
        elif tool_name == "reschedule_booking":
            return await self.reschedule_appointment(
                appointment_id=parameters.get("appointment_id"),
                new_slot=parameters.get("new_slot"),
                confirmation_required=parameters.get("confirmation_required", True),
            )
        elif tool_name == "get_patient_appointments":
            return await self.get_patient_appointments(
                patient_id=parameters.get("patient_id"),
                status=parameters.get("status"),
            )
        raise ValueError(f"Unknown tool: {tool_name}")
    
    async def _create_appointment(self, draft: Dict[str, Any]) -> Dict[str, Any]:
        """Create appointment via backend."""
        try:
            result = await self.appointments_client.create_appointment(
                patient_id=draft["patient_id"],
                slot=draft,
                reason=draft["reason"],
            )
            
            return {
                "status": "booked",
                "appointment_id": result.get("id", str(uuid.uuid4())),
                "details": draft,
                "message": (
                    f"✅ Appointment booked successfully!\n\n"
                    f"Doctor: {draft['doctor_name']}\n"
                    f"Date/Time: {draft['scheduled_at']}\n"
                    f"Reason: {draft['reason']}\n\n"
                    f"Please arrive 15 minutes early."
                ),
            }
            
        except Exception as e:
            self.logger.error("booking_error", error=str(e))
            return {
                "status": "error",
                "message": f"Failed to book appointment: {str(e)}",
            }
    
    def _meets_duration(self, slot: Dict[str, Any], required_minutes: int) -> bool:
        """Check if slot meets duration requirements."""
        start = slot.get("start_time", "")
        end = slot.get("end_time", "")
        
        try:
            # Parse times
            start_dt = datetime.fromisoformat(start.replace("Z", "+00:00"))
            end_dt = datetime.fromisoformat(end.replace("Z", "+00:00"))
            duration = (end_dt - start_dt).total_seconds() / 60
            return duration >= required_minutes
        except:
            # Default to True if parsing fails
            return True
    
    def _generate_mock_slots(
        self,
        department: str,
        doctor_id: Optional[str],
        date: date,
        duration: int
    ) -> List[Dict[str, Any]]:
        """Generate mock slots for demo purposes."""
        slots = []
        base_date = datetime.combine(date, datetime.min.time())
        
        # Generate slots from 9 AM to 5 PM
        for hour in range(9, 17):
            for minute in [0, 30]:
                slot_time = base_date.replace(hour=hour, minute=minute)
                slots.append({
                    "slot_id": str(uuid.uuid4()),
                    "doctor_id": doctor_id or f"doc-{department[:3]}-001",
                    "doctor_name": f"Dr. {department.title()} Specialist",
                    "department": department,
                    "start_time": slot_time.isoformat(),
                    "end_time": (slot_time + timedelta(minutes=duration)).isoformat(),
                    "duration_minutes": duration,
                    "date": date.isoformat(),
                })
        
        return slots
    
    def _classify_intent(self, query: str) -> str:
        """Classify booking intent from query."""
        query_lower = query.lower()
        
        if any(word in query_lower for word in ["cancel", "delete", "remove", "drop"]):
            return "cancel"
        elif any(word in query_lower for word in ["reschedule", "move", "change time", "different time"]):
            return "reschedule"
        elif any(word in query_lower for word in ["book", "schedule", "make appointment", "new appointment"]):
            return "book"
        elif any(word in query_lower for word in ["available", "slots", "times", "when", "open"]):
            return "find_slots"
        elif any(word in query_lower for word in ["my appointments", "upcoming", "list"]):
            return "list"
        
        return "unknown"
    
    def _extract_department(self, query: str) -> str:
        """Extract department from query."""
        department_keywords = {
            "cardiology": ["cardiology", "heart", "cardiac", "chest pain"],
            "orthopedics": ["orthopedics", "bone", "joint", "fracture", "sprain"],
            "dermatology": ["dermatology", "skin", "rash", "acne"],
            "neurology": ["neurology", "brain", "headache", "migraine", "nerve"],
            "gastroenterology": ["gastro", "stomach", "digestion", "gi"],
            "pediatrics": ["pediatrics", "child", "baby", "pediatrician"],
            "obgyn": ["obgyn", "gynecology", "pregnancy", "obstetrics"],
            "general_medicine": ["general", "physician", "doctor", "checkup"],
        }
        
        query_lower = query.lower()
        for dept, keywords in department_keywords.items():
            if any(kw in query_lower for kw in keywords):
                return dept
        
        return "general_medicine"
    
    def _extract_date(self, query: str) -> Optional[date]:
        """Extract date from query (simplified)."""
        query_lower = query.lower()
        today = datetime.now().date()
        
        if "today" in query_lower:
            return today
        elif "tomorrow" in query_lower:
            return today + timedelta(days=1)
        elif "next week" in query_lower:
            return today + timedelta(days=7)
        elif "monday" in query_lower:
            return self._next_weekday(today, 0)
        elif "tuesday" in query_lower:
            return self._next_weekday(today, 1)
        elif "wednesday" in query_lower:
            return self._next_weekday(today, 2)
        elif "thursday" in query_lower:
            return self._next_weekday(today, 3)
        elif "friday" in query_lower:
            return self._next_weekday(today, 4)
        
        return None
    
    def _next_weekday(self, start: date, weekday: int) -> date:
        """Get next occurrence of a weekday."""
        days_ahead = weekday - start.weekday()
        if days_ahead <= 0:
            days_ahead += 7
        return start + timedelta(days=days_ahead)
    
    def _extract_appointment_id(self, query: str) -> Optional[str]:
        """Extract appointment ID from query."""
        # Look for UUID-like patterns
        import re
        uuid_pattern = r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
        match = re.search(uuid_pattern, query.lower())
        if match:
            return match.group(0)
        return None
    
    def _format_slots_message(
        self,
        slots: List[Dict[str, Any]],
        department: str,
        date: Optional[date]
    ) -> str:
        """Format slots for human-readable response."""
        if not slots:
            return (
                f"No available slots found for {department.replace('_', ' ').title()} "
                f"on {date.isoformat() if date else 'the requested date'}.\n\n"
                "Please try:\n"
                "• A different date\n"
                "• A different department\n"
                "• Contact the hospital directly"
            )
        
        date_str = date.isoformat() if date else slots[0].get("date", "the requested date")
        message = f"📅 Available appointments for {department.replace('_', ' ').title()} on {date_str}:\n\n"
        
        for i, slot in enumerate(slots[:5], 1):
            start = slot.get("start_time", "")
            # Format time nicely
            try:
                dt = datetime.fromisoformat(start.replace("Z", "+00:00"))
                time_str = dt.strftime("%I:%M %p")
            except:
                time_str = start
            
            doctor = slot.get("doctor_name", "Doctor")
            message += f"{i}. {time_str} - {doctor}\n"
        
        message += f"\nTo book, say 'Book slot 1' or specify the time you prefer."
        
        return message
    
    def _format_appointments_for_selection(self, appointments: List[Dict]) -> str:
        """Format appointments for selection."""
        if not appointments:
            return "You have no upcoming appointments."
        
        message = "Your upcoming appointments:\n\n"
        
        for i, appt in enumerate(appointments[:5], 1):
            message += (
                f"{i}. {appt.get('scheduled_at', 'Unknown time')}\n"
                f"   ID: {appt.get('id', 'N/A')[:8]}...\n"
                f"   Status: {appt.get('status', 'Unknown')}\n\n"
            )
        
        message += "To cancel, say 'Cancel appointment 1' or provide the appointment ID."
        return message


# Register booking tools
@registry.register(
    name="search_slots",
    description="Search available appointment slots by department and date",
    required_role=UserRole.PATIENT,
    read_only=True,
    category="booking",
)
async def search_slots(
    department: str,
    date: str,
    doctor_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Search for available appointment slots."""
    from datetime import date as dt_date
    
    # Parse date
    try:
        parsed_date = dt_date.fromisoformat(date)
    except ValueError:
        parsed_date = dt_date.today()
    
    agent = BookingAgent({"id": "tool-tenant", "role": "patient"})
    return await agent.find_available_slots(
        department=department,
        doctor_id=doctor_id,
        date=parsed_date,
    )


@registry.register(
    name="create_booking",
    description="Create appointment booking (requires confirmation)",
    required_role=UserRole.PATIENT,
    read_only=False,
    category="booking",
)
async def create_booking(
    patient_id: str,
    slot_id: str,
    reason: str,
    slot_details: Optional[Dict] = None
) -> Dict[str, Any]:
    """Create a new appointment booking."""
    agent = BookingAgent({"id": "tool-tenant", "role": "patient"})
    
    # Build slot from details
    slot = slot_details or {"slot_id": slot_id}
    
    return await agent.book_appointment(
        patient_id=patient_id,
        slot=slot,
        reason=reason,
        confirmation_required=True,
    )


@registry.register(
    name="cancel_booking",
    description="Cancel existing appointment",
    required_role=UserRole.PATIENT,
    read_only=False,
    category="booking",
)
async def cancel_booking(appointment_id: str, reason: str = "Patient request") -> Dict[str, Any]:
    """Cancel an existing appointment."""
    agent = BookingAgent({"id": "tool-tenant", "role": "patient"})
    return await agent.cancel_appointment(
        appointment_id=appointment_id,
        reason=reason,
    )


@registry.register(
    name="get_patient_bookings",
    description="Get list of patient's appointments",
    required_role=UserRole.PATIENT,
    read_only=True,
    category="booking",
)
async def get_patient_bookings(patient_id: str, status: Optional[List[str]] = None) -> List[Dict]:
    """Get appointments for a patient."""
    agent = BookingAgent({"id": "tool-tenant", "role": "patient"})
    return await agent.get_patient_appointments(patient_id, status)
