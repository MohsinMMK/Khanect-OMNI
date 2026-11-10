"use client";

import { useId } from "react";
import type { PatientRecordDetail } from "@khanect/data-layer";
import {
  Badge,
  Card,
  CardFrame,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Frame,
  FrameDescription,
  FramePanel,
  FrameTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";

interface VisitsOrdersTabProps {
  record: PatientRecordDetail;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function apptStatusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  if (status === "completed") return "secondary";
  if (status === "cancelled") return "destructive";
  if (status === "scheduled") return "default";
  return "outline";
}

function labStatusVariant(status: string): "default" | "secondary" | "outline" {
  if (status === "final") return "secondary";
  if (status === "preliminary") return "outline";
  return "default";
}

export function VisitsOrdersTab({ record }: VisitsOrdersTabProps) {
  const { appointments, labResults, imagingStudies } = record;
  const upcoming = appointments.filter((a) => new Date(a.scheduled_at) >= new Date());
  const past = appointments.filter((a) => new Date(a.scheduled_at) < new Date()).slice(0, 10);
  const upcomingTitleId = useId();
  const pastTitleId = useId();
  const imagingTitleId = useId();

  return (
    <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Upcoming */}
      <Card>
        <CardHeader>
          <CardTitle id={upcomingTitleId} className="text-base">
            Upcoming appointments
          </CardTitle>
        </CardHeader>
        <CardPanel>
          {upcoming.length > 0 ? (
            <Frame role="list" aria-labelledby={upcomingTitleId}>
              {upcoming.map((a) => (
                <FramePanel
                  key={a.id}
                  role="listitem"
                  className="flex items-center justify-between gap-3 p-3"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <FrameTitle>{a.reason ?? "Appointment"}</FrameTitle>
                    <FrameDescription>{fmtDate(a.scheduled_at)}</FrameDescription>
                  </div>
                  <Badge variant={apptStatusVariant(a.status)}>{a.status}</Badge>
                </FramePanel>
              ))}
            </Frame>
          ) : (
            <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
          )}
        </CardPanel>
      </Card>

      {/* Past */}
      {past.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle id={pastTitleId} className="text-base">
              Past appointments
            </CardTitle>
          </CardHeader>
          <CardPanel>
            <Frame role="list" aria-labelledby={pastTitleId}>
              {past.map((a) => (
                <FramePanel
                  key={a.id}
                  role="listitem"
                  className="flex items-center justify-between gap-3 p-3 text-sm"
                >
                  <span className="text-muted-foreground">{fmtDate(a.scheduled_at)}</span>
                  <span className="flex-1 truncate text-center">{a.reason ?? "Visit"}</span>
                  <Badge variant={apptStatusVariant(a.status)}>{a.status}</Badge>
                </FramePanel>
              ))}
            </Frame>
          </CardPanel>
        </Card>
      )}

      {/* Lab results */}
      <CardFrame>
        <CardFrameHeader>
          <CardFrameTitle>Lab results</CardFrameTitle>
        </CardFrameHeader>
        {labResults.length > 0 ? (
          <Table variant="card">
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Test</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {labResults.map((lr) => (
                <TableRow key={lr.id}>
                  <TableCell className="text-muted-foreground">{fmtDate(lr.resultedAt)}</TableCell>
                  <TableCell className="font-medium">{lr.testName}</TableCell>
                  <TableCell>
                    {lr.resultValue ?? "—"}
                    {lr.unit ? ` ${lr.unit}` : ""}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{lr.referenceRange ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={labStatusVariant(lr.status)}>{lr.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Card>
            <CardPanel>
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>No lab results</EmptyTitle>
                  <EmptyDescription>Lab results ordered externally will appear here.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            </CardPanel>
          </Card>
        )}
      </CardFrame>

      {/* Imaging */}
      {imagingStudies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle id={imagingTitleId} className="text-base">
              Imaging studies
            </CardTitle>
          </CardHeader>
          <CardPanel>
            <Frame role="list" aria-labelledby={imagingTitleId}>
              {imagingStudies.map((img) => (
                <FramePanel key={img.id} role="listitem" className="flex flex-col gap-1 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <FrameTitle>{img.title}</FrameTitle>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="outline">{img.modality}</Badge>
                      <Badge variant="secondary">{img.status}</Badge>
                    </div>
                  </div>
                  <FrameDescription>{fmtDate(img.performedAt)}</FrameDescription>
                  {img.reportSummary && <FrameDescription>{img.reportSummary}</FrameDescription>}
                </FramePanel>
              ))}
            </Frame>
          </CardPanel>
        </Card>
      )}
    </div>
  );
}
