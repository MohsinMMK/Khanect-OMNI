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
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  draft: { label: "Draft", variant: "secondary" },
  submitted: { label: "Submitted", variant: "default" },
  pending: { label: "Pending", variant: "outline" },
  under_review: { label: "Under Review", variant: "outline" },
  approved: { label: "Approved", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
  paid: { label: "Paid", variant: "secondary" },
  resubmitted: { label: "Resubmitted", variant: "outline" },
  closed: { label: "Closed", variant: "outline" },
};

export function ClaimStatusBadge({ status }: ClaimStatusBadgeProps) {
  const config = statusConfig[status] ?? { label: status, variant: "outline" as const };
  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
}
