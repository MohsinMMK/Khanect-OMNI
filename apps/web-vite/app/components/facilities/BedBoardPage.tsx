"use client";

import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { wardsListQueryOptions } from "@khanect/data-layer";
import type { WardBed } from "@khanect/data-layer";
import { Bed, CheckCircle, Sparkle, Wrench } from "@/components/icons/hugeicons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { AdmissionDialog } from "./AdmissionDialog";
import { DischargeSheet } from "./DischargeSheet";

const webRuntime = createWebRuntime();

type BedStatus = "occupied" | "available" | "cleaning" | "maintenance";

const statusConfig: Record<
  BedStatus,
  { accent: string; label: string; icon: React.ReactNode }
> = {
  occupied: {
    accent: "text-primary",
    label: "Occupied",
    icon: <Bed />,
  },
  available: {
    accent: "text-success",
    label: "Available",
    icon: <CheckCircle />,
  },
  cleaning: {
    accent: "text-warning",
    label: "Cleaning",
    icon: <Sparkle />,
  },
  maintenance: {
    accent: "text-destructive",
    label: "Maintenance",
    icon: <Wrench />,
  },
};

function getBedStatus(status: string): BedStatus {
  if (status === "occupied" || status === "available" || status === "cleaning") return status;
  return "maintenance";
}

function BedTile({ bed, onClick }: { bed: WardBed; onClick: () => void }) {
  const config = statusConfig[getBedStatus(bed.status)];

  return (
    <button
      onClick={onClick}
      className="group flex min-h-24 w-full flex-col justify-between rounded-3xl border bg-muted/30 p-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn("size-2 rounded-full bg-muted-foreground", config.accent)} />
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-2xl bg-background text-muted-foreground transition-colors group-hover:text-foreground",
            config.accent,
          )}
        >
          {config.icon}
        </span>
      </div>
      <div>
        <span className="text-2xl font-semibold leading-none tracking-tight">{bed.bed_number}</span>
        <p className="mt-1 truncate text-xs text-muted-foreground">{config.label}</p>
      </div>
    </button>
  );
}

function WardCard({
  ward,
  onBedClick,
}: {
  ward: { id: string; name: string; beds: WardBed[]; occupied: number; available: number };
  onBedClick: (bed: WardBed) => void;
}) {
  const occupancy = useMemo(() => {
    if (ward.beds.length === 0) return 0;
    return Math.round((ward.occupied / ward.beds.length) * 100);
  }, [ward.beds.length, ward.occupied]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-lg tracking-tight">{ward.name}</CardTitle>
          <CardDescription>
            {ward.available} available · {ward.occupied} occupied
          </CardDescription>
        </div>
        <div className="rounded-3xl bg-muted px-4 py-2 text-right">
          <p className="text-2xl font-semibold tabular-nums leading-none">{occupancy}%</p>
          <p className="mt-1 text-xs text-muted-foreground">Occupancy</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {ward.beds.map((bed) => (
            <BedTile key={bed.id} bed={bed} onClick={() => onBedClick(bed)} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function BedBoardPage() {
  const { data } = useSuspenseQuery(wardsListQueryOptions(webRuntime));
  const [selectedBed, setSelectedBed] = useState<WardBed | null>(null);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [dischargeOpen, setDischargeOpen] = useState(false);

  function handleBedClick(bed: WardBed) {
    setSelectedBed(bed);
    if (bed.status === "available") {
      setAdmissionOpen(true);
    } else if (bed.status === "occupied") {
      setDischargeOpen(true);
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl tracking-tight">Bed Board</CardTitle>
          <CardDescription>Real-time ward occupancy and bed management.</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {data.data.map((ward) => (
          <WardCard key={ward.id} ward={ward} onBedClick={handleBedClick} />
        ))}
      </div>

      <AdmissionDialog
        open={admissionOpen}
        onOpenChange={setAdmissionOpen}
        bed={selectedBed}
        runtime={webRuntime}
      />
      <DischargeSheet
        open={dischargeOpen}
        onOpenChange={setDischargeOpen}
        bed={selectedBed}
        runtime={webRuntime}
      />
    </div>
  );
}
