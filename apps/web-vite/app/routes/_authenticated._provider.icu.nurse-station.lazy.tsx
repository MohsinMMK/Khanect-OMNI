import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { ActivityIcon, CircleCheckIcon, GaugeIcon, HeartIcon, RefreshCwIcon } from "lucide-react";
import { listIcuBedsServerFn } from "@/lib/server-fns/icu";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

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
    <PageSurface>
      <PageHeader
        title="ICU Nurse Station"
        description="Real-time bed occupancy and vitals"
        actions={
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={refreshBeds} disabled={loading}>
              <RefreshCwIcon
                className={cn("size-4", loading && "animate-spin")}
                data-icon="inline-start"
              />
              Refresh
            </Button>
            <span className="text-sm text-muted-foreground">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {beds.map((bed) => (
          <BedCard key={bed.id} bed={bed} />
        ))}
      </div>

      {beds.length === 0 && !loading && (
        <div className="py-12 text-center text-muted-foreground">
          No ICU beds found. Configure wards with ICU type to see beds here.
        </div>
      )}
    </PageSurface>
  );
}

function BedCard({ bed }: { bed: BedData }) {
  const alarmVariant =
    bed.alarm === "critical"
      ? "destructive"
      : bed.alarm === "warning"
        ? "outline"
        : "secondary";

  return (
    <Card className={cn("relative shadow-xs", bed.patientName ? "" : "opacity-60")}>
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
              icon={<HeartIcon className="size-4 text-destructive" />}
              label="HR"
              value={bed.vitals.hr !== null ? `${bed.vitals.hr}` : "--"}
            />
            <VitalItem
              icon={<GaugeIcon className="size-4 text-muted-foreground" />}
              label="BP"
              value={bed.vitals.bp ?? "--"}
            />
            <VitalItem
              icon={<ActivityIcon className="size-4 text-primary" />}
              label="SpO2"
              value={bed.vitals.spo2 !== null ? `${bed.vitals.spo2}%` : "--"}
            />
            <VitalItem
              icon={<CircleCheckIcon className="size-4 text-muted-foreground" />}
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
    <div className="flex items-center gap-2 rounded-3xl bg-muted p-2">
      {icon}
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-sm font-semibold">{value}</span>
      </div>
    </div>
  );
}
