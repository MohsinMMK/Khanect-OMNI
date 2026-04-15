"use client";

import { useState, useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { wardsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { Building, User, CheckCircle, Sparkle } from "@/components/icons/phosphor";
import { Card, CardContent, Badge } from "@khanect/ui";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { BedCard } from "./BedCard";
import { AdmissionDialog } from "./AdmissionDialog";
import { DischargeSheet } from "./DischargeSheet";
import type { WardBed } from "@khanect/data-layer";

const webRuntime = createWebRuntime();

function StatTile({
  label,
  count,
  icon,
  valueClass,
}: {
  label: string;
  count: number;
  icon: React.ReactNode;
  valueClass?: string;
}) {
  return (
    <Card className="rounded-xl">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          {icon}
        </div>
        <div className="min-w-0">
          <p className={cn("text-xl font-semibold tabular-nums leading-none", valueClass)}>
            {count}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground truncate">{label}</p>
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

  const stats = useMemo(() => {
    const allBeds = data.data.flatMap((w) => w.beds);
    const total = allBeds.length;
    const occupied = allBeds.filter((b) => b.status === "occupied").length;
    const available = allBeds.filter((b) => b.status === "available").length;
    const cleaning = allBeds.filter((b) => b.status === "cleaning").length;
    return { total, occupied, available, cleaning };
  }, [data]);

  function handleBedClick(bed: WardBed) {
    setSelectedBed(bed);
    if (bed.status === "available") {
      setAdmissionOpen(true);
    } else if (bed.status === "occupied") {
      setDischargeOpen(true);
    }
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Bed Board</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time ward occupancy and bed management
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          label="Total Beds"
          count={stats.total}
          icon={<Building className="size-4 text-muted-foreground" />}
        />
        <StatTile
          label="Occupied"
          count={stats.occupied}
          icon={<User className="size-4 text-destructive" />}
          valueClass={stats.occupied > 0 ? "text-destructive" : undefined}
        />
        <StatTile
          label="Available"
          count={stats.available}
          icon={<CheckCircle className="size-4 text-emerald-500" />}
          valueClass="text-emerald-500"
        />
        <StatTile
          label="Cleaning"
          count={stats.cleaning}
          icon={<Sparkle className="size-4 text-amber-500" />}
          valueClass="text-amber-500"
        />
      </div>

      {/* Ward sections */}
      <div className="flex flex-col gap-4">
        {data.data.map((ward) => (
          <WardSection
            key={ward.id}
            ward={ward}
            onBedClick={handleBedClick}
          />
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

function WardSection({
  ward,
  onBedClick,
}: {
  ward: { id: string; name: string; beds: WardBed[]; occupied: number; available: number };
  onBedClick: (bed: WardBed) => void;
}) {
  const [open, setOpen] = useState(true);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full items-center gap-2 py-2 text-left">
        <span className="text-sm font-semibold">{ward.name}</span>
        <Badge variant="secondary" className="text-xs">
          {ward.occupied} / {ward.beds.length}
        </Badge>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 pb-2">
          {ward.beds.map((bed) => (
            <BedCard key={bed.id} bed={bed} onClick={() => onBedClick(bed)} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
