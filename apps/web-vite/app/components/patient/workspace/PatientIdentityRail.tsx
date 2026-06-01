"use client";

import { Avatar, AvatarFallback, Badge, Button, Card, CardContent, Separator } from "@khanect/ui";
import type { PatientDetail, PatientDiagnosis } from "@khanect/data-layer";
import {
  Envelope,
  IdentificationCard,
  Phone,
  PencilSimple,
  Warning,
} from "@/components/icons/hugeicons";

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
          ? "rounded-4xl"
          : "rounded-2xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2 motion-safe:duration-300"
      }
    >
      <CardContent className={compact ? "p-4" : "p-5 gap-y-4"}>
        {/* Avatar + name */}
        <div
          className={`flex ${compact ? "flex-row gap-4 items-center" : "flex-col items-center text-center gap-3"}`}
        >
          <Avatar className={compact ? "size-14 shrink-0" : "size-20"}>
            <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
              {initials(patient.first_name, patient.last_name)}
            </AvatarFallback>
          </Avatar>
          <div className={compact ? "flex-1 min-w-0" : ""}>
            <p className="font-semibold text-base leading-tight">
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
            <Button variant="ghost" size="icon" onClick={onEditPatient} className="size-8 shrink-0">
              <PencilSimple data-icon="inline-start" />
            </Button>
          )}
        </div>

        {!compact && <Separator />}

        {/* Contact */}
        <div className="gap-y-2">
          {patient.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{patient.phone}</span>
            </div>
          )}
          {patient.email && (
            <div className="flex items-center gap-2 text-sm">
              <Envelope className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{patient.email}</span>
            </div>
          )}
          {abhaNumber && (
            <div className="flex items-center gap-2 text-sm">
              <IdentificationCard className="size-3.5 text-muted-foreground shrink-0" />
              <span className="font-mono text-xs truncate">{abhaNumber}</span>
            </div>
          )}
        </div>

        {/* Allergies */}
        {patient.allergies && (
          <>
            {!compact && <Separator />}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5 flex items-center gap-1">
                <Warning className="size-3 text-destructive" weight="fill" />
                Allergies
              </p>
              <p className="text-sm text-destructive font-medium leading-snug">
                {patient.allergies}
              </p>
            </div>
          </>
        )}

        {/* Active diagnoses */}
        {activeDx.length > 0 && (
          <>
            {!compact && <Separator />}
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
                Active Problems
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeDx.slice(0, 3).map((dx) => (
                  <Badge key={dx.id} variant="secondary" className="text-xs font-normal">
                    {dx.label}
                  </Badge>
                ))}
                {activeDx.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{activeDx.length - 3} more
                  </Badge>
                )}
              </div>
            </div>
          </>
        )}

        {!compact && (
          <Button variant="outline" size="sm" className="w-full gap-2 mt-1" onClick={onEditPatient}>
            <PencilSimple data-icon="inline-start" />
            Edit demographics
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
