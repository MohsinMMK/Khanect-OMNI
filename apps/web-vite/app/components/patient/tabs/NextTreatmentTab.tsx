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
import {
  ArrowRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  StethoscopeIcon,
  UserIcon,
} from "lucide-react";
import { StatCard } from "../../shell/page-kit";
import type { PatientWithUI } from "../types";

interface NextTreatmentTabProps {
  patient: PatientWithUI;
}

/** Only high priority is red, as before; the other priorities stay neutral. */
const PRIORITY_CONFIG: Record<
  string,
  { label: string; variant: "destructive" | "secondary"; icon: typeof CircleAlertIcon }
> = {
  high: { label: "High Priority", variant: "destructive", icon: CircleAlertIcon },
  medium: { label: "Medium Priority", variant: "secondary", icon: CircleAlertIcon },
  low: { label: "Low Priority", variant: "secondary", icon: CircleCheckIcon },
};

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "outline" }
> = {
  scheduled: { label: "Scheduled", variant: "default" },
  recommended: { label: "Recommended", variant: "secondary" },
  pending_confirmation: { label: "Pending Confirmation", variant: "outline" },
};

export function NextTreatmentTab({ patient }: NextTreatmentTabProps) {
  const scheduledTitleId = useId();
  const recommendedTitleId = useId();

  // Use provided treatments or generate mock data
  const upcomingTreatments = patient.upcomingTreatments || [
    {
      id: "1",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "10:00 AM",
      provider: "Dr. Sarah Johnson",
      department: "General Dentistry",
      treatment: "Routine Cleaning & Checkup",
      description: "Regular 6-month dental cleaning and comprehensive oral examination.",
      priority: "medium" as const,
      status: "scheduled" as const,
    },
    {
      id: "2",
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "2:00 PM",
      provider: "Dr. Michael Chen",
      department: "Orthodontics",
      treatment: "Brace Adjustment",
      description: "Monthly adjustment of upper and lower braces. Check alignment progress.",
      priority: "high" as const,
      status: "scheduled" as const,
    },
    {
      id: "3",
      date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "11:30 AM",
      provider: "Dr. Emily Davis",
      department: "Endodontics",
      treatment: "Crown Placement - Tooth #18",
      description: "Permanent crown placement following root canal treatment.",
      priority: "high" as const,
      status: "recommended" as const,
    },
    {
      id: "4",
      date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "3:00 PM",
      provider: "Dr. Sarah Johnson",
      department: "General Dentistry",
      treatment: "Fluoride Treatment",
      description: "Recommended preventive fluoride treatment for cavity prevention.",
      priority: "low" as const,
      status: "pending_confirmation" as const,
    },
  ];

  const scheduledTreatments = upcomingTreatments.filter((t) => t.status === "scheduled");
  const recommendedTreatments = upcomingTreatments.filter((t) => t.status !== "scheduled");

  return (
    <div className="flex flex-col gap-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Scheduled" value={String(scheduledTreatments.length)} trendTone="neutral" />
        <StatCard
          title="High Priority"
          value={String(upcomingTreatments.filter((t) => t.priority === "high").length)}
          trendTone="neutral"
        />
        <StatCard
          title="Recommended"
          value={String(recommendedTreatments.length)}
          trendTone="neutral"
        />
      </div>

      {/* Scheduled Treatments */}
      <Card>
        <CardHeader>
          <CardTitle id={scheduledTitleId} className="text-base">
            Scheduled Treatments
          </CardTitle>
        </CardHeader>
        <CardPanel>
          <Frame role="list" aria-labelledby={scheduledTitleId}>
            {scheduledTreatments.map((treatment) => {
              const priorityConfig = PRIORITY_CONFIG[treatment.priority];
              const PriorityIcon = priorityConfig.icon;
              const date = new Date(treatment.date);

              return (
                <FramePanel key={treatment.id} role="listitem" className="flex gap-4 p-4">
                  {/* Date */}
                  <div className="flex w-20 shrink-0 flex-col items-center">
                    <span className="text-xs font-medium text-primary">
                      {date.toLocaleDateString([], { month: "short" })}
                    </span>
                    <span className="text-2xl font-bold text-primary">{date.getDate()}</span>
                    <span className="text-xs text-muted-foreground">{treatment.time}</span>
                  </div>

                  {/* Details */}
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1">
                        <FrameTitle>{treatment.treatment}</FrameTitle>
                        <FrameDescription>{treatment.description}</FrameDescription>
                      </div>
                      <Badge variant={priorityConfig.variant}>
                        <PriorityIcon aria-hidden="true" />
                        {priorityConfig.label}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <UserIcon aria-hidden="true" className="size-3.5" />
                        {treatment.provider}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <StethoscopeIcon aria-hidden="true" className="size-3.5" />
                        {treatment.department}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-col gap-2">
                    <Button size="sm">Reschedule</Button>
                    <Button size="sm" variant="outline">
                      Cancel
                    </Button>
                  </div>
                </FramePanel>
              );
            })}
          </Frame>
        </CardPanel>
      </Card>

      {/* Recommended/Pending Treatments */}
      {recommendedTreatments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle id={recommendedTitleId} className="text-base">
              Recommended & Pending
            </CardTitle>
          </CardHeader>
          <CardPanel>
            <Frame role="list" aria-labelledby={recommendedTitleId}>
              {recommendedTreatments.map((treatment) => {
                const statusConfig = STATUS_CONFIG[treatment.status];
                const priorityConfig = PRIORITY_CONFIG[treatment.priority];

                return (
                  <FramePanel
                    key={treatment.id}
                    role="listitem"
                    className="flex items-center gap-4 p-3"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <FrameTitle>{treatment.treatment}</FrameTitle>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        <Badge variant={priorityConfig.variant}>{priorityConfig.label}</Badge>
                      </div>
                      <FrameDescription>
                        {treatment.provider} • {treatment.department}
                      </FrameDescription>
                    </div>
                    <Button size="sm" variant="outline">
                      Schedule
                      <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                  </FramePanel>
                );
              })}
            </Frame>
          </CardPanel>
        </Card>
      )}
    </div>
  );
}
