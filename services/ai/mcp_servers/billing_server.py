"""Tenant-aware in-process Billing MCP adapter."""

from typing import Any, Dict, List


class BillingMCPServer:
    """In-process billing MCP server adapter."""

    def list_tools(self) -> List[str]:
        return [
            "billing_get_invoice_status",
            "billing_list_pending_invoices",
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

        if tool_name == "billing_get_invoice_status":
            return {
                "tenant_id": tenant_id,
                "invoice_id": arguments.get("invoice_id"),
                "status": "pending",
            }

        if tool_name == "billing_list_pending_invoices":
            return {
                "tenant_id": tenant_id,
                "patient_id": arguments.get("patient_id"),
                "invoices": [],
            }

        raise ValueError(f"Unknown Billing MCP tool: {tool_name}")
