import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { Heart, Pulse, Activity, CheckCircle, ArrowsClockwise } from "@/components/icons/phosphor";
import { listIcuBedsServerFn } from "@/lib/server-fns/icu";

export const Route = createLazyFileRoute("/_authenticated/_provider/icu/nurse-station")({
  component: NurseStationPage,
});

interface BedData {
  id: string;
  bedNumber: string;
  patientName: string | null;
  vitals: {
    hr: number | null;
    bp: string | null;
    spo2: number | null;
    rr: number | null;
    temp: number | null;
  };
  alarm: "critical" | "warning" | "none";
}

function NurseStationPage() {
  const [beds, setBeds] = useState<BedData[]>([]);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [loading, setLoading] = useState(true);

  const refreshBeds = async () => {
    setLoading(true);
    try {
      const data = await listIcuBedsServerFn();
      setBeds(data);
      setLastUpdated(new Date());
    } catch {
      // keep existing beds on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshBeds();
    const interval = setInterval(refreshBeds, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">ICU Nurse Station</h1>
          <p className="text-sm text-muted-foreground">Real-time bed occupancy and vitals</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={refreshBeds}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowsClockwise className={cn("size-4", loading && "animate-spin")} />
            <span>Refresh</span>
          </button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {beds.map((bed) => (
          <BedCard key={bed.id} bed={bed} />
        ))}
      </div>

      {beds.length === 0 && !loading && (
        <div className="text-center py-12 text-muted-foreground">
          No ICU beds found. Configure wards with ICU type to see beds here.
        </div>
      )}
    </div>
  );
}

function BedCard({ bed }: { bed: BedData }) {
  const alarmVariant =
    bed.alarm === "critical" ? "critical" : bed.alarm === "warning" ? "warning" : "normal";

  return (
    <Card className={cn("relative", bed.patientName ? "" : "opacity-60")}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Bed {bed.bedNumber}</CardTitle>
          <Badge variant={alarmVariant} className="capitalize">
            {bed.alarm === "none" ? "Stable" : bed.alarm}
          </Badge>
        </div>
        <CardDescription>
          {bed.patientName ?? <span className="text-muted-foreground italic">Empty</span>}
        </CardDescription>
      </CardHeader>
      {bed.patientName && (
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-2">
            <VitalItem
              icon={<Heart className="size-4 text-rose-500" />}
              label="HR"
              value={bed.vitals.hr !== null ? `${bed.vitals.hr}` : "--"}
            />
            <VitalItem
              icon={<Pulse className="size-4 text-blue-500" />}
              label="BP"
              value={bed.vitals.bp ?? "--"}
            />
            <VitalItem
              icon={<Activity className="size-4 text-emerald-500" />}
              label="SpO2"
              value={bed.vitals.spo2 !== null ? `${bed.vitals.spo2}%` : "--"}
            />
            <VitalItem
              icon={<CheckCircle className="size-4 text-amber-500" />}
              label="RR"
              value={bed.vitals.rr !== null ? `${bed.vitals.rr}` : "--"}
            />
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function VitalItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-md bg-muted p-2">
      {icon}
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-sm font-semibold">{value}</span>
      </div>
    </div>
  );
}
