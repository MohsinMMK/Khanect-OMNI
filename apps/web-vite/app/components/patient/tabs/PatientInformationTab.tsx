"use client";

import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { FileTextIcon, ImageIcon, PlusIcon } from "lucide-react";
import type { PatientWithUI } from "../types";

interface PatientInformationTabProps {
  patient: PatientWithUI;
}

const formatDate = (value: string | undefined) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export function PatientInformationTab({ patient }: PatientInformationTabProps) {
  const oralHabits = patient.oral_habits;
  const attachments = patient.attachments || [];
  const questions = patient.condition_questions;

  // Default/mock data for demo if not present
  const defaultHabits = {
    last_dental_visit: "Less than 3 months ago",
    started_dental_care: "About 20 years old",
    teeth_wash_frequency: "Twice",
    uses_mouthwash: true,
    uses_floss: true,
    toothbrush_change_frequency: "Every 3 months",
    last_updated: "12 June 2022",
  };

  const habits = oralHabits || defaultHabits;

  return (
    <div className="gap-y-6">
      {/* Yes/No Questions Row */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardPanel className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Uneven jawline</p>
            <p className="font-medium text-muted-foreground">{questions?.has_uneven_jawline ? "Yes" : "No"}</p>
          </CardPanel>
        </Card>
        <Card>
          <CardPanel className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Has braces</p>
            <p className="font-medium text-muted-foreground">{questions?.has_braces ? "Yes" : "No"}</p>
          </CardPanel>
        </Card>
        <Card>
          <CardPanel className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Dental implants</p>
            <p className="font-medium text-muted-foreground">{questions?.has_dental_implants ? "Yes" : "No"}</p>
          </CardPanel>
        </Card>
      </div>

      {/* Oral Hygiene Habits Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide">
              Oral Hygiene Habits
            </CardTitle>
            <span className="text-xs text-muted-foreground">Last update {habits.last_updated}</span>
          </div>
        </CardHeader>
        <CardPanel>
          <div className="grid grid-cols-3 gap-x-8 gap-y-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Latest dental visit?</p>
              <p className="font-medium text-muted-foreground">{habits.last_dental_visit}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                What time did you start dental care?
              </p>
              <p className="font-medium text-muted-foreground">{habits.started_dental_care}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                How many times, in a day, do you wash your teeth?
              </p>
              <p className="font-medium text-muted-foreground">{habits.teeth_wash_frequency}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Do you use mouthwash?</p>
              <p className="font-medium text-muted-foreground">{habits.uses_mouthwash ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Do you use dental floss?</p>
              <p className="font-medium text-muted-foreground">{habits.uses_floss ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                How often do you change your toothbrush?
              </p>
              <p className="font-medium text-muted-foreground">{habits.toothbrush_change_frequency}</p>
            </div>
          </div>
        </CardPanel>
      </Card>

      {/* Attachments Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide">
            Attachment
          </CardTitle>
        </CardHeader>
        <CardPanel>
          {attachments.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {attachments.map((attachment) => (
                <div key={attachment.id} className="group">
                  <div className="aspect-video rounded-3xl border bg-muted overflow-hidden mb-2">
                    {attachment.type === "image" ? (
                      <img
                        src={attachment.url}
                        alt={attachment.filename}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FileTextIcon className="size-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <ImageIcon className="size-4 text-chart-3" />
                    <span className="text-sm font-medium truncate">{attachment.filename}</span>
                  </div>
                  <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                    <PlusIcon className="mr-1" data-icon="inline-start" />
                    Add notes
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {/* Mock attachments for demo */}
              {[1, 2, 3].map((i) => (
                <div key={i} className="group">
                  <div className="aspect-video rounded-3xl border bg-muted overflow-hidden mb-2">
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <ImageIcon className="size-12 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ImageIcon className="size-4 text-chart-3" />
                    <span className="text-sm font-medium">Med_Pic_2134.jpg</span>
                  </div>
                  <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                    <PlusIcon className="mr-1" data-icon="inline-start" />
                    Add notes
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardPanel>
      </Card>

      {/* Contact & Medical Summary */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide">
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardPanel className="gap-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium text-muted-foreground">{patient.phone || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium text-muted-foreground">{patient.email || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Address</p>
              <p className="font-medium text-muted-foreground">{patient.address || "—"}</p>
            </div>
          </CardPanel>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide">
              Medical Information
            </CardTitle>
          </CardHeader>
          <CardPanel className="gap-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Date of Birth</p>
              <p className="font-medium text-muted-foreground">
                {patient.date_of_birth ? formatDate(patient.date_of_birth) : "—"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Blood Group</p>
              <p className="font-medium text-muted-foreground">{patient.blood_group || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Allergies</p>
              <p className="font-medium text-muted-foreground">{patient.allergies || "No known allergies"}</p>
            </div>
          </CardPanel>
        </Card>
      </div>
    </div>
  );
}
