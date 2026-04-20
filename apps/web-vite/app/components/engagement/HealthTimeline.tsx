/**
 * Health Timeline — vertical timeline of patient health events.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { useHealthTimeline } from "@khanect/data-layer";
import type { DataLayerRuntime } from "@khanect/data-layer";
import {
  Stethoscope,
  Pill,
  Flask,
  Heartbeat,
  Calendar,
  Bed,
  SignOut,
} from "@/components/icons/phosphor";

function EventIcon({ type }: { type: string }) {
  switch (type) {
    case "visit":
      return <Stethoscope className="size-4" />;
    case "prescription":
      return <Pill className="size-4" />;
    case "lab_result":
      return <Flask className="size-4" />;
    case "vital":
      return <Heartbeat className="size-4" />;
    case "appointment":
      return <Calendar className="size-4" />;
    case "admission":
      return <Bed className="size-4" />;
    case "discharge":
      return <SignOut className="size-4" />;
    default:
      return <Stethoscope className="size-4" />;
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
    <Badge variant="outline" className="text-[10px]">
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
        <CardContent>
          <p className="text-sm text-muted-foreground">No health events recorded yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Health Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative ml-2 border-l-2 border-border pl-6">
          {events.map((event, idx) => (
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
                <p className="text-sm font-medium">{event.title}</p>
                {event.description && (
                  <p className="text-xs text-muted-foreground">{event.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
