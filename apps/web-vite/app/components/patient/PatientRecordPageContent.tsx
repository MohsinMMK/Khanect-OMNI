"use client";

import { useId, type ReactNode } from "react";
import type { PatientRecordDetail } from "@khanect/data-layer";
import {
  Alert,
  AlertDescription,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardPanel,
  CardDescription,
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
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  Separator,
  Tabs,
  TabsPanel,
  TabsList,
  TabsTab,
} from "@khanect/ui";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ChartColumnIcon,
  CircleAlertIcon,
  ClipboardListIcon,
  ClockIcon,
  FileTextIcon,
  IdCardIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon,
  ShieldOffIcon,
  StethoscopeIcon,
} from "lucide-react";
import { StatCard } from "../shell/page-kit";

interface PatientRecordPageContentProps {
  record: PatientRecordDetail;
  onBack: () => void;
}

type Vital = PatientRecordDetail["vitals"][number];

const chartConfig = {
  pulse: {
    label: "Pulse",
    color: "var(--chart-1)",
  },
  oxygen: {
    label: "SpO2",
    color: "var(--chart-2)",
  },
};

function patientName(record: PatientRecordDetail) {
  return `${record.patient.first_name} ${record.patient.last_name}`.trim() || "Patient";
}

function initials(record: PatientRecordDetail) {
  const first = record.patient.first_name.charAt(0);
  const last = record.patient.last_name.charAt(0);
  return `${first}${last}`.trim().toUpperCase() || "P";
}

function formatDateTime(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusTone(status?: string | null) {
  const normalized = status?.toLowerCase() ?? "";
  if (
    ["active", "final", "available", "completed", "granted", "verified", "linked"].includes(
      normalized,
    )
  ) {
    return "default" as const;
  }
  if (["pending", "scheduled", "preliminary"].includes(normalized)) {
    return "secondary" as const;
  }
  return "outline" as const;
}

function latestVital(vitals: Vital[]) {
  return vitals[0] ?? null;
}

function vitalsChartData(vitals: Vital[]) {
  return [...vitals]
    .reverse()
    .slice(-8)
    .map((vital) => ({
      recordedAt: formatDate(vital.recordedAt),
      pulse: vital.pulseBpm ?? null,
      oxygen: vital.oxygenSaturationPct ?? null,
    }));
}

function EmptyModule({ title, description }: { title: string; description: string }) {
  return (
    <Empty className="min-h-36">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

/** One fact (label over value) as a coss FramePanel in a Frame list. */
function FactPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <FramePanel role="listitem" className="flex flex-col gap-1 p-3">
      <FrameDescription>{label}</FrameDescription>
      <div className="text-sm font-medium">{children}</div>
    </FramePanel>
  );
}

/** A record timeline entry as a coss FramePanel (Frame list item). */
function TimelineItem({
  children,
  meta,
  title,
  icon: Icon,
}: {
  children?: ReactNode;
  meta: string;
  title: string;
  icon: typeof ClockIcon;
}) {
  return (
    <FramePanel role="listitem" className="flex gap-3 p-3">
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <FrameTitle>{title}</FrameTitle>
          <div className="text-xs text-muted-foreground">{meta}</div>
        </div>
        {children ? <div className="text-sm text-muted-foreground">{children}</div> : null}
      </div>
    </FramePanel>
  );
}

export function PatientRecordPageContent({ record, onBack }: PatientRecordPageContentProps) {
  const patient = record.patient;
  const latest = latestVital(record.vitals);
  const chartData = vitalsChartData(record.vitals);
  const abhaNumber = record.abdm.abhaNumber ?? patient.abha_id;
  const activeDiagnosis = record.diagnoses.find(
    (diagnosis) => diagnosis.status.toLowerCase() === "active",
  );
  const identityTitleId = useId();
  const timelineTitleId = useId();
  const notesTitleId = useId();
  const timelineCount =
    record.labResults.length +
    record.diagnoses.length +
    record.documents.length +
    record.imagingStudies.length +
    record.appointments.length;

  return (
    <div className="flex flex-col gap-6 p-4">
      <Card>
        <CardPanel className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar className="size-10">
                <AvatarFallback>{initials(record)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col gap-2">
                <Button variant="ghost" size="sm" className="self-start px-0" onClick={onBack}>
                  <ArrowLeftIcon data-icon="inline-start" />
                  Back to patients
                </Button>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading text-2xl font-bold text-foreground">
                    {patientName(record)}
                  </h1>
                  {patient.blood_group ? (
                    <Badge variant="secondary">{patient.blood_group}</Badge>
                  ) : null}
                  {abhaNumber ? <Badge variant="outline">ABHA {abhaNumber}</Badge> : null}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <PhoneIcon aria-hidden="true" className="size-4" />
                    {patient.phone ?? "No phone"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MailIcon aria-hidden="true" className="size-4" />
                    {patient.email ?? "No email"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IdCardIcon aria-hidden="true" className="size-4" />
                    {patient.gender ?? "Gender not recorded"}
                  </span>
                </div>
              </div>
            </div>

            <Frame role="list" aria-label="Record status" className="lg:min-w-80">
              <FactPanel label="Date of birth">{formatDate(patient.date_of_birth)}</FactPanel>
              <FramePanel role="listitem" className="flex flex-col gap-1 p-3">
                <FrameDescription>ABDM</FrameDescription>
                <div className="flex items-center gap-2 text-sm font-medium [&_svg]:size-4">
                  {record.abdm.linked ? <ShieldCheckIcon /> : <ShieldOffIcon />}
                  {record.abdm.linked ? "Linked" : "Not linked"}
                </div>
              </FramePanel>
            </Frame>
          </div>

          {record.warnings.length > 0 ? (
            <div className="flex flex-col gap-2">
              {record.warnings.map((warning) => (
                <Alert key={warning}>
                  <CircleAlertIcon />
                  <AlertDescription>{warning}</AlertDescription>
                </Alert>
              ))}
            </div>
          ) : null}
        </CardPanel>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Pulse"
          value={latest?.pulseBpm ? `${latest.pulseBpm} bpm` : "-"}
          trendTone="neutral"
          footerSecondary={
            latest ? `Recorded ${formatDateTime(latest.recordedAt)}` : "No vitals recorded"
          }
        />
        <StatCard
          title="Blood pressure"
          value={
            latest?.systolicBp && latest.diastolicBp
              ? `${latest.systolicBp}/${latest.diastolicBp}`
              : "-"
          }
          trendTone="neutral"
          footerSecondary="Latest reading"
        />
        <StatCard
          title="Active diagnosis"
          value={activeDiagnosis ? "1 active" : "-"}
          trendTone="neutral"
          footerSecondary={activeDiagnosis?.code ?? "No active diagnosis"}
        />
        <StatCard
          title="Open tasks"
          value={`${record.tasks.filter((task) => task.status.toLowerCase() !== "completed").length}`}
          trendTone="neutral"
          footerSecondary={`${record.tasks.length} total tasks`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Latest vitals</CardTitle>
            <CardDescription>
              Pulse and oxygen saturation trend from recent readings.
            </CardDescription>
            <CardAction>
              <Badge variant={latest ? "default" : "secondary"}>
                {latest ? "Live record" : "No data"}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardPanel>
            {chartData.length > 0 ? (
              <div className="flex flex-col gap-4">
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <AreaChart data={chartData} margin={{ left: 4, right: 12, top: 12, bottom: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="recordedAt" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} width={32} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="pulse"
                      stroke="var(--color-pulse)"
                      fill="var(--color-pulse)"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="oxygen"
                      stroke="var(--color-oxygen)"
                      fill="var(--color-oxygen)"
                      fillOpacity={0.12}
                    />
                  </AreaChart>
                </ChartContainer>
                {latest?.oxygenSaturationPct ? (
                  <Progress value={latest.oxygenSaturationPct} aria-label="Latest oxygen saturation">
                    <div className="flex items-center justify-between gap-3">
                      <ProgressLabel>SpO2</ProgressLabel>
                      <ProgressValue className="text-muted-foreground" />
                    </div>
                    {/* coss Progress renders children instead of its default track, so compose it. */}
                    <ProgressTrack>
                      <ProgressIndicator />
                    </ProgressTrack>
                  </Progress>
                ) : null}
              </div>
            ) : (
              <EmptyModule
                title="No vitals yet"
                description="Vitals will appear after the first clinical reading."
              />
            )}
          </CardPanel>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle id={identityTitleId}>Identity and safety</CardTitle>
            <CardDescription>Clinical identifiers available to the provider team.</CardDescription>
          </CardHeader>
          <CardPanel>
            <Frame role="list" aria-labelledby={identityTitleId}>
              <FactPanel label="Allergies">{patient.allergies ?? "None recorded"}</FactPanel>
              <FactPanel label="Address">{patient.address ?? "Not recorded"}</FactPanel>
              <FactPanel label="Emergency contact">
                {patient.emergency_contact ?? "Not recorded"}
              </FactPanel>
              <FactPanel label="Consent">{record.abdm.consentStatus ?? "Not recorded"}</FactPanel>
            </Frame>
          </CardPanel>
        </Card>
      </div>

      <Tabs defaultValue="timeline" className="gap-4">
        <TabsList className="flex w-full justify-start overflow-x-auto">
          <TabsTab value="timeline">
            <ChartColumnIcon data-icon="inline-start" />
            Timeline
          </TabsTab>
          <TabsTab value="notes">
            <FileTextIcon data-icon="inline-start" />
            Clinical notes
          </TabsTab>
        </TabsList>

        <TabsPanel value="timeline" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle id={timelineTitleId}>Record timeline</CardTitle>
              <CardDescription>
                Recent clinical activity, documents, orders, and appointments.
              </CardDescription>
            </CardHeader>
            <CardPanel>
              {timelineCount > 0 ? (
                <Frame role="list" aria-labelledby={timelineTitleId}>
                  {record.labResults.map((result) => (
                    <TimelineItem
                      key={result.id}
                      icon={ClipboardListIcon}
                      title={result.testName}
                      meta={formatDateTime(result.resultedAt)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusTone(result.status)}>{result.status}</Badge>
                        <span>{result.resultValue ?? "No result value"}</span>
                        {result.interpretation ? <span>{result.interpretation}</span> : null}
                      </div>
                    </TimelineItem>
                  ))}
                  {record.diagnoses.map((diagnosis) => (
                    <TimelineItem
                      key={diagnosis.id}
                      icon={StethoscopeIcon}
                      title={diagnosis.label}
                      meta={formatDateTime(diagnosis.recordedAt)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusTone(diagnosis.status)}>{diagnosis.status}</Badge>
                        {diagnosis.code ? (
                          <span>
                            {diagnosis.system
                              ? `${diagnosis.system} ${diagnosis.code}`
                              : diagnosis.code}
                          </span>
                        ) : null}
                      </div>
                    </TimelineItem>
                  ))}
                  {record.documents.map((document) => (
                    <TimelineItem
                      key={document.id}
                      icon={FileTextIcon}
                      title={document.name}
                      meta={formatDateTime(document.createdAt)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">{document.type.replace("_", " ")}</Badge>
                        <span>{document.uploadedBy}</span>
                      </div>
                    </TimelineItem>
                  ))}
                  {record.imagingStudies.map((study) => (
                    <TimelineItem
                      key={study.id}
                      icon={ChartColumnIcon}
                      title={study.title}
                      meta={formatDateTime(study.performedAt)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusTone(study.status)}>{study.modality}</Badge>
                        <span>{study.reportSummary ?? study.status}</span>
                      </div>
                    </TimelineItem>
                  ))}
                  {record.appointments.map((appointment) => (
                    <TimelineItem
                      key={appointment.id}
                      icon={CalendarIcon}
                      title={appointment.reason ?? "Appointment"}
                      meta={formatDateTime(appointment.scheduled_at)}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusTone(appointment.status)}>{appointment.status}</Badge>
                        {appointment.notes ? <span>{appointment.notes}</span> : null}
                      </div>
                    </TimelineItem>
                  ))}
                </Frame>
              ) : (
                <EmptyModule
                  title="No timeline entries"
                  description="Clinical activity will appear here after records are added."
                />
              )}
            </CardPanel>
          </Card>
        </TabsPanel>

        <TabsPanel value="notes" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle id={notesTitleId}>Clinical notes</CardTitle>
              <CardDescription>Provider-authored notes for the patient record.</CardDescription>
            </CardHeader>
            <CardPanel>
              {record.clinicalNotes.length > 0 ? (
                <Frame role="list" aria-labelledby={notesTitleId}>
                  {record.clinicalNotes.map((note) => (
                    <FramePanel key={note.id} role="listitem" className="flex flex-col gap-3 p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex flex-col gap-0.5">
                          <h2 className="text-sm font-medium text-foreground">{note.title}</h2>
                          <p className="text-xs text-muted-foreground">
                            {note.authorName ?? "Clinical team"} - {note.noteType}
                          </p>
                        </div>
                        <Badge variant="outline">{formatDateTime(note.recordedAt)}</Badge>
                      </div>
                      <Separator />
                      <p className="text-sm text-muted-foreground">{note.body}</p>
                    </FramePanel>
                  ))}
                </Frame>
              ) : (
                <EmptyModule
                  title="No clinical notes"
                  description="Notes will appear when the care team records them."
                />
              )}
            </CardPanel>
          </Card>
        </TabsPanel>
      </Tabs>
    </div>
  );
}
