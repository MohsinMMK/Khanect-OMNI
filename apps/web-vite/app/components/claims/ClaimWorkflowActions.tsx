"use client";

import { Badge, type BadgeProps, Button } from "@khanect/ui";
import type { ClaimStatus } from "@khanect/data-layer";
import {
  ChevronRightIcon,
  CircleCheckIcon,
  CircleXIcon,
  CoinsIcon,
  PencilLineIcon,
  SearchIcon,
  SendIcon,
} from "lucide-react";

interface ClaimWorkflowActionsProps {
  status: ClaimStatus;
  onTransition: (newStatus: ClaimStatus) => void;
  isPending?: boolean;
}

const workflowSteps: {
  status: Extract<ClaimStatus, "draft" | "submitted" | "under_review" | "approved" | "paid">;
  label: string;
  icon: React.ElementType;
}[] = [
  { status: "draft", label: "Draft", icon: PencilLineIcon },
  { status: "submitted", label: "Submitted", icon: SendIcon },
  { status: "under_review", label: "Under Review", icon: SearchIcon },
  { status: "approved", label: "Approved", icon: CircleCheckIcon },
  { status: "paid", label: "Paid", icon: CoinsIcon },
];

const statusOrder = workflowSteps.map((s) => s.status);

export const validTransitions: Record<ClaimStatus, ClaimStatus[]> = {
  draft: ["submitted"],
  submitted: ["under_review"],
  under_review: ["approved", "rejected"],
  approved: ["paid"],
  rejected: [],
  paid: [],
  pending: ["approved", "rejected"],
  resubmitted: ["pending", "approved", "rejected"],
  closed: [],
};

/**
 * Claim progress as coss Badges: done steps are secondary, the current step is the primary
 * badge, upcoming steps are outline. A rejected claim marks its review step red (error), as
 * the hand-built stepper did; nothing else carries a status colour.
 */
function stepVariant(
  index: number,
  resolvedIndex: number,
  isCurrent: boolean,
  isRejectedAtStep: boolean,
  isRejected: boolean,
): BadgeProps["variant"] {
  if (isRejectedAtStep) return "destructive";
  if (isCurrent) return "default";
  if (!isRejected && resolvedIndex > index) return "secondary";
  return "outline";
}

function StepIndicator({ currentStatus }: { currentStatus: ClaimStatus }) {
  const currentIndex = statusOrder.indexOf(currentStatus as (typeof statusOrder)[number]);
  const isRejected = currentStatus === "rejected";
  const resolvedIndex = currentIndex >= 0 ? currentIndex : -1;

  return (
    <ol aria-label="Claim workflow" className="flex flex-wrap items-center gap-1.5">
      {workflowSteps.map((step, index) => {
        const isCurrent = currentStatus === step.status;
        const isRejectedAtStep = isRejected && step.status === "under_review";

        return (
          <li
            key={step.status}
            aria-current={isCurrent || isRejectedAtStep ? "step" : undefined}
            className="flex items-center gap-1.5"
          >
            <Badge
              size="lg"
              variant={stepVariant(index, resolvedIndex, isCurrent, isRejectedAtStep, isRejected)}
            >
              <step.icon aria-hidden="true" />
              {step.label}
            </Badge>
            {index < workflowSteps.length - 1 && (
              <ChevronRightIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

const transitionConfig: Record<
  string,
  {
    label: string;
    icon: React.ElementType;
    variant: "default" | "destructive" | "outline" | "secondary";
  }
> = {
  submitted: { label: "Submit", icon: SendIcon, variant: "default" },
  under_review: {
    label: "Start Review",
    icon: SearchIcon,
    variant: "secondary",
  },
  approved: { label: "Approve", icon: CircleCheckIcon, variant: "default" },
  rejected: { label: "Reject", icon: CircleXIcon, variant: "destructive" },
  paid: { label: "Mark as Paid", icon: CoinsIcon, variant: "default" },
};

export function ClaimWorkflowActions({
  status,
  onTransition,
  isPending,
}: ClaimWorkflowActionsProps) {
  const nextStatuses = validTransitions[status] ?? [];

  return (
    <div className="flex flex-col gap-4">
      <StepIndicator currentStatus={status} />

      {nextStatuses.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {nextStatuses.map((nextStatus) => {
            const config = transitionConfig[nextStatus];
            if (!config) return null;
            return (
              <Button
                key={nextStatus}
                variant={config.variant}
                size="sm"
                onClick={() => onTransition(nextStatus)}
                disabled={isPending}
              >
                <config.icon data-icon="inline-start" />
                {config.label}
              </Button>
            );
          })}
        </div>
      )}

      {status === "rejected" && (
        <p className="text-sm text-destructive font-medium">This claim has been rejected.</p>
      )}

      {status === "paid" && (
        <p className="text-sm text-muted-foreground">
          This claim has been fully processed and paid.
        </p>
      )}
    </div>
  );
}
