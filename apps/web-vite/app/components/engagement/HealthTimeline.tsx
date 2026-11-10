/**
 * Health Timeline — vertical timeline of patient health events.
 */

import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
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
  return (
    <Badge variant="outline" className="text-xs">
      {labels[type] ?? type}
    </Badge>
  );
}

interface HealthTimelineProps {
  runtime: DataLayerRuntime;
  patientId: string;
}

export function HealthTimeline({ runtime, patientId }: HealthTimelineProps) {
  const { data } = useHealthTimeline(runtime, patientId);
  const events = data?.events ?? [];

  if (events.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Health Timeline</CardTitle>
        </CardHeader>
        <CardPanel>
          <p className="text-sm text-muted-foreground">No health events recorded yet.</p>
        </CardPanel>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Health Timeline</CardTitle>
      </CardHeader>
      <CardPanel>
        <div className="relative ml-2 border-s-2 border-border ps-6">
          {events.map((event) => (
            <div key={event.id} className="relative mb-6 last:mb-0">
              <div className="absolute -left-[31px] flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                <EventIcon type={event.type} />
              </div>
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
            </div>
          ))}
        </div>
      </CardPanel>
    </Card>
  );
}
