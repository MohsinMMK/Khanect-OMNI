"""
Compliance Copilot Agent for Khanect
Phase 21 Implementation: Compliance Agent

Provides AI-powered assistance for compliance queries including:
- Consent status checks
- Audit trail queries
- Data retention policy information
- Compliance report generation
- ABDM compliance checks
- Privacy policy guidance
"""

from typing import Any, Dict, List, Optional
from datetime import datetime, timedelta

from app.config import get_settings
from runtime.agent_runtime import AgentRuntime
from .base import (
    ReadOnlyAgent, AgentContext, AgentResponse, AgentRole, SafetyLevel,
    RiskLevel
)


class ComplianceAgent(ReadOnlyAgent):
    """
    Copilot for compliance and audit queries.
    
    Role: READ_ONLY
    - Can query consent status
    - Can retrieve audit events
    - Can explain policies
    - Can generate compliance reports
    - Can check data retention status
    - CANNOT modify consent
    - CANNOT delete audit records
    - CANNOT bypass compliance controls
    
    This agent provides information about compliance status but cannot
    make compliance decisions or override controls.
    """
    
    AGENT_NAME = "compliance_copilot"
    AGENT_ROLE = AgentRole.READ_ONLY
    SAFETY_LEVEL = SafetyLevel.STRICT
    
    # Compliance agent is strictly read-only for audit trails
    FORBIDDEN_ACTIONS = [
        "delete", "modify", "update", "create", "override",
        "bypass", "disable", "revoke", "grant"
    ]
    
    def __init__(self, context: AgentContext):
        super().__init__(context)
        self._audit_client = None  # Initialize with audit service client
        self._consent_client = None  # Initialize with consent service client
        self.runtime = AgentRuntime(settings=get_settings())
        
    async def process(self, query: str, **kwargs) -> AgentResponse:
        """
        Process a compliance-related query.
        
        Examples:
        - "Check consent status for patient P-12345"
        - "Show audit events for invoice INV-54321"
        - "Generate compliance report for last month"
        - "What is the data retention policy?"
        - "Check ABDM compliance status"
        """
        import time
        start_time = time.time()
        
        try:
            # Parse intent
            intent = self._parse_intent(query)
            
            if intent["action"] == "check_consent_status":
                result = await self.check_consent_status(
                    intent.get("patient_id"),
                    intent.get("purpose")
                )
            elif intent["action"] == "query_audit_events":
                result = await self.query_audit_events(
                    intent.get("filters", {})
                )
            elif intent["action"] == "resource_audit_trail":
                result = await self.get_resource_audit_trail(
                    intent.get("resource_type"),
                    intent.get("resource_id")
                )
            elif intent["action"] == "actor_activity":
                result = await self.get_actor_activity(
                    intent.get("actor_id"),
                    intent.get("days", 30)
                )
            elif intent["action"] == "generate_compliance_report":
                result = await self.generate_compliance_report(
                    intent.get("report_type", "general"),
                    intent.get("start_date"),
                    intent.get("end_date")
                )
            elif intent["action"] == "data_retention_status":
                result = await self.get_data_retention_status(
                    intent.get("resource_type"),
                    intent.get("resource_id")
                )
            elif intent["action"] == "explain_policy":
                result = await self.explain_policy(intent.get("policy_name"))
            elif intent["action"] == "abdm_compliance_check":
                result = await self.check_abdm_compliance(
                    intent.get("patient_id")
                )
            elif intent["action"] == "phi_access_summary":
                result = await self.get_phi_access_summary(
                    intent.get("days", 30)
                )
            elif intent["action"] == "anomaly_detection":
                result = await self.detect_access_anomalies(
                    intent.get("days", 7)
                )
            else:
                result = self.create_error_response(
                    "I'm not sure how to help with that compliance query. "
                    "Try asking about consent status, audit events, compliance reports, or policies."
                )
            
            result.processing_time_ms = (time.time() - start_time) * 1000
            return result
            
        except Exception as e:
            return self.create_error_response(
                f"An error occurred while processing your compliance query: {str(e)}"
            )
    
    async def check_consent_status(self, patient_id: str, 
                                    purpose: Optional[str] = None) -> AgentResponse:
        """
        Check consent status for a patient.
        
        Args:
            patient_id: Patient identifier
            purpose: Optional specific purpose to check
            
        Returns:
            AgentResponse with consent status
        """
        if not patient_id:
            return self.create_error_response("Patient ID is required")
        
        consent_records = await self._fetch_consent_records(patient_id, purpose)
        
        if not consent_records:
            status_message = (
                f"No active consent records found for patient {patient_id}"
                + (f" for purpose: {purpose}" if purpose else "")
            )
            return self.create_success_response(
                message=status_message,
                data={
                    "patient_id": patient_id,
                    "purpose": purpose,
                    "has_consent": False,
                    "consents": [],
                },
                action_taken="checked_consent_status"
            )
        
        lines = [
            f"CONSENT STATUS FOR PATIENT {patient_id}",
            "",
        ]
        
        active_consents = [c for c in consent_records if c.get("status") == "active"]
        expired_consents = [c for c in consent_records if c.get("status") == "expired"]
        revoked_consents = [c for c in consent_records if c.get("status") == "revoked"]
        
        lines.append(f"Active Consents: {len(active_consents)}")
        lines.append(f"Expired Consents: {len(expired_consents)}")
        lines.append(f"Revoked Consents: {len(revoked_consents)}")
        lines.append("")
        
        if active_consents:
            lines.append("ACTIVE CONSENT DETAILS:")
            for consent in active_consents:
                lines.append(f"  • Purpose: {consent.get('purpose', 'N/A')}")
                lines.append(f"    Granted: {self.format_date(consent.get('granted_date', ''))}")
                lines.append(f"    Expires: {self.format_date(consent.get('expiry_date', ''))}")
                lines.append(f"    Scope: {consent.get('scope', 'N/A')}")
                if consent.get("abdm_consent"):
                    lines.append(f"    ABDM: Yes (ID: {consent.get('abdm_consent_id', 'N/A')})")
                lines.append("")
        
        if purpose and not any(c.get("purpose") == purpose for c in active_consents):
            lines.append(f"⚠️  WARNING: No active consent for purpose '{purpose}'")
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "patient_id": patient_id,
                "purpose": purpose,
                "has_consent": len(active_consents) > 0,
                "active_count": len(active_consents),
                "expired_count": len(expired_consents),
                "revoked_count": len(revoked_consents),
                "consents": [
                    {
                        "id": c["id"],
                        "purpose": c.get("purpose"),
                        "status": c.get("status"),
                        "expiry": c.get("expiry_date"),
                    }
                    for c in consent_records
                ],
            },
            action_taken="checked_consent_status"
        )
    
    async def query_audit_events(self, filters: Dict[str, Any]) -> AgentResponse:
        """
        Query audit events with filters.
        
        Args:
            filters: Query filters (actor, resource, action, date range, etc.)
            
        Returns:
            AgentResponse with audit events
        """
        events = await self._fetch_audit_events(filters)
        
        if not events:
            return self.create_success_response(
                "No audit events found matching the specified criteria.",
                data={"filters": filters, "events": [], "count": 0},
                action_taken="queried_audit_events"
            )
        
        lines = [
            f"AUDIT EVENTS ({len(events)} found)",
            f"Filters: {self._format_filters(filters)}",
            "",
        ]
        
        for event in events[:20]:  # Limit to 20 for display
            lines.append(
                f"📋 {self.format_date(event.get('timestamp', ''))} "
                f"{event.get('action', 'UNKNOWN')}"
            )
            lines.append(f"   Actor: {event.get('actor_id', 'Unknown')} ({event.get('actor_role', 'N/A')})")
            lines.append(f"   Resource: {event.get('resource_type', 'N/A')}/{event.get('resource_id', 'N/A')}")
            if event.get("phi_involved"):
                lines.append("   ⚠️ PHI Involved")
            lines.append("")
        
        if len(events) > 20:
            lines.append(f"... and {len(events) - 20} more events")
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "filters": filters,
                "count": len(events),
                "events": [
                    {
                        "id": e["id"],
                        "timestamp": e.get("timestamp"),
                        "action": e.get("action"),
                        "actor_id": e.get("actor_id"),
                        "resource_type": e.get("resource_type"),
                        "phi_involved": e.get("phi_involved"),
                    }
                    for e in events[:50]  # Limit data payload
                ],
            },
            action_taken="queried_audit_events"
        )
    
    async def get_resource_audit_trail(self, resource_type: str, 
                                        resource_id: str) -> AgentResponse:
        """
        Get complete audit trail for a specific resource.
        
        Args:
            resource_type: Type of resource (patient, appointment, etc.)
            resource_id: Resource identifier
            
        Returns:
            AgentResponse with audit trail
        """
        if not resource_type or not resource_id:
            return self.create_error_response("Resource type and ID are required")
        
        trail = await self._fetch_resource_audit_trail(resource_type, resource_id)
        
        if not trail:
            return self.create_success_response(
                f"No audit trail found for {resource_type}/{resource_id}",
                data={"resource_type": resource_type, "resource_id": resource_id, "events": []},
                action_taken="retrieved_audit_trail"
            )
        
        lines = [
            f"AUDIT TRAIL: {resource_type.upper()}/{resource_id}",
            f"Total Events: {len(trail)}",
            "",
            "TIMELINE:",
        ]
        
        for event in trail:
            timestamp = self.format_date(event.get("timestamp", ""))
            action = event.get("action", "UNKNOWN")
            actor = event.get("actor_id", "System")
            
            lines.append(f"  {timestamp}: {action} by {actor}")
            
            if event.get("changes"):
                lines.append(f"    Changes: {self._summarize_changes(event['changes'])}")
        
        # Verify integrity
        integrity_check = await self._verify_audit_integrity(trail)
        
        lines.extend([
            "",
            f"INTEGRITY CHECK: {'✓ VERIFIED' if integrity_check else '✗ FAILED'}",
        ])
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "resource_type": resource_type,
                "resource_id": resource_id,
                "event_count": len(trail),
                "integrity_verified": integrity_check,
                "first_event": trail[0].get("timestamp") if trail else None,
                "last_event": trail[-1].get("timestamp") if trail else None,
            },
            action_taken="retrieved_audit_trail"
        )
    
    async def get_actor_activity(self, actor_id: str, days: int = 30) -> AgentResponse:
        """
        Get activity summary for an actor (user or service).
        
        Args:
            actor_id: Actor identifier
            days: Number of days to look back
            
        Returns:
            AgentResponse with activity summary
        """
        if not actor_id:
            return self.create_error_response("Actor ID is required")
        
        activity = await self._fetch_actor_activity(actor_id, days)
        
        lines = [
            f"ACTOR ACTIVITY REPORT: {actor_id}",
            f"Period: Last {days} days",
            "",
        ]
        
        # Action summary
        action_counts = activity.get("action_counts", {})
        lines.append("ACTION SUMMARY:")
        for action, count in sorted(action_counts.items(), key=lambda x: -x[1]):
            lines.append(f"  {action}: {count}")
        
        lines.append("")
        
        # Resource access summary
        resource_counts = activity.get("resource_counts", {})
        lines.append("RESOURCES ACCESSED:")
        for resource, count in sorted(resource_counts.items(), key=lambda x: -x[1]):
            lines.append(f"  {resource}: {count}")
        
        # PHI access warning
        if activity.get("phi_access_count", 0) > 0:
            lines.extend([
                "",
                f"⚠️  PHI ACCESSED: {activity['phi_access_count']} times",
            ])
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "actor_id": actor_id,
                "period_days": days,
                "total_events": activity.get("total_events", 0),
                "phi_access_count": activity.get("phi_access_count", 0),
                "action_breakdown": action_counts,
                "resource_breakdown": resource_counts,
            },
            action_taken="retrieved_actor_activity"
        )
    
    async def generate_compliance_report(self, report_type: str,
                                          start_date: Optional[str] = None,
                                          end_date: Optional[str] = None) -> AgentResponse:
        """
        Generate a compliance report.
        
        Args:
            report_type: Type of report (general, phi_access, consent, abdm)
            start_date: Report start date
            end_date: Report end date
            
        Returns:
            AgentResponse with compliance report
        """
        # Default to last 30 days
        if not end_date:
            end_date = datetime.now().strftime("%Y-%m-%d")
        if not start_date:
            start = datetime.strptime(end_date, "%Y-%m-%d") - timedelta(days=30)
            start_date = start.strftime("%Y-%m-%d")
        
        report_data = await self._fetch_compliance_data(report_type, start_date, end_date)
        
        lines = [
            f"COMPLIANCE REPORT: {report_type.upper()}",
            f"Period: {self.format_date(start_date)} to {self.format_date(end_date)}",
            f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}",
            "",
        ]
        
        if report_type == "phi_access":
            lines.extend(self._format_phi_access_report(report_data))
        elif report_type == "consent":
            lines.extend(self._format_consent_report(report_data))
        elif report_type == "abdm":
            lines.extend(self._format_abdm_report(report_data))
        else:  # general
            lines.extend(self._format_general_report(report_data))
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "report_type": report_type,
                "period": {"start": start_date, "end": end_date},
                "generated_at": datetime.now().isoformat(),
                "summary": report_data.get("summary", {}),
            },
            action_taken="generated_compliance_report"
        )
    
    async def get_data_retention_status(self, resource_type: str,
                                         resource_id: Optional[str] = None) -> AgentResponse:
        """
        Check data retention status.
        
        Args:
            resource_type: Type of resource
            resource_id: Optional specific resource
            
        Returns:
            AgentResponse with retention status
        """
        policy = await self._fetch_retention_policy()
        
        lines = [
            "DATA RETENTION POLICY",
            "",
            "RETENTION PERIODS:",
            f"  Standard Events: {policy.get('standard_days', 365)} days",
            f"  PHI Events: {policy.get('phi_years', 7)} years (HIPAA)",
            f"  ABDM Events: {policy.get('abdm_years', 10)} years (Regulatory)",
            f"  System Events: {policy.get('system_days', 90)} days",
        ]
        
        if resource_id:
            resource_status = await self._fetch_resource_retention_status(
                resource_type, resource_id
            )
            lines.extend([
                "",
                f"RESOURCE: {resource_type}/{resource_id}",
                f"Created: {resource_status.get('created_date', 'Unknown')}",
                f"Retention Category: {resource_status.get('category', 'standard')}",
                f"Scheduled Deletion: {resource_status.get('deletion_date', 'N/A')}",
            ])
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "policy": policy,
                "resource_type": resource_type,
                "resource_id": resource_id,
            },
            action_taken="checked_retention_status"
        )
    
    async def explain_policy(self, policy_name: Optional[str] = None) -> AgentResponse:
        """
        Explain compliance policies.
        
        Args:
            policy_name: Specific policy to explain
            
        Returns:
            AgentResponse with policy explanation
        """
        policies = {
            "data_retention": {
                "title": "Data Retention Policy",
                "summary": "Defines how long different types of data must be retained.",
                "details": [
                    "PHI-related audit logs: 7 years (HIPAA requirement)",
                    "ABDM transaction logs: 10 years (ABDM mandate)",
                    "Standard operational logs: 1 year",
                    "System events: 90 days",
                ],
            },
            "consent_management": {
                "title": "Consent Management Policy",
                "summary": "Guidelines for obtaining, recording, and managing patient consent.",
                "details": [
                    "Consent must be explicit and informed",
                    "Consent records are immutable once granted",
                    "Patients can revoke consent at any time",
                    "ABDM consent follows NHDM guidelines",
                ],
            },
            "phi_access": {
                "title": "PHI Access Policy",
                "summary": "Controls for accessing Protected Health Information.",
                "details": [
                    "Access is logged for all PHI interactions",
                    "Minimum necessary principle applies",
                    "Role-based access controls enforced",
                    "All access requires legitimate purpose",
                ],
            },
            "abdm_compliance": {
                "title": "ABDM Compliance Policy",
                "summary": "Compliance with Ayushman Bharat Digital Mission requirements.",
                "details": [
                    "ABHA linking mandatory for health data exchange",
                    "Consent-based data sharing only",
                    "FHIR R4 standard for interoperability",
                    "Audit trails for all ABDM transactions",
                ],
            },
            "audit_integrity": {
                "title": "Audit Trail Integrity Policy",
                "summary": "Ensuring tamper-proof audit trails.",
                "details": [
                    "All audit events are cryptographically signed",
                    "Chain hashing prevents tampering",
                    "Regular integrity verification performed",
                    "Audit logs cannot be modified or deleted",
                ],
            },
        }
        
        if policy_name and policy_name in policies:
            policy = policies[policy_name]
            lines = [
                f"POLICY: {policy['title']}",
                "",
                policy["summary"],
                "",
                "KEY POINTS:",
            ]
            lines.extend([f"  • {detail}" for detail in policy["details"]])
        else:
            lines = [
                "AVAILABLE COMPLIANCE POLICIES:",
                "",
            ]
            for key, policy in policies.items():
                lines.append(f"  • {key}: {policy['title']}")
            lines.append("")
            lines.append("Ask about a specific policy for detailed information.")
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "policy_name": policy_name,
                "policies_available": list(policies.keys()),
            },
            action_taken="explained_policy"
        )
    
    async def check_abdm_compliance(self, patient_id: Optional[str] = None) -> AgentResponse:
        """
        Check ABDM compliance status.
        
        Args:
            patient_id: Optional specific patient
            
        Returns:
            AgentResponse with ABDM compliance status
        """
        compliance_data = await self._fetch_abdm_compliance_data(patient_id)
        
        lines = [
            "ABDM COMPLIANCE STATUS",
            "",
        ]
        
        if patient_id:
            lines.extend([
                f"Patient: {patient_id}",
                f"ABHA Linked: {'✓ Yes' if compliance_data.get('abha_linked') else '✗ No'}",
                f"Consent Records: {compliance_data.get('consent_count', 0)}",
                f"FHIR Compliant: {'✓ Yes' if compliance_data.get('fhir_compliant') else '✗ No'}",
            ])
        else:
            # System-wide summary
            summary = compliance_data.get("summary", {})
            lines.extend([
                "SYSTEM-WIDE SUMMARY:",
                f"Total Patients: {summary.get('total_patients', 0)}",
                f"ABHA Linked: {summary.get('abha_linked', 0)} ({summary.get('abha_percentage', 0):.1f}%)",
                f"Active Consents: {summary.get('active_consents', 0)}",
                f"FHIR Compliant Records: {summary.get('fhir_compliant', 0)}",
                "",
                "COMPLIANCE CHECKLIST:",
                f"  ✓ FHIR R4 Mapping: {'Pass' if summary.get('fhir_mapping_ok') else 'Fail'}",
                f"  ✓ Consent Management: {'Pass' if summary.get('consent_ok') else 'Fail'}",
                f"  ✓ Audit Trail: {'Pass' if summary.get('audit_ok') else 'Fail'}",
                f"  ✓ Data Encryption: {'Pass' if summary.get('encryption_ok') else 'Fail'}",
            ])
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "patient_id": patient_id,
                "compliance_data": compliance_data,
            },
            action_taken="checked_abdm_compliance"
        )
    
    async def get_phi_access_summary(self, days: int = 30) -> AgentResponse:
        """
        Get summary of PHI access events.
        
        Args:
            days: Number of days to summarize
            
        Returns:
            AgentResponse with PHI access summary
        """
        phi_events = await self._fetch_phi_access_events(days)
        
        lines = [
            f"PHI ACCESS SUMMARY (Last {days} days)",
            "",
            f"Total PHI Access Events: {len(phi_events)}",
            "",
        ]
        
        # Group by actor
        by_actor = {}
        for event in phi_events:
            actor = event.get("actor_id", "Unknown")
            by_actor[actor] = by_actor.get(actor, 0) + 1
        
        lines.append("ACCESS BY ACTOR:")
        for actor, count in sorted(by_actor.items(), key=lambda x: -x[1])[:10]:
            lines.append(f"  {actor}: {count} events")
        
        # Group by resource type
        by_resource = {}
        for event in phi_events:
            resource = event.get("resource_type", "Unknown")
            by_resource[resource] = by_resource.get(resource, 0) + 1
        
        lines.append("")
        lines.append("ACCESS BY RESOURCE TYPE:")
        for resource, count in sorted(by_resource.items(), key=lambda x: -x[1]):
            lines.append(f"  {resource}: {count} events")
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "period_days": days,
                "total_events": len(phi_events),
                "by_actor": by_actor,
                "by_resource": by_resource,
            },
            action_taken="retrieved_phi_summary"
        )
    
    async def detect_access_anomalies(self, days: int = 7) -> AgentResponse:
        """
        Detect potential access anomalies.
        
        Args:
            days: Number of days to analyze
            
        Returns:
            AgentResponse with anomaly report
        """
        anomalies = await self._fetch_access_anomalies(days)
        
        if not anomalies:
            return self.create_success_response(
                f"No access anomalies detected in the last {days} days.",
                data={"period_days": days, "anomalies": []},
                action_taken="detected_anomalies"
            )
        
        lines = [
            f"⚠️  ACCESS ANOMALIES DETECTED (Last {days} days)",
            f"Total Anomalies: {len(anomalies)}",
            "",
        ]
        
        for anomaly in anomalies[:10]:
            lines.append(f"Type: {anomaly.get('type', 'Unknown')}")
            lines.append(f"  Description: {anomaly.get('description')}")
            lines.append(f"  Actor: {anomaly.get('actor_id', 'Unknown')}")
            lines.append(f"  Time: {anomaly.get('timestamp', 'Unknown')}")
            lines.append(f"  Severity: {anomaly.get('severity', 'low')}")
            lines.append("")
        
        return self.create_success_response(
            message="\n".join(lines),
            data={
                "period_days": days,
                "anomaly_count": len(anomalies),
                "anomalies": anomalies,
            },
            action_taken="detected_anomalies"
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
    
    # Helper methods
    
    def _parse_intent(self, query: str) -> Dict[str, Any]:
        """Parse compliance query intent."""
        query_lower = query.lower()
        intent = {"action": "unknown"}
        
        import re
        
        # Extract patient ID
        patient_match = re.search(r'patient\s*(?:id)?\s*:?\s*([A-Z0-9-]+)', query_lower)
        if patient_match:
            intent["patient_id"] = patient_match.group(1)
        
        if "consent" in query_lower:
            intent["action"] = "check_consent_status"
            # Extract purpose
            purpose_match = re.search(r'purpose[:\s]+([A-Za-z_]+)', query_lower)
            if purpose_match:
                intent["purpose"] = purpose_match.group(1)
        
        elif "audit" in query_lower and ("event" in query_lower or "log" in query_lower):
            intent["action"] = "query_audit_events"
        
        elif "trail" in query_lower or "history" in query_lower:
            intent["action"] = "resource_audit_trail"
            # Extract resource info
            resource_match = re.search(r'(patient|appointment|billing|invoice)[/:]([A-Z0-9-]+)', query_lower)
            if resource_match:
                intent["resource_type"] = resource_match.group(1)
                intent["resource_id"] = resource_match.group(2)
        
        elif "actor" in query_lower or "user" in query_lower or "who" in query_lower:
            intent["action"] = "actor_activity"
            actor_match = re.search(r'(?:actor|user)[:\s]+([A-Z0-9-]+)', query_lower)
            if actor_match:
                intent["actor_id"] = actor_match.group(1)
        
        elif "report" in query_lower:
            intent["action"] = "generate_compliance_report"
            if "phi" in query_lower:
                intent["report_type"] = "phi_access"
            elif "consent" in query_lower:
                intent["report_type"] = "consent"
            elif "abdm" in query_lower:
                intent["report_type"] = "abdm"
        
        elif "retention" in query_lower:
            intent["action"] = "data_retention_status"
        
        elif "policy" in query_lower:
            intent["action"] = "explain_policy"
            # Extract policy name
            for policy in ["data_retention", "consent", "phi", "abdm", "audit"]:
                if policy.replace("_", " ") in query_lower:
                    intent["policy_name"] = policy
                    break
        
        elif "abdm" in query_lower:
            intent["action"] = "check_abdm_compliance"
        
        elif "phi access" in query_lower or "phi summary" in query_lower:
            intent["action"] = "phi_access_summary"
        
        elif "anomaly" in query_lower or "unusual" in query_lower:
            intent["action"] = "anomaly_detection"
        
        return intent
    
    def _format_filters(self, filters: Dict) -> str:
        """Format filter description."""
        parts = []
        if filters.get("actor_id"):
            parts.append(f"actor={filters['actor_id']}")
        if filters.get("action"):
            parts.append(f"action={filters['action']}")
        if filters.get("resource_type"):
            parts.append(f"resource={filters['resource_type']}")
        return ", ".join(parts) if parts else "none"
    
    def _summarize_changes(self, changes: Dict) -> str:
        """Summarize changes from audit event."""
        if isinstance(changes, dict):
            change_keys = list(changes.keys())
            if len(change_keys) > 3:
                return f"{len(change_keys)} fields modified"
            return ", ".join(change_keys)
        return "details available"
    
    def _format_phi_access_report(self, data: Dict) -> List[str]:
        """Format PHI access report."""
        return [
            f"PHI Access Events: {data.get('total_accesses', 0)}",
            f"Unique Patients Accessed: {data.get('unique_patients', 0)}",
            f"Unique Actors: {data.get('unique_actors', 0)}",
        ]
    
    def _format_consent_report(self, data: Dict) -> List[str]:
        """Format consent report."""
        return [
            f"Active Consents: {data.get('active_consents', 0)}",
            f"New Consents: {data.get('new_consents', 0)}",
            f"Revoked Consents: {data.get('revoked_consents', 0)}",
        ]
    
    def _format_abdm_report(self, data: Dict) -> List[str]:
        """Format ABDM report."""
        return [
            f"ABDM Transactions: {data.get('transaction_count', 0)}",
            f"Consent Requests: {data.get('consent_requests', 0)}",
            f"Data Exchanges: {data.get('data_exchanges', 0)}",
        ]
    
    def _format_general_report(self, data: Dict) -> List[str]:
        """Format general compliance report."""
        return [
            f"Total Audit Events: {data.get('total_events', 0)}",
            f"PHI Events: {data.get('phi_events', 0)}",
            f"Failed Login Attempts: {data.get('failed_logins', 0)}",
        ]
    
    # Mock implementations - replace with actual service calls
    
    async def _fetch_consent_records(self, patient_id: str, purpose: Optional[str]) -> List[Dict]:
        """Fetch consent records."""
        # TODO: Implement actual service call
        return []
    
    async def _fetch_audit_events(self, filters: Dict) -> List[Dict]:
        """Fetch audit events."""
        # TODO: Implement actual service call
        return []
    
    async def _fetch_resource_audit_trail(self, resource_type: str, resource_id: str) -> List[Dict]:
        """Fetch audit trail for resource."""
        # TODO: Implement actual service call
        return []
    
    async def _verify_audit_integrity(self, trail: List[Dict]) -> bool:
        """Verify audit trail integrity."""
        # TODO: Implement actual integrity check
        return True
    
    async def _fetch_actor_activity(self, actor_id: str, days: int) -> Dict:
        """Fetch actor activity."""
        # TODO: Implement actual service call
        return {}
    
    async def _fetch_compliance_data(self, report_type: str, start: str, end: str) -> Dict:
        """Fetch compliance data for report."""
        # TODO: Implement actual service call
        return {}
    
    async def _fetch_retention_policy(self) -> Dict:
        """Fetch retention policy."""
        return {
            "standard_days": 365,
            "phi_years": 7,
            "abdm_years": 10,
            "system_days": 90,
        }
    
    async def _fetch_resource_retention_status(self, resource_type: str, resource_id: str) -> Dict:
        """Fetch resource retention status."""
        # TODO: Implement actual service call
        return {}
    
    async def _fetch_abdm_compliance_data(self, patient_id: Optional[str]) -> Dict:
        """Fetch ABDM compliance data."""
        # TODO: Implement actual service call
        return {}
    
    async def _fetch_phi_access_events(self, days: int) -> List[Dict]:
        """Fetch PHI access events."""
        # TODO: Implement actual service call
        return []
    
    async def _fetch_access_anomalies(self, days: int) -> List[Dict]:
        """Fetch access anomalies."""
        # TODO: Implement actual service call
        return []
    
    async def _execute_read_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """Execute read-only compliance tools."""
        # Implement read tool execution
        pass
