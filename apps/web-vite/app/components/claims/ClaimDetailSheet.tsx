"use client";

import { useState } from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Drawer,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Field,
  FieldLabel,
  Input,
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
      console.error("Claim status update failed", e);
      setError("Couldn't update the claim status. Try again.");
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
          {/* Details */}
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Patient ID</dt>
              <dd className="font-medium truncate text-muted-foreground">{displayClaim.patient_id}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Policy ID</dt>
              <dd className="font-medium text-muted-foreground">{displayClaim.insurance_policy_id}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Claim Amount</dt>
              <dd className="font-medium text-muted-foreground">
                {formatCurrency(displayClaim.claim_amount)}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Approved Amount</dt>
              <dd className="font-medium text-muted-foreground">
                {displayClaim.approved_amount > 0
                  ? formatCurrency(displayClaim.approved_amount)
                  : "—"}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Submission Date</dt>
              <dd className="font-medium text-muted-foreground">
                {formatDate(displayClaim.submission_date)}
              </dd>
            </div>
            {displayClaim.approval_date && (
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Approval Date</dt>
                <dd className="font-medium text-muted-foreground">
                  {formatDate(displayClaim.approval_date)}
                </dd>
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Resubmissions</dt>
              <dd className="font-medium text-muted-foreground">{displayClaim.resubmission_count}</dd>
            </div>
            {displayClaim.invoice_ids && displayClaim.invoice_ids.length > 0 && (
              <div className="col-span-2 flex flex-col gap-1.5">
                <dt className="text-xs text-muted-foreground">Linked Invoices</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {displayClaim.invoice_ids.map((id) => (
                    <Badge key={id} variant="outline">
                      {id}
                    </Badge>
                  ))}
                </dd>
              </div>
            )}
            {displayClaim.notes && (
              <div className="col-span-2 flex flex-col gap-1.5">
                <dt className="text-xs text-muted-foreground">Notes</dt>
                <dd className="text-muted-foreground">{displayClaim.notes}</dd>
              </div>
            )}
          </dl>

          <Separator />

          {/* Workflow */}
          <div className="flex flex-col gap-4">
            <p className="text-xs font-medium text-muted-foreground">Workflow</p>

            {nextStatuses.includes("approved") && (
              <Field>
                <FieldLabel>Approved Amount (₹)</FieldLabel>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={approvedAmount}
                  onChange={(e) => setApprovedAmount(e.target.value)}
                  placeholder="Enter approved amount"
                />
              </Field>
            )}

            {nextStatuses.includes("rejected") && (
              <Field>
                <FieldLabel>Rejection Reason</FieldLabel>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Reason for rejection"
                  rows={2}
                />
              </Field>
            )}

            <ClaimWorkflowActions
              status={displayClaim.status}
              onTransition={handleStatusChange}
              isPending={updateStatusMutation.isPending}
            />
          </div>

          {error && (
            <Alert variant="error">
              <CircleAlertIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
