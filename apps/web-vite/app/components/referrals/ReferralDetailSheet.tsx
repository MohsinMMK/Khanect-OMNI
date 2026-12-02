"use client";

import {
  Drawer,
  DrawerPopup,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerPanel,
  Button,
  Badge,
  Separator,
} from "@khanect/ui";
import {
  useReferralDetail,
  useUpdateReferralStatus,
  type DataLayerRuntime,
  type ReferralDetail,
} from "@khanect/data-layer";
import { BuildingIcon, CalendarIcon, CircleCheckIcon, CircleXIcon, UserIcon } from "lucide-react";

interface ReferralDetailSheetProps {
  referral: ReferralDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  runtime: DataLayerRuntime;
  direction: "sent" | "received";
}

/** Referral status as a stock coss Badge; only a rejection is red. */
export function ReferralStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "pending":
      return <Badge variant="secondary">Pending</Badge>;
    case "accepted":
      return <Badge>Accepted</Badge>;
    case "rejected":
      return <Badge variant="destructive">Rejected</Badge>;
    case "completed":
      return <Badge>Completed</Badge>;
    case "cancelled":
      return <Badge variant="outline">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

/** Referral priority as a stock coss Badge; only an emergency is red. */
export function ReferralPriorityBadge({ priority }: { priority: string }) {
  switch (priority) {
    case "emergency":
      return <Badge variant="destructive">EMERGENCY</Badge>;
    case "urgent":
      return <Badge variant="secondary">URGENT</Badge>;
    default:
      return <Badge variant="outline">Routine</Badge>;
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ReferralDetailSheet({
  referral,
  open,
  onOpenChange,
  runtime,
  direction,
}: ReferralDetailSheetProps) {
  const { data: freshReferral } = useReferralDetail(runtime, referral.id);
  const updateStatusMutation = useUpdateReferralStatus(runtime);

  const display = freshReferral ?? referral;
  if (!display) return null;

  const canAccept = direction === "received" && display.status === "pending";
  const canReject = direction === "received" && display.status === "pending";
  const canCancel = direction === "sent" && display.status === "pending";

  async function handleStatus(newStatus: string) {
    try {
      await updateStatusMutation.mutateAsync({
        id: display.id,
        input: { status: newStatus as any },
      });
    } catch {
      // error handled by mutation
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="sm:max-w-[480px]">
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            Referral
            <ReferralStatusBadge status={display.status} />
          </DrawerTitle>
          <DrawerDescription>
            {direction === "sent" ? "Outgoing" : "Incoming"} referral details
          </DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-5">
          {/* Patient */}
          <div className="flex items-center gap-2">
            <UserIcon className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">{display.patient_name}</span>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Priority</p>
              <div className="mt-0.5">
                <ReferralPriorityBadge priority={display.priority} />
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Created</p>
              <p className="font-medium flex items-center gap-1 text-muted-foreground">
                <CalendarIcon className="size-3 text-muted-foreground" />
                {formatDate(display.created_at)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">
                {direction === "sent" ? "To Hospital" : "From Hospital"}
              </p>
              <p className="font-medium flex items-center gap-1 text-muted-foreground">
                <BuildingIcon className="size-3 text-muted-foreground" />
                {direction === "sent" ? display.to_hospital_name : display.from_hospital_name}
              </p>
            </div>
            {display.referring_provider_name && (
              <div>
                <p className="text-xs text-muted-foreground">Referring Provider</p>
                <p className="font-medium text-muted-foreground">{display.referring_provider_name}</p>
              </div>
            )}
            {display.receiving_provider_name && (
              <div>
                <p className="text-xs text-muted-foreground">Receiving Provider</p>
                <p className="font-medium text-muted-foreground">{display.receiving_provider_name}</p>
              </div>
            )}
          </div>

          <Separator />

          {/* Reason */}
          <div>
            <p className="text-xs text-muted-foreground mb-1">Reason</p>
            <p className="text-sm text-muted-foreground">{display.reason}</p>
          </div>

          {/* Clinical notes */}
          {display.clinical_notes && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Clinical Notes</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{display.clinical_notes}</p>
            </div>
          )}

          {/* Actions */}
          {(canAccept || canReject || canCancel) && (
            <div className="flex flex-wrap gap-2">
              {canAccept && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatus("accepted")}
                  disabled={updateStatusMutation.isPending}
                >
                  <CircleCheckIcon data-icon="inline-start" />
                  Accept
                </Button>
              )}
              {canReject && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive"
                  onClick={() => handleStatus("rejected")}
                  disabled={updateStatusMutation.isPending}
                >
                  <CircleXIcon data-icon="inline-start" />
                  Reject
                </Button>
              )}
              {canCancel && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatus("cancelled")}
                  disabled={updateStatusMutation.isPending}
                >
                  Cancel
                </Button>
              )}
            </div>
          )}
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
