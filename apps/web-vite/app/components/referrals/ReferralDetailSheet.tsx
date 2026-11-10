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

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "pending":
      return <Badge className="bg-muted text-muted-foreground">Pending</Badge>;
    case "accepted":
      return <Badge className="bg-primary/10 text-primary">Accepted</Badge>;
    case "rejected":
      return <Badge className="bg-destructive/10 text-destructive">Rejected</Badge>;
    case "completed":
      return <Badge className="bg-primary/10 text-primary">Completed</Badge>;
    case "cancelled":
      return <Badge variant="outline">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function PriorityBadge({ priority }: { priority: string }) {
  switch (priority) {
    case "emergency":
      return <Badge className="bg-destructive/10 text-destructive text-xs">EMERGENCY</Badge>;
    case "urgent":
      return <Badge className="bg-muted text-muted-foreground text-xs">URGENT</Badge>;
    default:
      return (
        <Badge variant="outline" className="text-xs">
          Routine
        </Badge>
      );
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
            <StatusBadge status={display.status} />
          </DrawerTitle>
          <DrawerDescription>
            {direction === "sent" ? "Outgoing" : "Incoming"} referral details
          </DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-5">
          {/* Patient */}
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
            <UserIcon className="size-4 text-primary" />
            <span className="text-sm font-medium">{display.patient_name}</span>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Priority</p>
              <div className="mt-0.5">
                <PriorityBadge priority={display.priority} />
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
              <p className="text-sm rounded-md bg-muted p-3 text-muted-foreground">{display.clinical_notes}</p>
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
                  <CircleCheckIcon className="mr-1" data-icon="inline-end" />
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
                  <CircleXIcon className="mr-1" data-icon="inline-end" />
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
