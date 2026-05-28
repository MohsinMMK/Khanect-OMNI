"use client";

import { Badge } from "@khanect/ui";
import type { ClaimStatus } from "@khanect/data-layer";

interface ClaimStatusBadgeProps {
  status: ClaimStatus;
}

const statusConfig: Record<
  ClaimStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline" | "warning" | "success";
  }
> = {
  draft: { label: "Draft", variant: "secondary" },
  submitted: { label: "Submitted", variant: "default" },
  pending: { label: "Pending", variant: "warning" },
  under_review: { label: "Under Review", variant: "warning" },
  approved: { label: "Approved", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
  paid: { label: "Paid", variant: "success" },
  resubmitted: { label: "Resubmitted", variant: "warning" },
  closed: { label: "Closed", variant: "outline" },
};

export function ClaimStatusBadge({ status }: ClaimStatusBadgeProps) {
  const config = statusConfig[status] ?? { label: status, variant: "outline" };
  return (
    <Badge variant={config.variant as never} className="capitalize">
      {config.label}
    </Badge>
  );
}
