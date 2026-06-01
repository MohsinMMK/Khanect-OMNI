"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { Bed, CheckCircle, WarningCircle, Wrench } from "@/components/icons/hugeicons";

type BedStatus = "occupied" | "available" | "cleaning" | "maintenance";

interface BedItem {
  id: string;
  number: string;
  status: BedStatus;
  patientName?: string;
}

interface Ward {
  id: string;
  name: string;
  subtitle: string;
  beds: BedItem[];
}

const statusConfig: Record<BedStatus, { accent: string; label: string; icon: React.ReactNode }> = {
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
    icon: <WarningCircle />,
  },
  maintenance: {
    accent: "text-destructive",
    label: "Maintenance",
    icon: <Wrench />,
  },
};

function createMockData(): Ward[] {
  return [
    {
      id: "ward-a",
      name: "Ward A",
      subtitle: "ICU",
      beds: [
        ...Array.from({ length: 10 }, (_, i) => ({
          id: `a-${i + 1}`,
          number: `${101 + i}`,
          status: "occupied" as BedStatus,
          patientName: `Patient ${i + 1}`,
        })),
        { id: "a-11", number: "111", status: "cleaning" as BedStatus },
        { id: "a-12", number: "112", status: "available" as BedStatus },
      ],
    },
    {
      id: "ward-b",
      name: "Ward B",
      subtitle: "General",
      beds: [
        ...Array.from({ length: 8 }, (_, i) => ({
          id: `b-${i + 1}`,
          number: `${201 + i}`,
          status: "occupied" as BedStatus,
          patientName: `Patient ${i + 11}`,
        })),
        { id: "b-9", number: "209", status: "cleaning" as BedStatus },
        { id: "b-10", number: "210", status: "cleaning" as BedStatus },
        { id: "b-11", number: "211", status: "available" as BedStatus },
        { id: "b-12", number: "212", status: "available" as BedStatus },
      ],
    },
    {
      id: "ward-c",
      name: "Ward C",
      subtitle: "Pediatric",
      beds: [
        ...Array.from({ length: 6 }, (_, i) => ({
          id: `c-${i + 1}`,
          number: `${301 + i}`,
          status: "occupied" as BedStatus,
          patientName: `Patient ${i + 19}`,
        })),
        { id: "c-7", number: "307", status: "maintenance" as BedStatus },
        ...Array.from({ length: 5 }, (_, i) => ({
          id: `c-${8 + i}`,
          number: `${308 + i}`,
          status: "available" as BedStatus,
        })),
      ],
    },
  ];
}

function BedCard({ bed }: { bed: BedItem }) {
  const config = statusConfig[bed.status];

  const handleClick = () => {
    if (bed.status === "occupied" && bed.patientName) {
      window.alert(`Bed ${bed.number}\nPatient: ${bed.patientName}\nStatus: ${config.label}`);
    } else {
      window.alert(`Bed ${bed.number}\nStatus: ${config.label}`);
    }
  };

  return (
    <button
      onClick={handleClick}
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
        <span className="text-2xl font-semibold leading-none tracking-tight">{bed.number}</span>
        <p className="mt-1 truncate text-xs text-muted-foreground">{config.label}</p>
      </div>
    </button>
  );
}

function WardSection({ ward }: { ward: Ward }) {
  const occupancy = useMemo(() => {
    const occupied = ward.beds.filter((b) => b.status === "occupied").length;
    return Math.round((occupied / ward.beds.length) * 100);
  }, [ward.beds]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-lg tracking-tight">{ward.name}</CardTitle>
          <CardDescription>{ward.subtitle}</CardDescription>
        </div>
        <div className="rounded-3xl bg-muted px-4 py-2 text-right">
          <p className="text-2xl font-semibold tabular-nums leading-none">{occupancy}%</p>
          <p className="mt-1 text-xs text-muted-foreground">Occupancy</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {ward.beds.map((bed) => (
            <BedCard key={bed.id} bed={bed} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function BedBoardView() {
  const wards = useMemo(() => createMockData(), []);

  return (
    <div className="flex flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl tracking-tight">Bed Board</CardTitle>
          <CardDescription>Real-time ward occupancy and bed management.</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {wards.map((ward) => (
          <WardSection key={ward.id} ward={ward} />
        ))}
      </div>
    </div>
  );
}
