"use client";

import type * as React from "react";
import {
  Button,
  Card,
  CardDescription,
  CardPanel,
  CardHeader,
  CardTitle,
} from "@khanect/ui";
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

/** A label/value pair inside a description list. */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

export function PatientInformationTab({ patient }: PatientInformationTabProps) {
  const oralHabits = patient.oral_habits;
  const attachments = patient.attachments || [];
  const questions = patient.condition_questions;
  const yesNo = (value: boolean | undefined) => (value ? "Yes" : "No");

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
  const conditionAnswers = [
    { label: "Uneven jawline", value: questions?.has_uneven_jawline },
    { label: "Has braces", value: questions?.has_braces },
    { label: "Dental implants", value: questions?.has_dental_implants },
  ];
  // Mock attachments for demo when the patient has none.
  const shownAttachments =
    attachments.length > 0
      ? attachments
      : [1, 2, 3].map((i) => ({
          id: `mock-${i}`,
          filename: "Med_Pic_2134.jpg",
          type: "mock" as const,
          url: "",
        }));

  return (
    <div className="flex flex-col gap-6">
      {/* Yes/No Questions Row */}
      <div role="list" aria-label="Condition questions" className="grid grid-cols-3 gap-4">
        {conditionAnswers.map(({ label, value }) => (
          <Card key={label} role="listitem">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-base">{yesNo(value)}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Oral Hygiene Habits Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Oral Hygiene Habits</CardTitle>
          <CardDescription>Last update {habits.last_updated}</CardDescription>
        </CardHeader>
        <CardPanel>
          <dl className="grid grid-cols-3 gap-x-8 gap-y-6">
            <Fact label="Latest dental visit?">{habits.last_dental_visit}</Fact>
            <Fact label="What time did you start dental care?">{habits.started_dental_care}</Fact>
            <Fact label="How many times, in a day, do you wash your teeth?">
              {habits.teeth_wash_frequency}
            </Fact>
            <Fact label="Do you use mouthwash?">{yesNo(habits.uses_mouthwash)}</Fact>
            <Fact label="Do you use dental floss?">{yesNo(habits.uses_floss)}</Fact>
            <Fact label="How often do you change your toothbrush?">
              {habits.toothbrush_change_frequency}
            </Fact>
          </dl>
        </CardPanel>
      </Card>

      {/* Attachments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Attachment</CardTitle>
        </CardHeader>
        <CardPanel>
          <div className="grid grid-cols-3 gap-4">
            {shownAttachments.map((attachment) => (
              <div key={attachment.id} className="group flex flex-col gap-2">
                <Card className="aspect-video overflow-hidden">
                  {attachment.type === "image" ? (
                    <img
                      src={attachment.url}
                      alt={attachment.filename}
                      className="size-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      {attachment.type === "mock" ? (
                        <ImageIcon aria-hidden="true" className="size-12 text-muted-foreground" />
                      ) : (
                        <FileTextIcon aria-hidden="true" className="size-12 text-muted-foreground" />
                      )}
                    </div>
                  )}
                </Card>
                <div className="flex items-center gap-2">
                  <ImageIcon aria-hidden="true" className="size-4 text-chart-3" />
                  <span className="truncate text-sm font-medium">{attachment.filename}</span>
                </div>
                <Button variant="link" size="xs" className="self-start px-0">
                  <PlusIcon data-icon="inline-start" />
                  Add notes
                </Button>
              </div>
            ))}
          </div>
        </CardPanel>
      </Card>

      {/* Contact & Medical Summary */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact Information</CardTitle>
          </CardHeader>
          <CardPanel>
            <dl className="flex flex-col gap-3">
              <Fact label="Phone">{patient.phone || "—"}</Fact>
              <Fact label="Email">{patient.email || "—"}</Fact>
              <Fact label="Address">{patient.address || "—"}</Fact>
            </dl>
          </CardPanel>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Medical Information</CardTitle>
          </CardHeader>
          <CardPanel>
            <dl className="flex flex-col gap-3">
              <Fact label="Date of Birth">
                {patient.date_of_birth ? formatDate(patient.date_of_birth) : "—"}
              </Fact>
              <Fact label="Blood Group">{patient.blood_group || "—"}</Fact>
              <Fact label="Allergies">{patient.allergies || "No known allergies"}</Fact>
            </dl>
          </CardPanel>
        </Card>
      </div>
    </div>
  );
}
