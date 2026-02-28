"""Client for appointments backend service."""

import os
from typing import Any, Dict, List, Optional

import httpx
import structlog

from app.config import get_settings

logger = structlog.get_logger()


class AppointmentsClient:
    """Client for appointments API with tenant context."""
    
    def __init__(self, tenant_context: Dict[str, Any]):
        """
        Initialize appointments client.
        
        Args:
            tenant_context: Dictionary containing tenant info:
                - id: Tenant ID
                - slug: Tenant slug
                - token: JWT token for authentication
                - role: User role
        """
        self.tenant_id = tenant_context.get("id")
        self.tenant_slug = tenant_context.get("slug")
        self.token = tenant_context.get("token")
        self.user_role = tenant_context.get("role", "patient")
        
        # Get backend URL from settings or env
        settings = get_settings()
        self.base_url = getattr(settings, "BACKEND_URL", None) or os.getenv(
            "BACKEND_URL", 
            "http://backend:8080"
        )
        
        self.logger = logger.bind(
            client="AppointmentsClient",
            tenant_id=self.tenant_id,
        )
    
    async def get_available_slots(
        self,
        department: str,
        date: str,
        doctor_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Get available slots from backend.
        
        Args:
            department: Department/specialty
            date: Date in ISO format (YYYY-MM-DD)
            doctor_id: Optional specific doctor ID
            
        Returns:
            List of available time slots
        """
        self.logger.info(
            "fetching_available_slots",
            department=department,
            date=date,
            doctor_id=doctor_id,
        )
        
        headers = self._get_headers()
        params = {
            "department": department,
            "date": date,
        }
        if doctor_id:
            params["provider_id"] = doctor_id
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"{self.base_url}/availability/providers",
                    headers=headers,
                    params=params,
                )
                response.raise_for_status()
                
                data = response.json()
                # Handle both single and multi-provider responses
                if isinstance(data, list) and len(data) > 0:
                    slots = data[0].get("slots", [])
                elif isinstance(data, dict):
                    slots = data.get("slots", [])
                else:
                    slots = []
                
                self.logger.info(
                    "slots_fetched",
                    count=len(slots),
                )
                
                return slots
                
        except httpx.HTTPStatusError as e:
            self.logger.error(
                "http_error_fetching_slots",
                status_code=e.response.status_code,
                error=str(e),
            )
            raise
        except Exception as e:
            self.logger.error("error_fetching_slots", error=str(e))
            raise
    
    async def create_appointment(
        self,
        patient_id: str,
        slot: Dict[str, Any],
        reason: str,
        notes: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Create appointment via backend.
        
        Args:
            patient_id: Patient ID
            slot: Selected slot with doctor_id, start_time, etc.
            reason: Reason for appointment
            notes: Optional additional notes
            
        Returns:
            Created appointment data
        """
        self.logger.info(
            "creating_appointment",
            patient_id=patient_id,
            doctor_id=slot.get("doctor_id"),
        )
        
        headers = self._get_headers()
        
        # Build request payload
        payload = {
            "patient_id": patient_id,
            "provider_id": slot.get("doctor_id"),
            "scheduled_at": slot.get("start_time"),
            "duration_minutes": slot.get("duration_minutes", 30),
            "reason": reason,
        }
        
        if notes:
            payload["notes"] = notes
        if slot.get("department"):
            payload["department_id"] = slot.get("department")
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/appointments",
                    headers=headers,
                    json=payload,
                )
                response.raise_for_status()
                
                result = response.json()
                self.logger.info(
                    "appointment_created",
                    appointment_id=result.get("id"),
                )
                
                return result
                
        except httpx.HTTPStatusError as e:
            self.logger.error(
                "http_error_creating_appointment",
                status_code=e.response.status_code,
                error=str(e),
            )
            raise
        except Exception as e:
            self.logger.error("error_creating_appointment", error=str(e))
            raise
    
    async def cancel_appointment(
        self,
        appointment_id: str,
        reason: str = "Patient request",
    ) -> Dict[str, Any]:
        """
        Cancel appointment via backend.
        
        Args:
            appointment_id: Appointment ID to cancel
            reason: Reason for cancellation
            
        Returns:
            Cancellation result
        """
        self.logger.info(
            "cancelling_appointment",
            appointment_id=appointment_id,
        )
        
        headers = self._get_headers()
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                # Use DELETE endpoint
                response = await client.delete(
                    f"{self.base_url}/appointments/{appointment_id}",
                    headers=headers,
                )
                response.raise_for_status()
                
                self.logger.info(
                    "appointment_cancelled",
                    appointment_id=appointment_id,
                )
                
                return {"status": "cancelled", "appointment_id": appointment_id}
                
        except httpx.HTTPStatusError as e:
            self.logger.error(
                "http_error_cancelling_appointment",
                status_code=e.response.status_code,
                error=str(e),
            )
            raise
        except Exception as e:
            self.logger.error("error_cancelling_appointment", error=str(e))
            raise
    
    async def reschedule_appointment(
        self,
        appointment_id: str,
        new_scheduled_at: str,
    ) -> Dict[str, Any]:
        """
        Reschedule appointment via backend.
        
        Args:
            appointment_id: Appointment ID to reschedule
            new_scheduled_at: New scheduled time (ISO format)
            
        Returns:
            Updated appointment data
        """
        self.logger.info(
            "rescheduling_appointment",
            appointment_id=appointment_id,
            new_time=new_scheduled_at,
        )
        
        headers = self._get_headers()
        
        payload = {
            "scheduled_at": new_scheduled_at,
        }
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.patch(
                    f"{self.base_url}/appointments/{appointment_id}",
                    headers=headers,
                    json=payload,
                )
                response.raise_for_status()
                
                result = response.json()
                self.logger.info(
                    "appointment_rescheduled",
                    appointment_id=appointment_id,
                )
                
                return result
                
        except httpx.HTTPStatusError as e:
            self.logger.error(
                "http_error_rescheduling_appointment",
                status_code=e.response.status_code,
                error=str(e),
            )
            raise
        except Exception as e:
            self.logger.error("error_rescheduling_appointment", error=str(e))
            raise
    
    async def get_appointment(self, appointment_id: str) -> Dict[str, Any]:
        """
        Get appointment details.
        
        Args:
            appointment_id: Appointment ID
            
        Returns:
            Appointment data
        """
        headers = self._get_headers()
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"{self.base_url}/appointments/{appointment_id}",
                    headers=headers,
                )
                response.raise_for_status()
                return response.json()
                
        except Exception as e:
            self.logger.error("error_fetching_appointment", error=str(e))
            raise
    
    async def list_appointments(
        self,
        patient_id: Optional[str] = None,
        provider_id: Optional[str] = None,
        status: Optional[List[str]] = None,
        from_date: Optional[str] = None,
        to_date: Optional[str] = None,
        limit: int = 50,
    ) -> List[Dict[str, Any]]:
        """
        List appointments with filters.
        
        Args:
            patient_id: Filter by patient
            provider_id: Filter by provider
            status: Filter by status list
            from_date: Start date filter
            to_date: End date filter
            limit: Maximum results
            
        Returns:
            List of appointments
        """
        headers = self._get_headers()
        
        params = {"limit": limit}
        if patient_id:
            params["patient_id"] = patient_id
        if provider_id:
            params["provider_id"] = provider_id
        if status:
            params["status"] = status
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"{self.base_url}/appointments",
                    headers=headers,
                    params=params,
                )
                response.raise_for_status()
                
                data = response.json()
                appointments = data.get("data", []) if isinstance(data, dict) else data
                
                self.logger.info(
                    "appointments_listed",
                    count=len(appointments),
                )
                
                return appointments
                
        except Exception as e:
            self.logger.error("error_listing_appointments", error=str(e))
            raise
    
    def _get_headers(self) -> Dict[str, str]:
        """Build request headers with authentication."""
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        
        if self.tenant_id:
            headers["X-Tenant-ID"] = self.tenant_id
        
        return headers
