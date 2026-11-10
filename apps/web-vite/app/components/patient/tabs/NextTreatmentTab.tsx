"use client";

import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  ArrowRightIcon,
  CalendarIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  StethoscopeIcon,
  UserIcon,
} from "lucide-react";
import type { PatientWithUI } from "../types";

interface NextTreatmentTabProps {
  patient: PatientWithUI;
}

const PRIORITY_CONFIG: Record<
  string,
  { label: string; color: string; icon: typeof CircleAlertIcon }
> = {
  high: {
    label: "High Priority",
    color: "bg-destructive-subtle text-destructive",
    icon: CircleAlertIcon,
  },
  medium: {
    label: "Medium Priority",
    color: "bg-muted text-muted-foreground",
    icon: CircleAlertIcon,
  },
  low: { label: "Low Priority", color: "bg-muted text-muted-foreground", icon: CircleCheckIcon },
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
    <div className="gap-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardPanel className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                <CalendarIcon className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-muted-foreground">{scheduledTreatments.length}</p>
                <p className="text-sm text-muted-foreground">Scheduled</p>
              </div>
            </div>
          </CardPanel>
        </Card>
        <Card>
          <CardPanel className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-muted flex items-center justify-center">
                <CircleAlertIcon className="size-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-muted-foreground">
                  {upcomingTreatments.filter((t) => t.priority === "high").length}
                </p>
                <p className="text-sm text-muted-foreground">High Priority</p>
              </div>
            </div>
          </CardPanel>
        </Card>
        <Card>
          <CardPanel className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-muted flex items-center justify-center">
                <StethoscopeIcon className="size-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-muted-foreground">{recommendedTreatments.length}</p>
                <p className="text-sm text-muted-foreground">Recommended</p>
              </div>
            </div>
          </CardPanel>
        </Card>
      </div>

      {/* Scheduled Treatments */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Scheduled Treatments</CardTitle>
        </CardHeader>
        <CardPanel>
          <div className="gap-y-4">
            {scheduledTreatments.map((treatment) => {
              const priorityConfig = PRIORITY_CONFIG[treatment.priority];
              const PriorityIcon = priorityConfig.icon;

              return (
                <div
                  key={treatment.id}
                  className="flex gap-4 p-4 border rounded-3xl hover:bg-muted/50 transition-colors"
                >
                  {/* Date Block */}
                  <div className="flex-shrink-0 w-20 text-center bg-primary/5 rounded-3xl p-2">
                    <div className="text-xs text-primary font-medium uppercase">
                      {new Date(treatment.date).toLocaleDateString([], { month: "short" })}
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {new Date(treatment.date).getDate()}
                    </div>
                    <div className="text-xs text-muted-foreground">{treatment.time}</div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 gap-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">{treatment.treatment}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {treatment.description}
                        </p>
                      </div>
                      <Badge className={`${priorityConfig.color} border-0`}>
                        <PriorityIcon className="size-3 mr-1" />
                        {priorityConfig.label}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <UserIcon className="size-3.5" />
                        {treatment.provider}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StethoscopeIcon className="size-3.5" />
                        {treatment.department}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 flex flex-col gap-2">
                    <Button size="sm">Reschedule</Button>
                    <Button size="sm" variant="outline">
                      Cancel
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardPanel>
      </Card>

      {/* Recommended/Pending Treatments */}
      {recommendedTreatments.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Recommended & Pending</CardTitle>
          </CardHeader>
          <CardPanel>
            <div className="gap-y-3">
              {recommendedTreatments.map((treatment) => {
                const statusConfig = STATUS_CONFIG[treatment.status];
                const priorityConfig = PRIORITY_CONFIG[treatment.priority];

                return (
                  <div
                    key={treatment.id}
                    className="flex items-center gap-4 p-3 border rounded-3xl hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium">{treatment.treatment}</h4>
                        <Badge variant={statusConfig.variant} className="text-xs">
                          {statusConfig.label}
                        </Badge>
                        <Badge className={`${priorityConfig.color} border-0 text-xs`}>
                          {priorityConfig.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {treatment.provider} • {treatment.department}
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      Schedule
                      <ArrowRightIcon className="ml-1" data-icon="inline-end" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardPanel>
        </Card>
      )}
    </div>
  );
}
