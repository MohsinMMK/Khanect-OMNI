"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@khanect/ui";
import {
  useReferrals,
  useUpdateReferralStatus,
  type DataLayerRuntime,
  type ReferralDetail,
} from "@khanect/data-layer";
import {
  BuildingIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  DownloadIcon,
  EyeIcon,
  UserIcon,
} from "lucide-react";
import { Button } from "@khanect/ui";
import { exportToCsv } from "../../lib/csv-export";
import { toast } from "sonner";
import { ReferralDetailSheet } from "./ReferralDetailSheet";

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

interface ReferralListProps {
  direction: "sent" | "received";
  runtime: DataLayerRuntime;
  onViewDetail: (referral: ReferralDetail) => void;
}

function ReferralList({ direction, runtime, onViewDetail }: ReferralListProps) {
  const { data } = useReferrals(runtime, direction);
  const updateMutation = useUpdateReferralStatus(runtime);
  const [actingId, setActingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const allReferrals = data?.referrals ?? [];
  const referrals = allReferrals.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;
    return true;
  });

  const handleExport = () => {
    exportToCsv(
      `referrals-${new Date().toISOString().split("T")[0]}.csv`,
      referrals.map((r) => ({
        id: r.id,
        patient_name: r.patient_name,
        reason: r.reason,
        priority: r.priority,
        status: r.status,
        direction: direction,
        hospital: direction === "sent" ? r.to_hospital_name : r.from_hospital_name,
      })),
      [
        { key: "id", label: "ID" },
        { key: "patient_name", label: "Patient" },
        { key: "reason", label: "Reason" },
        { key: "priority", label: "Priority" },
        { key: "status", label: "Status" },
        { key: "direction", label: "Direction" },
        { key: "hospital", label: "Hospital" },
      ],
    );
    toast.success(`Exported ${referrals.length} referrals`);
  };

  async function handleStatus(id: string, status: string) {
    setActingId(id);
    try {
      await updateMutation.mutateAsync({ id, input: { status: status as any } });
    } finally {
      setActingId(null);
    }
  }

  const statusOptions = ["all", "pending", "accepted", "rejected", "completed"];
  const priorityOptions = ["all", "emergency", "urgent", "routine"];

  if (allReferrals.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center">
        <ClockIcon className="mx-auto size-5 text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">No {direction} referrals</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">Status:</span>
        {statusOptions.map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? "secondary" : "outline"}
            size="sm"
            className="h-6 text-xs capitalize px-2"
            onClick={() => setStatusFilter(s)}
          >
            {s}
          </Button>
        ))}
        <span className="text-xs text-muted-foreground uppercase tracking-wider ml-2">
          Priority:
        </span>
        {priorityOptions.map((p) => (
          <Button
            key={p}
            variant={priorityFilter === p ? "secondary" : "outline"}
            size="sm"
            className="h-6 text-xs capitalize px-2"
            onClick={() => setPriorityFilter(p)}
          >
            {p}
          </Button>
        ))}
        {(statusFilter !== "all" || priorityFilter !== "all") && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-xs px-2"
            onClick={() => {
              setStatusFilter("all");
              setPriorityFilter("all");
            }}
          >
            Clear
          </Button>
        )}
      </div>
      {referrals.length > 0 && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 h-7 text-xs"
            onClick={handleExport}
          >
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        </div>
      )}
      {referrals.length === 0 && (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          No referrals match the selected filters.
        </div>
      )}
      {referrals.map((r) => (
        <div key={r.id} className="flex items-start gap-3 rounded-lg border p-3">
          <div className="mt-0.5">
            <UserIcon className="size-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{r.patient_name}</span>
                <PriorityBadge priority={r.priority} />
              </div>
              <StatusBadge status={r.status} />
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{r.reason}</p>
            <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
              <BuildingIcon className="size-3" />
              {direction === "sent" ? "To:" : "From:"}{" "}
              {direction === "sent" ? r.to_hospital_name : r.from_hospital_name}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={() => onViewDetail(r)}
              >
                <EyeIcon className="mr-1" data-icon="inline-end" />
                View
              </Button>
              {direction === "received" && r.status === "pending" && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => handleStatus(r.id, "accepted")}
                    disabled={actingId === r.id}
                  >
                    <CircleCheckIcon className="mr-1" data-icon="inline-end" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs text-destructive"
                    onClick={() => handleStatus(r.id, "rejected")}
                    disabled={actingId === r.id}
                  >
                    <CircleXIcon className="mr-1" data-icon="inline-end" />
                    Reject
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReferralsPanel({ runtime }: { runtime: DataLayerRuntime }) {
  const [selectedReferral, setSelectedReferral] = useState<ReferralDetail | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailDirection, setDetailDirection] = useState<"sent" | "received">("sent");

  function handleViewDetail(referral: ReferralDetail, direction: "sent" | "received") {
    setSelectedReferral(referral);
    setDetailDirection(direction);
    setDetailOpen(true);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Referrals</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="incoming">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="incoming">Incoming</TabsTrigger>
            <TabsTrigger value="outgoing">Outgoing</TabsTrigger>
          </TabsList>
          <TabsContent value="incoming" className="mt-3">
            <ReferralList
              direction="received"
              runtime={runtime}
              onViewDetail={(r) => handleViewDetail(r, "received")}
            />
          </TabsContent>
          <TabsContent value="outgoing" className="mt-3">
            <ReferralList
              direction="sent"
              runtime={runtime}
              onViewDetail={(r) => handleViewDetail(r, "sent")}
            />
          </TabsContent>
        </Tabs>

        {selectedReferral && (
          <ReferralDetailSheet
            referral={selectedReferral}
            open={detailOpen}
            onOpenChange={setDetailOpen}
            runtime={runtime}
            direction={detailDirection}
          />
        )}
      </CardContent>
    </Card>
  );
}
