"use client";

import { useId } from "react";
import type { PatientRecordDetail } from "@khanect/data-layer";
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardPanel,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Frame,
  FrameDescription,
  FramePanel,
  FrameTitle,
} from "@khanect/ui";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  CalendarIcon,
  CircleCheckIcon,
  FileTextIcon,
  HeartPulseIcon,
  StethoscopeIcon,
} from "lucide-react";
import type { WorkspaceTab } from "../workspace/PatientWorkspace";
import type { DataLayerRuntime } from "@khanect/data-layer";

interface SummaryTabProps {
  record: PatientRecordDetail;
  onTabChange: (tab: WorkspaceTab) => void;
  runtime?: DataLayerRuntime;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const chartConfig = {
  pulse: { label: "Pulse (bpm)", color: "var(--chart-1)" },
  spo2: { label: "SpO₂ (%)", color: "var(--chart-2)" },
};

export function SummaryTab({ record, onTabChange, runtime }: SummaryTabProps) {
  const { vitals, diagnoses, tasks, appointments, clinicalNotes, documents } = record;
  const appointmentsTitleId = useId();
  const documentsTitleId = useId();

  const latestVital = vitals[0];
  const activeDx = diagnoses.filter((d) => d.status === "active");
  const openTasks = tasks.filter((t) => t.status !== "completed");
  const upcomingAppts = appointments
    .filter((a) => new Date(a.scheduled_at) >= new Date())
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())
    .slice(0, 3);

  // Vitals chart data — last 8 readings, oldest first
  const chartData = vitals
    .slice(0, 8)
    .reverse()
    .map((v) => ({
      date: new Date(v.recordedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      pulse: v.pulseBpm ?? undefined,
      spo2: v.oxygenSaturationPct ?? undefined,
    }));

  return (
    <div className="flex flex-col gap-6 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiCard
          label="Latest pulse"
          value={latestVital?.pulseBpm != null ? `${latestVital.pulseBpm} bpm` : "—"}
          icon={<HeartPulseIcon className="text-chart-1" />}
          sub={latestVital ? formatDate(latestVital.recordedAt) : undefined}
          onClick={() => onTabChange("vitals")}
        />
        <KpiCard
          label="Latest BP"
          value={
            latestVital?.systolicBp != null && latestVital?.diastolicBp != null
              ? `${latestVital.systolicBp}/${latestVital.diastolicBp}`
              : "—"
          }
          icon={<HeartPulseIcon className="text-destructive" />}
          sub={latestVital ? "mmHg" : undefined}
          onClick={() => onTabChange("vitals")}
        />
        <KpiCard
          label="Active diagnoses"
          value={String(activeDx.length)}
          icon={<StethoscopeIcon className="text-chart-3" />}
          sub={activeDx[0]?.label}
          onClick={() => onTabChange("clinical")}
        />
        <KpiCard
          label="Open tasks"
          value={String(openTasks.length)}
          icon={<CircleCheckIcon className="text-primary" />}
          sub={openTasks[0]?.title}
          onClick={() => onTabChange("visits")}
        />
      </div>

      {/* Vitals trend */}
      {chartData.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pulse &amp; SpO₂ trend</CardTitle>
          </CardHeader>
          <CardPanel>
            <ChartContainer config={chartConfig} className="h-44 w-full">
              <AreaChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="pulse"
                  stroke="var(--color-pulse)"
                  fill="var(--color-pulse)"
                  fillOpacity={0.1}
                  strokeWidth={2}
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="spo2"
                  stroke="var(--color-spo2)"
                  fill="var(--color-spo2)"
                  fillOpacity={0.1}
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ChartContainer>
          </CardPanel>
        </Card>
      ) : (
        <Card>
          <CardPanel>
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No vitals recorded</EmptyTitle>
                <EmptyDescription>Use "Record vitals" to add the first reading.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardPanel>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Upcoming appointments */}
        <Card>
          <CardHeader>
            <CardTitle id={appointmentsTitleId} className="flex items-center gap-2 text-base">
              <CalendarIcon aria-hidden="true" className="size-4 text-muted-foreground" />
              Upcoming appointments
            </CardTitle>
          </CardHeader>
          <CardPanel>
            {upcomingAppts.length > 0 ? (
              <Frame role="list" aria-labelledby={appointmentsTitleId}>
                {upcomingAppts.map((a) => (
                  <FramePanel
                    key={a.id}
                    role="listitem"
                    className="flex items-center justify-between gap-2 p-3"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <FrameTitle>{a.reason ?? "Appointment"}</FrameTitle>
                      <FrameDescription>{formatDateTime(a.scheduled_at)}</FrameDescription>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {a.status}
                    </Badge>
                  </FramePanel>
                ))}
              </Frame>
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
            )}
          </CardPanel>
        </Card>

        {/* Recent notes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent notes</CardTitle>
          </CardHeader>
          <CardPanel>
            {clinicalNotes.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {clinicalNotes.slice(0, 3).map((note) => (
                  <li key={note.id}>
                    <Button
                      variant="outline"
                      className="h-auto w-full flex-col items-start gap-0.5 whitespace-normal p-3 text-left sm:h-auto"
                      onClick={() => onTabChange("notes")}
                    >
                      <span className="w-full truncate text-sm font-medium">{note.title}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {note.noteType} · {formatDate(note.recordedAt)}
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No clinical notes yet.</p>
            )}
          </CardPanel>
        </Card>
      </div>

      {/* Documents */}
      <Card>
        <CardHeader>
          <CardTitle id={documentsTitleId} className="flex items-center gap-2 text-base">
            <FileTextIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            Documents
          </CardTitle>
        </CardHeader>
        <CardPanel>
          {documents.length > 0 ? (
            <Frame role="list" aria-labelledby={documentsTitleId}>
              {documents.slice(0, 5).map((doc) => (
                <FramePanel
                  key={doc.id}
                  role="listitem"
                  className="flex items-center justify-between gap-2 p-3"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <FrameTitle className="truncate">{doc.name}</FrameTitle>
                    <FrameDescription>
                      {doc.type.replace("_", " ")} · {formatDate(doc.createdAt)}
                    </FrameDescription>
                  </div>
                  {runtime && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="shrink-0"
                      onClick={async () => {
                        try {
                          const { signedUrl } = await runtime.patients.getDocumentSignedUrl(doc.id);
                          window.open(signedUrl, "_blank");
                        } catch {
                          // ignore
                        }
                      }}
                    >
                      Download
                    </Button>
                  )}
                </FramePanel>
              ))}
            </Frame>
          ) : (
            <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
          )}
        </CardPanel>
      </Card>
    </div>
  );
}

/**
 * A KPI that opens its tab. The whole card is the mouse target and the action Button is the
 * keyboard target. The Button has no handler of its own: its click bubbles to the card, so
 * either path calls `onClick` exactly once.
 */
function KpiCard({
  label,
  value,
  icon,
  sub,
  onClick,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  sub?: string;
  onClick: () => void;
}) {
  return (
    <Card className="cursor-pointer" onClick={onClick}>
      <CardHeader>
        <CardDescription className="truncate">{label}</CardDescription>
        <CardTitle className="text-2xl font-bold tabular-nums">{value}</CardTitle>
        {sub && <CardDescription className="truncate">{sub}</CardDescription>}
        <CardAction>
          <Button variant="ghost" size="icon-sm" aria-label={`Open ${label}`}>
            {icon}
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
