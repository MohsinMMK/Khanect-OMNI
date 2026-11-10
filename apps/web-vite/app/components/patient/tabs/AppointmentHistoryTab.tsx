"use client";

import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { ClockIcon, FileTextIcon, StethoscopeIcon, UserIcon } from "lucide-react";
import type { PatientWithUI } from "../types";

interface AppointmentHistoryTabProps {
  patient: PatientWithUI;
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  completed: { label: "Completed", color: "bg-primary/10 text-primary" },
  cancelled: { label: "Cancelled", color: "bg-destructive-subtle text-destructive" },
  no_show: { label: "No Show", color: "bg-muted text-muted-foreground" },
  scheduled: { label: "Scheduled", color: "bg-muted text-muted-foreground" },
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
    <div className="gap-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Past Appointments</CardTitle>
        </CardHeader>
        <CardPanel>
          <div className="gap-y-6">
            {appointments.map((appointment) => {
              const statusConfig = STATUS_CONFIG[appointment.status];

              return (
                <div
                  key={appointment.id}
                  className="flex gap-4 pb-6 border-b last:border-0 last:pb-0"
                >
                  {/* Date Column */}
                  <div className="flex-shrink-0 w-32">
                    <div className="text-sm font-medium">{formatDate(appointment.date)}</div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                      <ClockIcon className="size-3.5" />
                      {appointment.time}
                    </div>
                  </div>

                  {/* Details Column */}
                  <div className="flex-1 gap-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">{appointment.reason}</h4>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <UserIcon className="size-3.5" />
                            {appointment.provider}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <StethoscopeIcon className="size-3.5" />
                            {appointment.department}
                          </div>
                        </div>
                      </div>
                      <Badge className={`${statusConfig.color} border-0`}>
                        {statusConfig.label}
                      </Badge>
                    </div>

                    {appointment.notes && (
                      <div className="bg-muted/50 rounded-3xl p-3">
                        <div className="flex items-start gap-2">
                          <FileTextIcon className="size-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0">
                    <Button variant="ghost" size="sm">
                      View Details
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardPanel>
      </Card>
    </div>
  );
}
