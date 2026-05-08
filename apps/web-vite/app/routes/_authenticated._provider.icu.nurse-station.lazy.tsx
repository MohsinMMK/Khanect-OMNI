import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { Heart, Pulse, Activity, CheckCircle, ArrowsClockwise } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_authenticated/_provider/icu/nurse-station")({
  component: NurseStationPage,
});

interface BedData {
  id: string;
  bedNumber: string;
  patientName: string | null;
  vitals: {
    hr: number;
    bp: string;
    spo2: number;
    rr: number;
  };
  alarm: "critical" | "warning" | "none";
}

const NAMES = [
  "Ravi Kumar",
  "Sita Devi",
  "Amit Shah",
  null,
  "Priya Rao",
  null,
  "John Doe",
  "Anita Singh",
  null,
  "Rajesh Khanna",
  "Meena Kumari",
  null,
];

function generateMockBeds(): BedData[] {
  return Array.from({ length: 12 }, (_, i) => {
    const patientName = NAMES[i];
    const hr = patientName ? Math.floor(Math.random() * 60) + 60 : 0;
    const bp = patientName
      ? `${Math.floor(Math.random() * 40) + 100}/${Math.floor(Math.random() * 20) + 60}`
      : "0/0";
    const spo2 = patientName ? Math.floor(Math.random() * 15) + 85 : 0;
    const rr = patientName ? Math.floor(Math.random() * 20) + 12 : 0;
    let alarm: BedData["alarm"] = "none";
    if (patientName) {
      if (spo2 < 90 || hr > 130 || rr > 30) alarm = "critical";
      else if (spo2 < 95 || hr > 110 || rr > 25) alarm = "warning";
    }
    return {
      id: `bed-${i + 1}`,
      bedNumber: `ICU-${i + 1}`,
      patientName,
      vitals: { hr, bp, spo2, rr },
      alarm,
    };
  });
}

function randomizeVitals(bed: BedData): BedData {
  if (!bed.patientName) return bed;
  const hr = Math.floor(Math.random() * 60) + 60;
  const bp = `${Math.floor(Math.random() * 40) + 100}/${Math.floor(Math.random() * 20) + 60}`;
  const spo2 = Math.floor(Math.random() * 15) + 85;
  const rr = Math.floor(Math.random() * 20) + 12;
  let alarm: BedData["alarm"] = "none";
  if (spo2 < 90 || hr > 130 || rr > 30) alarm = "critical";
  else if (spo2 < 95 || hr > 110 || rr > 25) alarm = "warning";
  return { ...bed, vitals: { hr, bp, spo2, rr }, alarm };
}

function NurseStationPage() {
  const [beds, setBeds] = useState<BedData[]>(generateMockBeds);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setBeds((prev) => prev.map(randomizeVitals));
      setLastUpdated(new Date());
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">ICU Nurse Station</h1>
          <p className="text-sm text-muted-foreground">Real-time bed occupancy and vitals</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ArrowsClockwise className="size-4" />
          <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {beds.map((bed) => (
          <BedCard key={bed.id} bed={bed} />
        ))}
      </div>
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
              value={`${bed.vitals.hr}`}
            />
            <VitalItem
              icon={<Pulse className="size-4 text-blue-500" />}
              label="BP"
              value={bed.vitals.bp}
            />
            <VitalItem
              icon={<Activity className="size-4 text-emerald-500" />}
              label="SpO2"
              value={`${bed.vitals.spo2}%`}
            />
            <VitalItem
              icon={<CheckCircle className="size-4 text-amber-500" />}
              label="RR"
              value={`${bed.vitals.rr}`}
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
