"""Tests for the Booking Agent."""

import pytest
from datetime import date, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock, patch

from agents.booking import BookingAgent
from agents.base import AgentContext


@pytest.fixture
def booking_agent():
    """Create a test booking agent."""
    context = AgentContext(
        tenant_id="test-tenant",
        user_id="patient-123",
        user_role="patient",
        session_id="test-session",
        request_id="test-request",
    )
    return BookingAgent(context.__dict__)


@pytest.fixture
def mock_slot():
    """Create a mock slot for testing."""
    return {
        "slot_id": "slot-123",
        "doctor_id": "doc-456",
        "doctor_name": "Dr. Test",
        "department": "cardiology",
        "start_time": "2026-03-15T10:00:00Z",
        "end_time": "2026-03-15T10:30:00Z",
        "duration_minutes": 30,
        "date": "2026-03-15",
    }


@pytest.mark.asyncio
async def test_find_slots_returns_list(booking_agent):
    """Test slot search returns a list."""
    slots = await booking_agent.find_available_slots(
        department="cardiology",
        date=date(2026, 3, 15)
    )
    
    assert isinstance(slots, list)


@pytest.mark.asyncio
async def test_find_slots_has_required_fields(booking_agent):
    """Test slots have all required fields."""
    slots = await booking_agent.find_available_slots(
        department="cardiology",
        date=date(2026, 3, 15)
    )
    
    if slots:
        slot = slots[0]
        assert "slot_id" in slot
        assert "doctor_id" in slot
        assert "start_time" in slot
        assert "department" in slot


@pytest.mark.asyncio
async def test_booking_requires_confirmation(booking_agent, mock_slot):
    """Test that bookings require confirmation by default."""
    result = await booking_agent.book_appointment(
        patient_id="patient-1",
        slot=mock_slot,
        reason="Annual checkup",
        confirmation_required=True
    )
    
    assert result["status"] == "pending_confirmation"
    assert "confirmation_token" in result
    assert "draft" in result


@pytest.mark.asyncio
async def test_booking_without_confirmation(booking_agent, mock_slot):
    """Test direct booking when confirmation not required."""
    # Mock the appointments client
    booking_agent.appointments_client = MagicMock()
    booking_agent.appointments_client.create_appointment = AsyncMock(return_value={
        "id": "appt-123",
        "status": "scheduled",
    })
    
    result = await booking_agent.book_appointment(
        patient_id="patient-1",
        slot=mock_slot,
        reason="Annual checkup",
        confirmation_required=False
    )
    
    assert result["status"] == "booked"
    assert "appointment_id" in result


@pytest.mark.asyncio
async def test_booking_validates_patient_id(booking_agent, mock_slot):
    """Test booking validates patient ID."""
    with pytest.raises(ValueError, match="Patient ID is required"):
        await booking_agent.book_appointment(
            patient_id="",
            slot=mock_slot,
            reason="Annual checkup",
        )


@pytest.mark.asyncio
async def test_booking_validates_reason_length(booking_agent, mock_slot):
    """Test booking validates reason length."""
    with pytest.raises(ValueError, match="at least 5 characters"):
        await booking_agent.book_appointment(
            patient_id="patient-1",
            slot=mock_slot,
            reason="Hi",
        )


@pytest.mark.asyncio
async def test_booking_validates_slot(booking_agent):
    """Test booking validates slot."""
    with pytest.raises(ValueError, match="Valid slot"):
        await booking_agent.book_appointment(
            patient_id="patient-1",
            slot={},
            reason="Annual checkup",
        )


@pytest.mark.asyncio
async def test_cancel_appointment(booking_agent):
    """Test appointment cancellation."""
    # Mock the appointments client
    booking_agent.appointments_client = MagicMock()
    booking_agent.appointments_client.cancel_appointment = AsyncMock(return_value={
        "status": "cancelled",
    })
    
    result = await booking_agent.cancel_appointment(
        appointment_id="appt-123",
        reason="Schedule conflict"
    )
    
    assert result["status"] == "cancelled"
    assert result["appointment_id"] == "appt-123"


@pytest.mark.asyncio
async def test_cancel_appointment_validates_id(booking_agent):
    """Test cancellation validates appointment ID."""
    with pytest.raises(ValueError, match="Appointment ID is required"):
        await booking_agent.cancel_appointment(
            appointment_id="",
            reason="Schedule conflict"
        )


@pytest.mark.asyncio
async def test_reschedule_requires_confirmation(booking_agent, mock_slot):
    """Test rescheduling requires confirmation by default."""
    result = await booking_agent.reschedule_appointment(
        appointment_id="appt-123",
        new_slot=mock_slot,
        confirmation_required=True
    )
    
    assert result["status"] == "pending_confirmation"
    assert "confirmation_token" in result


@pytest.mark.asyncio
async def test_intent_classification(booking_agent):
    """Test intent classification from query."""
    assert booking_agent._classify_intent("I want to book an appointment") == "book"
    assert booking_agent._classify_intent("Cancel my appointment") == "cancel"
    assert booking_agent._classify_intent("Reschedule to tomorrow") == "reschedule"
    assert booking_agent._classify_intent("What slots are available?") == "find_slots"
    assert booking_agent._classify_intent("Show my appointments") == "list"


@pytest.mark.asyncio
async def test_extract_department(booking_agent):
    """Test department extraction from query."""
    assert booking_agent._extract_department("I need a heart doctor") == "cardiology"
    assert booking_agent._extract_department("Skin rash") == "dermatology"
    assert booking_agent._extract_department("Child doctor") == "pediatrics"
    assert booking_agent._extract_department("Just a checkup") == "general_medicine"


@pytest.mark.asyncio
async def test_extract_date(booking_agent):
    """Test date extraction from query."""
    today = date.today()
    
    assert booking_agent._extract_date("today") == today
    assert booking_agent._extract_date("tomorrow") == today + timedelta(days=1)
    assert booking_agent._extract_date("next week") == today + timedelta(days=7)
    
    # Monday (weekday 0)
    monday = booking_agent._extract_date("monday")
    assert monday.weekday() == 0
    
    # Unknown dates return None
    assert booking_agent._extract_date("some random text") is None


@pytest.mark.asyncio
async def test_process_find_slots(booking_agent):
    """Test processing a find slots query."""
    response = await booking_agent.process(
        query="What slots are available for cardiology tomorrow?",
        context={"patient_id": "patient-123"}
    )
    
    assert response.success is True
    assert response.data is not None
    assert "slots" in response.data or "department" in response.data


@pytest.mark.asyncio
async def test_process_requires_patient_id(booking_agent):
    """Test processing requires patient ID."""
    response = await booking_agent.process(
        query="Book an appointment",
        context={}  # No patient_id
    )
    
    assert response.success is False
    assert "Patient ID" in response.message or "authenticate" in response.message.lower()


@pytest.mark.asyncio
async def test_process_cancel_intent(booking_agent):
    """Test processing a cancel intent."""
    response = await booking_agent.process(
        query="Cancel my appointment",
        context={"patient_id": "patient-123"}
    )
    
    assert response.success is True


@pytest.mark.asyncio
async def test_process_unknown_intent(booking_agent):
    """Test processing an unknown intent."""
    response = await booking_agent.process(
        query="Hello",
        context={"patient_id": "patient-123"}
    )
    
    assert response.success is True
    # Should provide help message
    assert "help" in response.message.lower() or "can help" in response.message.lower()


@pytest.mark.asyncio
async def test_format_slots_message(booking_agent):
    """Test slot message formatting."""
    slots = [
        {
            "slot_id": "slot-1",
            "doctor_name": "Dr. A",
            "start_time": "2026-03-15T09:00:00Z",
        },
        {
            "slot_id": "slot-2",
            "doctor_name": "Dr. B",
            "start_time": "2026-03-15T10:00:00Z",
        },
    ]
    
    message = booking_agent._format_slots_message(slots, "cardiology", date(2026, 3, 15))
    
    assert "Available" in message or "available" in message
    assert "cardiology" in message.lower()
    assert "Dr. A" in message or "Dr. B" in message


@pytest.mark.asyncio
async def test_format_slots_message_empty(booking_agent):
    """Test slot message formatting when no slots available."""
    message = booking_agent._format_slots_message([], "cardiology", date(2026, 3, 15))
    
    assert "No available" in message or "no available" in message.lower()
    assert "different date" in message.lower() or "try" in message.lower()


@pytest.mark.asyncio
async def test_generate_mock_slots(booking_agent):
    """Test mock slot generation."""
    slots = booking_agent._generate_mock_slots(
        department="cardiology",
        doctor_id=None,
        date=date(2026, 3, 15),
        duration=30
    )
    
    assert len(slots) > 0
    # Should have slots from 9 AM to 5 PM
    assert len(slots) >= 16  # 8 hours * 2 slots per hour


@pytest.mark.asyncio
async def test_meets_duration(booking_agent):
    """Test duration checking."""
    slot_ok = {
        "start_time": "2026-03-15T09:00:00Z",
        "end_time": "2026-03-15T09:30:00Z",
    }
    slot_short = {
        "start_time": "2026-03-15T09:00:00Z",
        "end_time": "2026-03-15T09:15:00Z",
    }
    
    assert booking_agent._meets_duration(slot_ok, 30) is True
    # 15-minute slot doesn't meet 30-minute requirement
    assert booking_agent._meets_duration(slot_short, 30) is False


@pytest.mark.asyncio
async def test_extract_appointment_id(booking_agent):
    """Test appointment ID extraction."""
    # Valid UUID
    uuid_str = "550e8400-e29b-41d4-a716-446655440000"
    assert booking_agent._extract_appointment_id(f"Cancel {uuid_str}") == uuid_str
    
    # No UUID
    assert booking_agent._extract_appointment_id("Cancel appointment") is None


@pytest.mark.asyncio
async def test_booking_success_rate():
    """Test booking success rate meets acceptance criteria (>90%)."""
    agent = BookingAgent({
        "id": "test-tenant",
        "role": "patient",
        "user_id": "patient-123",
    })
    
    # Mock successful backend calls
    agent.appointments_client = MagicMock()
    agent.appointments_client.create_appointment = AsyncMock(return_value={
        "id": "appt-123",
        "status": "scheduled",
    })
    
    mock_slot = {
        "slot_id": "slot-123",
        "doctor_id": "doc-456",
        "doctor_name": "Dr. Test",
        "department": "cardiology",
        "start_time": "2026-03-15T10:00:00Z",
        "end_time": "2026-03-15T10:30:00Z",
        "duration_minutes": 30,
    }
    
    # Test multiple bookings
    successful = 0
    total = 10
    
    for _ in range(total):
        result = await agent.book_appointment(
            patient_id="patient-123",
            slot=mock_slot,
            reason="Test appointment",
            confirmation_required=False,
        )
        if result["status"] == "booked":
            successful += 1
    
    success_rate = successful / total
    assert success_rate >= 0.90, f"Booking success rate {success_rate} below threshold 0.90"


@pytest.mark.asyncio
async def test_booking_latency_under_threshold(booking_agent, mock_slot):
    """Test that booking completes within 5 seconds."""
    import time
    
    # Mock to avoid actual HTTP calls
    booking_agent.appointments_client = MagicMock()
    booking_agent.appointments_client.create_appointment = AsyncMock(return_value={
        "id": "appt-123",
        "status": "scheduled",
    })
    
    start = time.time()
    await booking_agent.book_appointment(
        patient_id="patient-123",
        slot=mock_slot,
        reason="Test appointment",
        confirmation_required=False,
    )
    elapsed = time.time() - start
    
    # Should complete in under 5 seconds
    assert elapsed < 5.0, f"Booking took {elapsed}s, exceeds 5s threshold"


@pytest.mark.asyncio
async def test_tenant_isolation(booking_agent):
    """Test that bookings are isolated by tenant."""
    # Create agents for different tenants
    tenant1_agent = BookingAgent({
        "id": "tenant-1",
        "role": "patient",
        "user_id": "patient-1",
    })
    
    tenant2_agent = BookingAgent({
        "id": "tenant-2",
        "role": "patient",
        "user_id": "patient-2",
    })
    
    # Verify tenant IDs are different
    assert tenant1_agent.context.tenant_id != tenant2_agent.context.tenant_id
    assert tenant1_agent.appointments_client.tenant_id == "tenant-1"
    assert tenant2_agent.appointments_client.tenant_id == "tenant-2"
