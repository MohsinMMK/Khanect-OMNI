"use client";

import { Avatar, AvatarFallback, Badge, Button, Card, CardPanel, Separator } from "@khanect/ui";
import type { PatientDetail, PatientDiagnosis } from "@khanect/data-layer";
import { IdCardIcon, MailIcon, PencilLineIcon, PhoneIcon, TriangleAlertIcon } from "lucide-react";

interface PatientIdentityRailProps {
  patient: PatientDetail;
  diagnoses: PatientDiagnosis[];
  onEditPatient: () => void;
  compact?: boolean;
}

function calcAge(dob?: string | null): string {
  if (!dob) return "—";
  const birth = new Date(dob);
  const today = new Date();
  const age =
    today.getFullYear() -
    birth.getFullYear() -
    (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0);
  return `${age} yrs`;
}

function formatDob(dob?: string | null): string {
  if (!dob) return "—";
  return new Date(dob).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function initials(first: string, last: string): string {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

export function PatientIdentityRail({
  patient,
  diagnoses,
  onEditPatient,
  compact = false,
}: PatientIdentityRailProps) {
  const activeDx = diagnoses.filter((d) => d.status === "active");
  const abhaNumber =
    ((patient as Record<string, unknown>).abha_number as string | null | undefined) ??
    patient.abha_id;

  return (
    <Card
      className={
        compact
          ? undefined
          : "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2 motion-safe:duration-300"
      }
    >
      <CardPanel className={compact ? "flex flex-col gap-4 p-4" : "flex flex-col gap-4 p-5"}>
        {/* Avatar + name */}
        <div
          className={`flex ${compact ? "flex-row gap-4 items-center" : "flex-col items-center text-center gap-3"}`}
        >
          <Avatar className={compact ? "size-14 shrink-0" : "size-20"}>
            <AvatarFallback className="text-lg">{initials(patient.first_name, patient.last_name)}</AvatarFallback>
          </Avatar>
          <div className={compact ? "flex-1 min-w-0" : ""}>
            <p className="font-semibold text-base leading-tight text-muted-foreground">
              {patient.first_name} {patient.last_name}
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {patient.gender
                ? `${patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)}, `
                : ""}
              {calcAge(patient.date_of_birth)}
            </p>
            <p className="text-xs text-muted-foreground">{formatDob(patient.date_of_birth)}</p>
          </div>
          {compact && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onEditPatient}
              className="shrink-0"
              aria-label="Edit demographics"
            >
              <PencilLineIcon />
            </Button>
          )}
        </div>

        {!compact && <Separator />}

        {/* Contact */}
        <div className="flex flex-col gap-2">
          {patient.phone && (
            <div className="flex items-center gap-2 text-sm">
              <PhoneIcon className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{patient.phone}</span>
            </div>
          )}
          {patient.email && (
            <div className="flex items-center gap-2 text-sm">
              <MailIcon className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{patient.email}</span>
            </div>
          )}
          {abhaNumber && (
            <div className="flex items-center gap-2 text-sm">
              <IdCardIcon className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{abhaNumber}</span>
            </div>
          )}
        </div>

        {/* Allergies: critical, so they keep their destructive colour */}
        {patient.allergies && (
          <>
            {!compact && <Separator />}
            <div className="flex flex-col gap-1.5">
              <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <TriangleAlertIcon className="size-3 text-destructive" />
                Allergies
              </p>
              <p className="text-sm text-destructive font-medium leading-snug">{patient.allergies}</p>
            </div>
          </>
        )}

        {/* Active diagnoses */}
        {activeDx.length > 0 && (
          <>
            {!compact && <Separator />}
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-medium text-muted-foreground">Active Problems</p>
              <div className="flex flex-wrap gap-1.5">
                {activeDx.slice(0, 3).map((dx) => (
                  <Badge key={dx.id} variant="secondary">
                    {dx.label}
                  </Badge>
                ))}
                {activeDx.length > 3 && <Badge variant="outline">+{activeDx.length - 3} more</Badge>}
              </div>
            </div>
          </>
        )}

        {!compact && (
          <Button variant="outline" size="sm" className="w-full" onClick={onEditPatient}>
            <PencilLineIcon data-icon="inline-start" />
            Edit demographics
          </Button>
        )}
      </CardPanel>
    </Card>
  );
}
