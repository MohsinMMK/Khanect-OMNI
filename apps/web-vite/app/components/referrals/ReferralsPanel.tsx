"use client";

import { useState } from "react";
import {
  Button,
  Card,
  CardHeader,
  CardPanel,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  Frame,
  FramePanel,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  ToggleGroup,
  ToggleGroupItem,
  toastManager,
} from "@khanect/ui";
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
import { exportToCsv } from "../../lib/csv-export";
import {
  ReferralDetailSheet,
  ReferralPriorityBadge,
  ReferralStatusBadge,
} from "./ReferralDetailSheet";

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
    toastManager.add({ type: "success", title: `Exported ${referrals.length} referrals` });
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
      <Empty className="py-6 md:py-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ClockIcon />
          </EmptyMedia>
          <EmptyDescription>No {direction} referrals</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <FilterToggleGroup
          label="Status"
          options={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
        />
        <FilterToggleGroup
          label="Priority"
          options={priorityOptions}
          value={priorityFilter}
          onChange={setPriorityFilter}
        />
        {(statusFilter !== "all" || priorityFilter !== "all") && (
          <Button
            variant="ghost"
            size="xs"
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
          <Button variant="outline" size="xs" onClick={handleExport}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        </div>
      )}
      {referrals.length === 0 ? (
        <Empty className="py-6 md:py-6">
          <EmptyDescription>No referrals match the selected filters.</EmptyDescription>
        </Empty>
      ) : (
        <Frame>
          {referrals.map((r) => (
            <FramePanel key={r.id} className="flex items-start gap-3 p-3">
              <UserIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{r.patient_name}</span>
                    <ReferralPriorityBadge priority={r.priority} />
                  </div>
                  <ReferralStatusBadge status={r.status} />
                </div>
                <p className="line-clamp-1 text-xs text-muted-foreground">{r.reason}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <BuildingIcon className="size-3" />
                  {direction === "sent" ? "To:" : "From:"}{" "}
                  {direction === "sent" ? r.to_hospital_name : r.from_hospital_name}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Button size="xs" variant="ghost" onClick={() => onViewDetail(r)}>
                    <EyeIcon data-icon="inline-start" />
                    View
                  </Button>
                  {direction === "received" && r.status === "pending" && (
                    <>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => handleStatus(r.id, "accepted")}
                        disabled={actingId === r.id}
                      >
                        <CircleCheckIcon data-icon="inline-start" />
                        Accept
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        className="text-destructive"
                        onClick={() => handleStatus(r.id, "rejected")}
                        disabled={actingId === r.id}
                      >
                        <CircleXIcon data-icon="inline-start" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </FramePanel>
          ))}
        </Frame>
      )}
    </div>
  );
}

/** One-of filter as a coss ToggleGroup: pressing the selected option again keeps it selected. */
function FilterToggleGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <ToggleGroup
        aria-label={label}
        variant="outline"
        size="sm"
        value={[value]}
        onValueChange={(next) => {
          if (next[0]) onChange(next[0]);
        }}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option} value={option} className="capitalize">
            {option}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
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
        <CardTitle>Referrals</CardTitle>
      </CardHeader>
      <CardPanel>
        <Tabs defaultValue="incoming">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTab value="incoming">Incoming</TabsTab>
            <TabsTab value="outgoing">Outgoing</TabsTab>
          </TabsList>
          <TabsPanel value="incoming" className="mt-3">
            <ReferralList
              direction="received"
              runtime={runtime}
              onViewDetail={(r) => handleViewDetail(r, "received")}
            />
          </TabsPanel>
          <TabsPanel value="outgoing" className="mt-3">
            <ReferralList
              direction="sent"
              runtime={runtime}
              onViewDetail={(r) => handleViewDetail(r, "sent")}
            />
          </TabsPanel>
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
      </CardPanel>
    </Card>
  );
}
