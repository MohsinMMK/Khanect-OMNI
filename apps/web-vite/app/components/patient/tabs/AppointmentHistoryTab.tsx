"use client";

import { useId } from "react";
import {
  Badge,
  Button,
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  Frame,
  FrameDescription,
  FramePanel,
  FrameTitle,
} from "@khanect/ui";
import { ClockIcon, FileTextIcon, StethoscopeIcon, UserIcon } from "lucide-react";
import type { PatientWithUI } from "../types";

interface AppointmentHistoryTabProps {
  patient: PatientWithUI;
}

/** Only cancelled visits are red, as before; the other statuses stay neutral. */
const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  completed: { label: "Completed", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  no_show: { label: "No Show", variant: "secondary" },
  scheduled: { label: "Scheduled", variant: "secondary" },
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString([], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export function AppointmentHistoryTab({ patient }: AppointmentHistoryTabProps) {
  const titleId = useId();

  // Use provided appointments or generate mock data
  const appointments = patient.appointmentHistory || [
    {
      id: "1",
      date: "2023-10-15",
      time: "10:00 AM",
      provider: "Dr. Sarah Johnson",
      department: "General Dentistry",
      reason: "Routine checkup and cleaning",
      status: "completed" as const,
      notes: "Patient has good oral hygiene. Recommended fluoride treatment.",
    },
    {
      id: "2",
      date: "2023-08-22",
      time: "2:30 PM",
      provider: "Dr. Michael Chen",
      department: "Orthodontics",
      reason: "Brace adjustment",
      status: "completed" as const,
      notes: "Adjusted upper braces. Next appointment in 6 weeks.",
    },
    {
      id: "3",
      date: "2023-06-10",
      time: "11:00 AM",
      provider: "Dr. Sarah Johnson",
      department: "General Dentistry",
      reason: "Toothache consultation",
      status: "completed" as const,
      notes: "X-ray taken. No major issues found. Recommended sensitivity toothpaste.",
    },
    {
      id: "4",
      date: "2023-03-05",
      time: "9:00 AM",
      provider: "Dr. Emily Davis",
      department: "Endodontics",
      reason: "Root canal treatment",
      status: "completed" as const,
      notes: "Root canal completed on tooth #18. Crown placement scheduled.",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle id={titleId} className="text-base">
          Past Appointments
        </CardTitle>
      </CardHeader>
      <CardPanel>
        <Frame role="list" aria-labelledby={titleId}>
          {appointments.map((appointment) => {
            const statusConfig = STATUS_CONFIG[appointment.status];

            return (
              <FramePanel key={appointment.id} role="listitem" className="flex gap-4 p-4">
                {/* Date */}
                <div className="flex w-32 shrink-0 flex-col gap-1">
                  <span className="text-sm font-medium">{formatDate(appointment.date)}</span>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <ClockIcon aria-hidden="true" className="size-3.5" />
                    {appointment.time}
                  </span>
                </div>

                {/* Details */}
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <FrameTitle>{appointment.reason}</FrameTitle>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <UserIcon aria-hidden="true" className="size-3.5" />
                          {appointment.provider}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <StethoscopeIcon aria-hidden="true" className="size-3.5" />
                          {appointment.department}
                        </span>
                      </div>
                    </div>
                    <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                  </div>

                  {appointment.notes && (
                    <div className="flex items-start gap-2">
                      <FileTextIcon
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      />
                      <FrameDescription>{appointment.notes}</FrameDescription>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="shrink-0">
                  <Button variant="ghost" size="sm">
                    View Details
                  </Button>
                </div>
              </FramePanel>
            );
          })}
        </Frame>
      </CardPanel>
    </Card>
  );
}
