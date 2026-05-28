"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { Bed, CheckCircle, WarningCircle, Wrench } from "@/components/icons/phosphor";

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

const statusConfig: Record<
  BedStatus,
  { bg: string; text: string; label: string; icon: React.ReactNode }
> = {
  occupied: {
    bg: "bg-primary/10",
    text: "text-primary",
    label: "Occupied",
    icon: <Bed className="size-3.5" />,
  },
  available: {
    bg: "bg-success/10",
    text: "text-success",
    label: "Available",
    icon: <CheckCircle className="size-3.5" />,
  },
  cleaning: {
    bg: "bg-warning/10",
    text: "text-warning",
    label: "Cleaning",
    icon: <WarningCircle className="size-3.5" />,
  },
  maintenance: {
    bg: "bg-destructive/10",
    text: "text-destructive",
    label: "Maintenance",
    icon: <Wrench className="size-3.5" />,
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
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "w-full aspect-square",
        config.bg,
        config.text,
        "border-transparent",
      )}
    >
      <span className="text-[10px] font-medium opacity-70 uppercase tracking-wide">
        {config.label}
      </span>
      <span className="text-lg font-bold leading-none">{bed.number}</span>
      <span className="opacity-70">{config.icon}</span>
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
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">{ward.name}</CardTitle>
            <p className="text-xs text-muted-foreground">{ward.subtitle}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tabular-nums leading-none">{occupancy}%</p>
            <p className="text-xs text-muted-foreground mt-0.5">Occupancy</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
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
    <div className="flex flex-col gap-5 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Bed Board</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time ward occupancy and bed management
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {wards.map((ward) => (
          <WardSection key={ward.id} ward={ward} />
        ))}
      </div>
    </div>
  );
}
