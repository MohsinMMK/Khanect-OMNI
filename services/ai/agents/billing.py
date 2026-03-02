"""
Billing Copilot Agent for Khanect
Phase 21 Implementation: Billing Agent

Provides AI-powered assistance for billing queries including:
- Invoice status and details
- Payment tracking
- Insurance claim status
- GST calculations
- Billing history summaries
"""

from typing import Any, Dict, List, Optional
from datetime import datetime, timedelta
import json

from app.config import get_settings
from runtime.agent_runtime import AgentRuntime
from .base import (
    BaseAgent, AgentContext, AgentResponse, AgentRole, SafetyLevel,
    RiskLevel, ConfirmationRequiredException
)


class BillingAgent(BaseAgent):
    """
    Copilot for billing queries and tasks.
    
    Role: ASSISTANT
    - Can query billing information
    - Can explain invoices and payments
    - Can check insurance claim status
    - Can calculate GST estimates
    - Requires confirmation for: refunds, adjustments, invoice modifications
    """
    
    AGENT_NAME = "billing_copilot"
    AGENT_ROLE = AgentRole.ASSISTANT
    SAFETY_LEVEL = SafetyLevel.MODERATE
    
    # Actions that always require human confirmation
    REQUIRED_CONFIRMATION = [
        "process_refund",
        "adjust_invoice",
        "write_off_balance",
        "modify_insurance_claim",
        "delete_invoice",
    ]
    
    def __init__(self, context: AgentContext):
        super().__init__(context)
        self._billing_client = None  # Initialize with billing service client
        self._cache = {}  # Simple cache for repeated queries
        self.runtime = AgentRuntime(settings=get_settings())
        
    async def process(self, query: str, **kwargs) -> AgentResponse:
        """
        Process a billing-related query.
        
        Examples:
        - "Show invoice INV-12345"
        - "What is the payment status for patient P-67890?"
        - "Explain the GST on invoice INV-54321"
        - "List pending insurance claims"
        """
        import time
        start_time = time.time()
        
        try:
            # Parse intent from query
            intent = self._parse_intent(query)
            
            if intent["action"] == "query_invoice":
                result = await self.query_invoice(intent.get("invoice_id"))
            elif intent["action"] == "check_payment_status":
                result = await self.check_payment_status(
                    intent.get("patient_id"),
                    intent.get("invoice_id")
                )
            elif intent["action"] == "explain_insurance_claim":
                result = await self.explain_insurance_claim(intent.get("claim_id"))
            elif intent["action"] == "list_pending_payments":
                result = await self.list_pending_payments(intent.get("patient_id"))
            elif intent["action"] == "calculate_gst":
                result = await self.calculate_gst_breakdown(intent.get("invoice_id"))
            elif intent["action"] == "summarize_billing_history":
                result = await self.summarize_billing_history(
                    intent.get("patient_id"),
                    intent.get("period", "last_6_months")
                )
            elif intent["action"] == "process_refund":
                # High-risk: requires confirmation
                result = await self._request_refund_confirmation(
                    intent.get("invoice_id"),
                    intent.get("amount")
                )
            else:
                result = self.create_error_response(
                    "I'm not sure how to help with that billing query. "
                    "Try asking about invoices, payments, insurance claims, or GST."
                )
            
            result.processing_time_ms = (time.time() - start_time) * 1000
            return result
            
        except ConfirmationRequiredException as e:
            return self.create_confirmation_response(
                str(e),
                e.token,
                e.action,
                RiskLevel.HIGH
            )
        except Exception as e:
            return self.create_error_response(
                f"An error occurred while processing your billing query: {str(e)}"
            )
    
    async def query_invoice(self, invoice_id: str) -> AgentResponse:
        """
        Retrieve and explain invoice details.
        
        Args:
            invoice_id: The invoice identifier
            
        Returns:
            AgentResponse with invoice details
        """
        if not invoice_id:
            return self.create_error_response("Please provide an invoice ID")
        
        # Query billing service (mock implementation)
        invoice = await self._fetch_invoice(invoice_id)
        
        if not invoice:
            return self.create_error_response(f"Invoice {invoice_id} not found")
        
        # Format response
        message = self._format_invoice_summary(invoice)
        
        return self.create_success_response(
            message=message,
            data={
                "invoice_id": invoice_id,
                "status": invoice["status"],
                "total_amount": invoice["total_amount"],
                "paid_amount": invoice["paid_amount"],
                "balance": invoice["total_amount"] - invoice["paid_amount"],
                "due_date": invoice["due_date"],
                "items": invoice["items"],
            },
            action_taken="retrieved_invoice"
        )
    
    async def check_payment_status(self, patient_id: Optional[str] = None, 
                                    invoice_id: Optional[str] = None) -> AgentResponse:
        """
        Check payment status for a patient or specific invoice.
        
        Args:
            patient_id: Patient identifier (optional if invoice_id provided)
            invoice_id: Invoice identifier (optional if patient_id provided)
            
        Returns:
            AgentResponse with payment status
        """
        if not patient_id and not invoice_id:
            return self.create_error_response(
                "Please provide either a patient ID or invoice ID"
            )
        
        if invoice_id:
            # Check specific invoice
            invoice = await self._fetch_invoice(invoice_id)
            if not invoice:
                return self.create_error_response(f"Invoice {invoice_id} not found")
            
            balance = invoice["total_amount"] - invoice["paid_amount"]
            
            if balance <= 0:
                message = f"Invoice {invoice_id} is fully paid. Total: {self.format_currency(invoice['total_amount'])}"
            else:
                message = (
                    f"Invoice {invoice_id} has a balance of {self.format_currency(balance)} "
                    f"(Paid: {self.format_currency(invoice['paid_amount'])}, "
                    f"Total: {self.format_currency(invoice['total_amount'])})"
                )
            
            return self.create_success_response(
                message=message,
                data={
                    "invoice_id": invoice_id,
                    "status": invoice["status"],
                    "balance": balance,
                    "payments": invoice.get("payments", []),
                },
                action_taken="checked_payment_status"
            )
        else:
            # Get all pending for patient
            pending = await self._fetch_pending_invoices(patient_id)
            total_pending = sum(inv["balance"] for inv in pending)
            
            message = (
                f"Patient has {len(pending)} pending invoice(s) "
                f"with a total balance of {self.format_currency(total_pending)}"
            )
            
            return self.create_success_response(
                message=message,
                data={
                    "patient_id": patient_id,
                    "pending_count": len(pending),
                    "total_pending": total_pending,
                    "invoices": [
                        {
                            "id": inv["id"],
                            "balance": inv["balance"],
                            "due_date": inv["due_date"],
                        }
                        for inv in pending[:5]  # Limit to 5
                    ],
                },
                action_taken="checked_patient_payments"
            )
    
    async def explain_insurance_claim(self, claim_id: str) -> AgentResponse:
        """
        Explain insurance claim status and details.
        
        Args:
            claim_id: The insurance claim identifier
            
        Returns:
            AgentResponse with claim explanation
        """
        if not claim_id:
            return self.create_error_response("Please provide a claim ID")
        
        claim = await self._fetch_insurance_claim(claim_id)
        
        if not claim:
            return self.create_error_response(f"Claim {claim_id} not found")
        
        # Create human-readable explanation
        status_explanations = {
            "pending": "The claim has been submitted and is awaiting processing by the insurance company.",
            "under_review": "The insurance company is currently reviewing the claim and verifying details.",
            "approved": "The claim has been approved. Payment will be processed according to the policy terms.",
            "partially_approved": "The claim has been partially approved. Some items may have been denied or adjusted.",
            "rejected": "The claim has been rejected. Please review the rejection reason and consider resubmission.",
            "paid": "The claim has been processed and payment has been made.",
        }
        
        status = claim["status"]
        explanation = status_explanations.get(status, f"Status: {status}")
        
        message = (
            f"Claim {claim_id} ({claim['insurance_provider']}): {explanation}\n\n"
            f"Claimed Amount: {self.format_currency(claim['claimed_amount'])}\n"
            f"Approved Amount: {self.format_currency(claim.get('approved_amount', 0))}\n"
            f"Patient Responsibility: {self.format_currency(claim.get('patient_responsibility', 0))}\n"
            f"Submitted: {self.format_date(claim['submitted_date'])}"
        )
        
        if claim.get("rejection_reason"):
            message += f"\nRejection Reason: {claim['rejection_reason']}"
        
        return self.create_success_response(
            message=message,
            data={
                "claim_id": claim_id,
                "status": status,
                "provider": claim["insurance_provider"],
                "claimed_amount": claim["claimed_amount"],
                "approved_amount": claim.get("approved_amount"),
                "timeline": claim.get("status_history", []),
            },
            action_taken="explained_insurance_claim"
        )
    
    async def list_pending_payments(self, patient_id: Optional[str] = None) -> AgentResponse:
        """List all pending payments, optionally filtered by patient."""
        
        pending = await self._fetch_all_pending_payments(patient_id)
        
        if not pending:
            message = "No pending payments found"
            if patient_id:
                message += f" for this patient"
        else:
            total = sum(p["balance"] for p in pending)
            message = (
                f"Found {len(pending)} pending payment(s) "
                f"totaling {self.format_currency(total)}"
            )
        
        return self.create_success_response(
            message=message,
            data={
                "count": len(pending),
                "total_amount": sum(p["balance"] for p in pending),
                "payments": pending[:10],  # Limit to 10
            },
            action_taken="listed_pending_payments"
        )
    
    async def calculate_gst_breakdown(self, invoice_id: str) -> AgentResponse:
        """
        Calculate and explain GST breakdown for an invoice.
        
        Args:
            invoice_id: The invoice identifier
            
        Returns:
            AgentResponse with GST breakdown
        """
        if not invoice_id:
            return self.create_error_response("Please provide an invoice ID")
        
        invoice = await self._fetch_invoice(invoice_id)
        
        if not invoice:
            return self.create_error_response(f"Invoice {invoice_id} not found")
        
        # Calculate GST
        items = invoice.get("items", [])
        breakdown = {
            "taxable_value": 0,
            "cgst": 0,
            "sgst": 0,
            "igst": 0,
            "total_gst": 0,
            "grand_total": invoice["total_amount"],
        }
        
        gst_items = []
        for item in items:
            taxable = item.get("amount", 0) / (1 + item.get("gst_rate", 0) / 100)
            gst_amount = item["amount"] - taxable
            
            breakdown["taxable_value"] += taxable
            breakdown["total_gst"] += gst_amount
            
            # Split CGST/SGST for intra-state, IGST for inter-state
            if item.get("interstate", False):
                breakdown["igst"] += gst_amount
            else:
                breakdown["cgst"] += gst_amount / 2
                breakdown["sgst"] += gst_amount / 2
            
            gst_items.append({
                "description": item["description"],
                "amount": item["amount"],
                "gst_rate": item.get("gst_rate", 0),
                "gst_amount": round(gst_amount, 2),
            })
        
        message = (
            f"GST Breakdown for Invoice {invoice_id}:\n\n"
            f"Taxable Value: {self.format_currency(breakdown['taxable_value'])}\n"
            f"CGST: {self.format_currency(breakdown['cgst'])}\n"
            f"SGST: {self.format_currency(breakdown['sgst'])}\n"
            f"IGST: {self.format_currency(breakdown['igst'])}\n"
            f"Total GST: {self.format_currency(breakdown['total_gst'])}\n"
            f"Grand Total: {self.format_currency(breakdown['grand_total'])}"
        )
        
        return self.create_success_response(
            message=message,
            data={
                "invoice_id": invoice_id,
                "breakdown": breakdown,
                "items": gst_items,
            },
            action_taken="calculated_gst_breakdown"
        )
    
    async def summarize_billing_history(self, patient_id: str, 
                                         period: str = "last_6_months") -> AgentResponse:
        """
        Summarize a patient's billing history.
        
        Args:
            patient_id: Patient identifier
            period: Time period for summary
            
        Returns:
            AgentResponse with billing summary
        """
        if not patient_id:
            return self.create_error_response("Please provide a patient ID")
        
        history = await self._fetch_billing_history(patient_id, period)
        
        total_invoiced = sum(inv["total"] for inv in history["invoices"])
        total_paid = sum(inv["paid"] for inv in history["invoices"])
        total_outstanding = total_invoiced - total_paid
        
        message = (
            f"Billing Summary for Patient (Last 6 Months):\n\n"
            f"Total Invoiced: {self.format_currency(total_invoiced)}\n"
            f"Total Paid: {self.format_currency(total_paid)}\n"
            f"Outstanding: {self.format_currency(total_outstanding)}\n"
            f"Number of Invoices: {len(history['invoices'])}\n"
            f"Insurance Claims: {history.get('claim_count', 0)}"
        )
        
        return self.create_success_response(
            message=message,
            data={
                "patient_id": patient_id,
                "period": period,
                "summary": {
                    "total_invoiced": total_invoiced,
                    "total_paid": total_paid,
                    "total_outstanding": total_outstanding,
                    "invoice_count": len(history["invoices"]),
                },
            },
            action_taken="summarized_billing_history"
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
    
    async def _request_refund_confirmation(self, invoice_id: str, 
                                            amount: Optional[float] = None) -> AgentResponse:
        """Request confirmation for a refund operation."""
        invoice = await self._fetch_invoice(invoice_id)
        
        if not invoice:
            return self.create_error_response(f"Invoice {invoice_id} not found")
        
        refund_amount = amount or (invoice["total_amount"] - invoice["paid_amount"])
        
        # This will raise ConfirmationRequiredException
        await self.execute_with_safety("process_refund", {
            "invoice_id": invoice_id,
            "amount": refund_amount,
            "reason": "Customer request",
        })
        
        # Should not reach here if confirmation required
        return self.create_success_response("Refund processed")
    
    # Helper methods
    
    def _parse_intent(self, query: str) -> Dict[str, Any]:
        """Parse user intent from natural language query."""
        query_lower = query.lower()
        intent = {"action": "unknown"}
        
        # Invoice queries
        if "invoice" in query_lower:
            import re
            match = re.search(r'inv-?\s*(\d+)', query_lower)
            if match:
                intent["invoice_id"] = f"INV-{match.group(1)}"
            
            if "gst" in query_lower or "tax" in query_lower:
                intent["action"] = "calculate_gst"
            else:
                intent["action"] = "query_invoice"
        
        # Payment queries
        elif "payment" in query_lower or "paid" in query_lower or "balance" in query_lower:
            intent["action"] = "check_payment_status"
            # Extract patient ID if present
            match = re.search(r'patient\s*(?:id)?\s*:?\s*([A-Z0-9-]+)', query_lower)
            if match:
                intent["patient_id"] = match.group(1)
        
        # Insurance queries
        elif "insurance" in query_lower or "claim" in query_lower:
            intent["action"] = "explain_insurance_claim"
            match = re.search(r'claim\s*(?:id)?\s*:?\s*([A-Z0-9-]+)', query_lower)
            if match:
                intent["claim_id"] = match.group(1)
        
        # Pending payments
        elif "pending" in query_lower:
            intent["action"] = "list_pending_payments"
        
        # History/Summary
        elif "history" in query_lower or "summary" in query_lower:
            intent["action"] = "summarize_billing_history"
        
        # Refund
        elif "refund" in query_lower:
            intent["action"] = "process_refund"
        
        return intent
    
    def _format_invoice_summary(self, invoice: Dict) -> str:
        """Format invoice details as readable text."""
        lines = [
            f"Invoice: {invoice['id']}",
            f"Status: {invoice['status'].upper()}",
            f"Date: {self.format_date(invoice['invoice_date'])}",
            f"Due Date: {self.format_date(invoice['due_date'])}",
            "",
            "Items:",
        ]
        
        for item in invoice.get("items", []):
            lines.append(f"  - {item['description']}: {self.format_currency(item['amount'])}")
        
        lines.extend([
            "",
            f"Subtotal: {self.format_currency(invoice.get('subtotal', 0))}",
            f"Tax: {self.format_currency(invoice.get('tax_amount', 0))}",
            f"Total: {self.format_currency(invoice['total_amount'])}",
            f"Paid: {self.format_currency(invoice['paid_amount'])}",
            f"Balance: {self.format_currency(invoice['total_amount'] - invoice['paid_amount'])}",
        ])
        
        return "\n".join(lines)
    
    # Mock implementations - replace with actual service calls
    
    async def _fetch_invoice(self, invoice_id: str) -> Optional[Dict]:
        """Fetch invoice from billing service."""
        # TODO: Implement actual service call
        return None
    
    async def _fetch_pending_invoices(self, patient_id: str) -> List[Dict]:
        """Fetch pending invoices for a patient."""
        # TODO: Implement actual service call
        return []
    
    async def _fetch_insurance_claim(self, claim_id: str) -> Optional[Dict]:
        """Fetch insurance claim details."""
        # TODO: Implement actual service call
        return None
    
    async def _fetch_all_pending_payments(self, patient_id: Optional[str] = None) -> List[Dict]:
        """Fetch all pending payments."""
        # TODO: Implement actual service call
        return []
    
    async def _fetch_billing_history(self, patient_id: str, period: str) -> Dict:
        """Fetch billing history for a patient."""
        # TODO: Implement actual service call
        return {"invoices": [], "claim_count": 0}
    
    async def _execute_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute billing tools."""
        # Implement tool execution
        pass
