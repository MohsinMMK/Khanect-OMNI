"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Input,
  Label,
  Separator,
  Textarea,
} from "@khanect/ui";
import {
  useClaimDetail,
  useUpdateClaimStatusMutation,
  type DataLayerRuntime,
  type InsuranceClaim,
  type ClaimStatus,
} from "@khanect/data-layer";
import { ClaimStatusBadge } from "./ClaimStatusBadge";
import { ClaimWorkflowActions, validTransitions } from "./ClaimWorkflowActions";
import { CircleAlertIcon } from "lucide-react";

interface ClaimDetailSheetProps {
  claim: InsuranceClaim | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  runtime: DataLayerRuntime;
}

function formatCurrency(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ClaimDetailSheet({ claim, open, onOpenChange, runtime }: ClaimDetailSheetProps) {
  const { data: freshClaim } = useClaimDetail(runtime, claim?.id ?? "");
  const updateStatusMutation = useUpdateClaimStatusMutation(runtime);
  const [error, setError] = useState("");
  const [approvedAmount, setApprovedAmount] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const displayClaim = freshClaim ?? claim;

  if (!displayClaim) return null;

  const nextStatuses = validTransitions[displayClaim.status] ?? [];

  async function handleStatusChange(newStatus: ClaimStatus) {
    setError("");
    try {
      const input: { status: ClaimStatus; approved_amount?: number; rejection_reason?: string } = {
        status: newStatus,
      };
      if (newStatus === "approved" && approvedAmount) {
        const amt = parseFloat(approvedAmount);
        if (!isNaN(amt) && amt > 0) {
          input.approved_amount = amt;
        }
      }
      if (newStatus === "rejected" && rejectionReason) {
        input.rejection_reason = rejectionReason;
      }
      await updateStatusMutation.mutateAsync({ id: displayClaim.id, input });
      setApprovedAmount("");
      setRejectionReason("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update status");
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="sm:max-w-[520px]">
        {/* allowSelection: the claim number is copied often; don't start a swipe on drag. */}
        <DrawerHeader allowSelection>
          <DrawerTitle className="flex items-center gap-2">
            Claim {displayClaim.claim_number}
            <ClaimStatusBadge status={displayClaim.status} />
          </DrawerTitle>
          <DrawerDescription>Insurance claim details and status management.</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-5">
          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Patient ID</p>
              <p className="font-medium truncate text-muted-foreground">{displayClaim.patient_id}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Policy ID</p>
              <p className="font-medium text-muted-foreground">{displayClaim.insurance_policy_id}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Claim Amount</p>
              <p className="font-medium text-muted-foreground">{formatCurrency(displayClaim.claim_amount)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Approved Amount</p>
              <p className="font-medium text-muted-foreground">
                {displayClaim.approved_amount > 0
                  ? formatCurrency(displayClaim.approved_amount)
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Submission Date</p>
              <p className="font-medium text-muted-foreground">{formatDate(displayClaim.submission_date)}</p>
            </div>
            {displayClaim.approval_date && (
              <div>
                <p className="text-xs text-muted-foreground">Approval Date</p>
                <p className="font-medium text-muted-foreground">{formatDate(displayClaim.approval_date)}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground">Resubmissions</p>
              <p className="font-medium text-muted-foreground">{displayClaim.resubmission_count}</p>
            </div>
          </div>

          {/* Invoice IDs */}
          {displayClaim.invoice_ids && displayClaim.invoice_ids.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-1.5">Linked Invoices</p>
              <div className="flex flex-wrap gap-1.5">
                {displayClaim.invoice_ids.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-xs font-medium"
                  >
                    {id}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {displayClaim.notes && (
            <div>
              <p className="text-xs text-muted-foreground mb-1.5">Notes</p>
              <p className="text-sm rounded-md bg-muted p-3 text-muted-foreground">{displayClaim.notes}</p>
            </div>
          )}

          <Separator />

          {/* Workflow */}
          <div className="flex flex-col gap-4">
            <p className="text-xs font-medium text-muted-foreground">Workflow</p>

            {nextStatuses.includes("approved") && (
              <div className="flex flex-col gap-2">
                <Label className="text-xs">Approved Amount (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={approvedAmount}
                  onChange={(e) => setApprovedAmount(e.target.value)}
                  placeholder="Enter approved amount"
                />
              </div>
            )}

            {nextStatuses.includes("rejected") && (
              <div className="flex flex-col gap-2">
                <Label className="text-xs">Rejection Reason</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Reason for rejection"
                  rows={2}
                />
              </div>
            )}

            <ClaimWorkflowActions
              status={displayClaim.status}
              onTransition={handleStatusChange}
              isPending={updateStatusMutation.isPending}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <CircleAlertIcon className="size-4 shrink-0" />
              {error}
            </div>
          )}
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
