"use client";

import { Button } from "@khanect/ui";
import type { ClaimStatus } from "@khanect/data-layer";
import { cn } from "@/lib/utils";
import {
  PencilSimple,
  PaperPlaneRight,
  MagnifyingGlass,
  CheckCircle,
  XCircle,
  Coins,
} from "@/components/icons/phosphor";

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
  { status: "draft", label: "Draft", icon: PencilSimple },
  { status: "submitted", label: "Submitted", icon: PaperPlaneRight },
  { status: "under_review", label: "Under Review", icon: MagnifyingGlass },
  { status: "approved", label: "Approved", icon: CheckCircle },
  { status: "paid", label: "Paid", icon: Coins },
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

function StepIndicator({ currentStatus }: { currentStatus: ClaimStatus }) {
  const currentIndex = statusOrder.indexOf(
    currentStatus as (typeof statusOrder)[number],
  );
  const isRejected = currentStatus === "rejected";
  const resolvedIndex = currentIndex >= 0 ? currentIndex : -1;

  return (
    <div className="flex flex-wrap items-start gap-y-2">
      {workflowSteps.map((step, index) => {
        const isCompleted = !isRejected && resolvedIndex > index;
        const isCurrent = currentStatus === step.status;
        const isUpcoming = !isRejected && resolvedIndex < index;
        const isRejectedAtStep = isRejected && step.status === "under_review";

        return (
          <div key={step.status} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5 min-w-[56px]">
              <div
                className={cn(
                  "flex items-center justify-center rounded-full border-2 size-8 transition-colors",
                  isCompleted &&
                    "bg-primary border-primary text-primary-foreground",
                  isCurrent &&
                    !isRejectedAtStep &&
                    "border-primary text-primary bg-primary/10",
                  isUpcoming &&
                    "border-muted-foreground/25 text-muted-foreground",
                  isRejectedAtStep &&
                    "border-destructive text-destructive bg-destructive/10",
                )}
              >
                <step.icon className="size-4" />
              </div>
              <span
                className={cn(
                  "text-[11px] font-medium text-center leading-tight",
                  isCompleted && "text-primary",
                  isCurrent && !isRejectedAtStep && "text-primary",
                  isUpcoming && "text-muted-foreground",
                  isRejectedAtStep && "text-destructive",
                )}
              >
                {step.label}
              </span>
            </div>
            {index < workflowSteps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 w-4 sm:w-6 mt-4",
                  isCompleted && "bg-primary",
                  !isCompleted && "bg-muted",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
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
  submitted: { label: "Submit", icon: PaperPlaneRight, variant: "default" },
  under_review: {
    label: "Start Review",
    icon: MagnifyingGlass,
    variant: "secondary",
  },
  approved: { label: "Approve", icon: CheckCircle, variant: "default" },
  rejected: { label: "Reject", icon: XCircle, variant: "destructive" },
  paid: { label: "Mark as Paid", icon: Coins, variant: "default" },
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
                className="gap-1.5"
              >
                <config.icon className="size-3.5" />
                {config.label}
              </Button>
            );
          })}
        </div>
      )}

      {status === "rejected" && (
        <p className="text-sm text-destructive font-medium">
          This claim has been rejected.
        </p>
      )}

      {status === "paid" && (
        <p className="text-sm text-muted-foreground">
          This claim has been fully processed and paid.
        </p>
      )}
    </div>
  );
}
