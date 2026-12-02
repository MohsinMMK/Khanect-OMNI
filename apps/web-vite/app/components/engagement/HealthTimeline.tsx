/**
 * Health Timeline — vertical timeline of patient health events.
 */

import {
  Badge,
  Card,
  CardHeader,
  CardPanel,
  CardTitle,
  Empty,
  EmptyDescription,
  Frame,
  FramePanel,
} from "@khanect/ui";
import { useHealthTimeline } from "@khanect/data-layer";
import type { DataLayerRuntime } from "@khanect/data-layer";
import {
  BedIcon,
  CalendarIcon,
  FlaskConicalIcon,
  HeartPulseIcon,
  LogOutIcon,
  PillIcon,
  StethoscopeIcon,
} from "lucide-react";

function EventIcon({ type }: { type: string }) {
  switch (type) {
    case "visit":
      return <StethoscopeIcon className="size-4" />;
    case "prescription":
      return <PillIcon className="size-4" />;
    case "lab_result":
      return <FlaskConicalIcon className="size-4" />;
    case "vital":
      return <HeartPulseIcon className="size-4" />;
    case "appointment":
      return <CalendarIcon className="size-4" />;
    case "admission":
      return <BedIcon className="size-4" />;
    case "discharge":
      return <LogOutIcon className="size-4" />;
    default:
      return <StethoscopeIcon className="size-4" />;
  }
}

function EventTypeBadge({ type }: { type: string }) {
  const labels: Record<string, string> = {
    visit: "Visit",
    prescription: "Prescription",
    lab_result: "Lab Result",
    vital: "Vitals",
    appointment: "Appointment",
    admission: "Admission",
    discharge: "Discharge",
  };
  return <Badge variant="outline">{labels[type] ?? type}</Badge>;
}

interface HealthTimelineProps {
  runtime: DataLayerRuntime;
  patientId: string;
}

export function HealthTimeline({ runtime, patientId }: HealthTimelineProps) {
  const { data } = useHealthTimeline(runtime, patientId);
  const events = data?.events ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Health Timeline</CardTitle>
      </CardHeader>
      <CardPanel>
        {events.length === 0 ? (
          <Empty className="py-6 md:py-6">
            <EmptyDescription>No health events recorded yet.</EmptyDescription>
          </Empty>
        ) : (
          <Frame role="list" aria-label="Health events">
            {events.map((event) => (
              <FramePanel key={event.id} role="listitem" className="flex items-start gap-3 p-3">
                <span className="mt-0.5 shrink-0 text-muted-foreground">
                  <EventIcon type={event.type} />
                </span>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <EventTypeBadge type={event.type} />
                    <span className="text-xs text-muted-foreground">
                      {new Date(event.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">{event.title}</p>
                  {event.description && (
                    <p className="text-xs text-muted-foreground">{event.description}</p>
                  )}
                </div>
              </FramePanel>
            ))}
          </Frame>
        )}
      </CardPanel>
    </Card>
  );
}
