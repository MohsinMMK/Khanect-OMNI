import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, cn } from "@khanect/ui";
import { Heartbeat, CaretDown, Thermometer, Drop, Heart } from "@/components/icons/hugeicons";

interface PatientVitals {
  id: string;
  name: string;
  bp: string;
  bpNormal: boolean;
  hr: number;
  hrNormal: boolean;
  temp: number;
  tempNormal: boolean;
  spo2: number;
  spo2Normal: boolean;
  sparklines: {
    bp: number[];
    hr: number[];
    temp: number[];
    spo2: number[];
  };
}

const patients: PatientVitals[] = [
  {
    id: "1",
    name: "John Doe",
    bp: "120/80",
    bpNormal: true,
    hr: 72,
    hrNormal: true,
    temp: 98.6,
    tempNormal: true,
    spo2: 98,
    spo2Normal: true,
    sparklines: {
      bp: [60, 65, 70, 75, 80],
      hr: [68, 70, 72, 71, 72],
      temp: [98.4, 98.5, 98.6, 98.6, 98.6],
      spo2: [97, 97, 98, 98, 98],
    },
  },
  {
    id: "2",
    name: "Jane Smith",
    bp: "135/88",
    bpNormal: false,
    hr: 78,
    hrNormal: true,
    temp: 99.1,
    tempNormal: false,
    spo2: 96,
    spo2Normal: false,
    sparklines: {
      bp: [70, 75, 80, 82, 88],
      hr: [74, 76, 78, 77, 78],
      temp: [98.8, 98.9, 99.0, 99.1, 99.1],
      spo2: [97, 97, 96, 96, 96],
    },
  },
  {
    id: "3",
    name: "Robert Brown",
    bp: "118/76",
    bpNormal: true,
    hr: 68,
    hrNormal: true,
    temp: 98.4,
    tempNormal: true,
    spo2: 99,
    spo2Normal: true,
    sparklines: {
      bp: [72, 74, 76, 75, 76],
      hr: [66, 67, 68, 68, 68],
      temp: [98.2, 98.3, 98.4, 98.4, 98.4],
      spo2: [98, 98, 99, 99, 99],
    },
  },
  {
    id: "4",
    name: "Emily Davis",
    bp: "142/92",
    bpNormal: false,
    hr: 85,
    hrNormal: false,
    temp: 98.7,
    tempNormal: true,
    spo2: 97,
    spo2Normal: true,
    sparklines: {
      bp: [80, 85, 88, 90, 92],
      hr: [78, 80, 82, 84, 85],
      temp: [98.5, 98.6, 98.6, 98.7, 98.7],
      spo2: [98, 98, 97, 97, 97],
    },
  },
  {
    id: "5",
    name: "Michael Wilson",
    bp: "110/70",
    bpNormal: true,
    hr: 65,
    hrNormal: true,
    temp: 98.2,
    tempNormal: true,
    spo2: 99,
    spo2Normal: true,
    sparklines: {
      bp: [68, 69, 70, 70, 70],
      hr: [64, 65, 65, 66, 65],
      temp: [98.1, 98.1, 98.2, 98.2, 98.2],
      spo2: [99, 99, 99, 99, 99],
    },
  },
];

function Sparkline({ data, normal }: { data: number[]; normal: boolean }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  return (
    <div className="flex items-end gap-px h-6">
      {data.map((v, i) => {
        const height = `${((v - min) / range) * 100}%`;
        return (
          <div
            key={i}
            className={cn(
              "w-1.5 rounded-sm",
              normal ? "bg-muted-foreground/40" : "bg-destructive/50",
            )}
            style={{ height: `max(${height}, 15%)` }}
          />
        );
      })}
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  normal: boolean;
  icon: React.ReactNode;
  sparklineData: number[];
}

function MetricCard({ label, value, unit, normal, icon, sparklineData }: MetricCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-2xl border p-2.5",
        normal ? "border-border bg-muted/40" : "border-destructive/20 bg-destructive/10",
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className={cn("size-4", normal ? "text-muted-foreground" : "text-destructive")}>
            {icon}
          </span>
          <span
            className={cn(
              "text-xs font-medium",
              normal ? "text-muted-foreground" : "text-destructive",
            )}
          >
            {label}
          </span>
        </div>
        <Sparkline data={sparklineData} normal={normal} />
      </div>
      <div className="flex items-baseline gap-1">
        <span className={cn("text-lg font-bold", normal ? "text-foreground" : "text-destructive")}>
          {value}
        </span>
        <span className={cn("text-xs", normal ? "text-muted-foreground" : "text-destructive/80")}>
          {unit}
        </span>
      </div>
    </div>
  );
}

const cardClassName =
  "h-full gap-0 border border-border bg-secondary p-1.5 text-card-foreground shadow-none";

export function PatientVitalsWidget() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const patient = patients[selectedIndex];

  return (
    <Card className={cardClassName}>
      <CardHeader className="flex flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-sm font-medium">Patient Vitals</CardTitle>
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/80"
            aria-label="Select patient"
            aria-expanded={open}
          >
            <Heartbeat className="size-3.5" />
            <span className="max-w-[80px] truncate">{patient.name}</span>
            <CaretDown className="size-3" />
          </button>
          {open && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
              <div className="absolute right-0 z-20 mt-1 w-40 rounded-3xl border bg-popover shadow-md">
                {patients.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedIndex(i);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center px-2.5 py-1.5 text-left text-xs hover:bg-accent",
                      i === selectedIndex && "bg-accent font-medium",
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </CardHeader>
      <CardContent className="rounded-3xl border border-border bg-card px-4 pb-4 pt-4">
        <div className="grid grid-cols-2 gap-2">
          <MetricCard
            label="Blood Pressure"
            value={patient.bp}
            unit="mmHg"
            normal={patient.bpNormal}
            icon={<Heart className="size-4" />}
            sparklineData={patient.sparklines.bp}
          />
          <MetricCard
            label="Heart Rate"
            value={String(patient.hr)}
            unit="bpm"
            normal={patient.hrNormal}
            icon={<Heartbeat className="size-4" />}
            sparklineData={patient.sparklines.hr}
          />
          <MetricCard
            label="Temperature"
            value={String(patient.temp)}
            unit="°F"
            normal={patient.tempNormal}
            icon={<Thermometer className="size-4" />}
            sparklineData={patient.sparklines.temp}
          />
          <MetricCard
            label="SpO2"
            value={`${patient.spo2}%`}
            unit=""
            normal={patient.spo2Normal}
            icon={<Drop className="size-4" />}
            sparklineData={patient.sparklines.spo2}
          />
        </div>
      </CardContent>
    </Card>
  );
}
