"""Tenant-aware in-process FHIR MCP adapter."""

from typing import Any, Dict, List


class FHIRMCPServer:
    """In-process FHIR MCP server adapter."""

    def list_tools(self) -> List[str]:
        return [
            "fhir_get_patient_summary",
            "fhir_get_latest_observations",
        ]

    async def call(
        self,
        tool_name: str,
        arguments: Dict[str, Any],
        *,
        tenant_id: str,
    ) -> Dict[str, Any]:
        requested_tenant = arguments.get("tenant_id", tenant_id)
        if requested_tenant != tenant_id:
            raise PermissionError("Cross-tenant MCP access denied")

        if tool_name == "fhir_get_patient_summary":
            return {
                "tenant_id": tenant_id,
                "patient_id": arguments.get("patient_id"),
                "summary": "FHIR patient summary placeholder",
            }

        if tool_name == "fhir_get_latest_observations":
            return {
                "tenant_id": tenant_id,
                "patient_id": arguments.get("patient_id"),
                "observations": [],
            }

        raise ValueError(f"Unknown FHIR MCP tool: {tool_name}")
