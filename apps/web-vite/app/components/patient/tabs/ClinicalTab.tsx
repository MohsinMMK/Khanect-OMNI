"use client";

import type { PatientRecordDetail, PatientMedication, DataLayerRuntime } from "@khanect/data-layer";
import {
  Accordion,
  AccordionPanel,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  toastManager,
} from "@khanect/ui";
import { PillIcon, PlusIcon, StethoscopeIcon, TriangleAlertIcon } from "lucide-react";
import { useUpdateDiagnosisMutation } from "@khanect/data-layer";

interface ClinicalTabProps {
  record: PatientRecordDetail;
  medications: PatientMedication[];
  runtime: DataLayerRuntime;
  onAddDiagnosis: () => void;
  onPrescribe: () => void;
}

function statusColor(status: string) {
  if (status === "active") return "destructive";
  if (status === "resolved") return "secondary";
  return "outline";
}

function medStatusColor(status: string) {
  if (status === "active") return "default";
  if (status === "discontinued") return "secondary";
  return "outline";
}

export function ClinicalTab({
  record,
  medications,
  runtime,
  onAddDiagnosis,
  onPrescribe,
}: ClinicalTabProps) {
  const patientId = record.patient.id;
  const activeDx = record.diagnoses.filter((d) => d.status === "active");
  const resolvedDx = record.diagnoses.filter((d) => d.status !== "active");
  const activeMeds = medications.filter((m) => m.status === "active");

  const updateDxMutation = useUpdateDiagnosisMutation(runtime, patientId);

  function resolveDiagnosis(id: string) {
    updateDxMutation.mutate(
      { id, patientId, status: "resolved" },
      {
        onSuccess: () => toastManager.add({ type: "success", title: "Diagnosis resolved" }),
        onError: () => toastManager.add({ type: "error", title: "Failed to update diagnosis" }),
      },
    );
  }

  return (
    <div className="gap-y-5 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Active problems */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <StethoscopeIcon className="size-4 text-muted-foreground" />
              Active problems
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-7 text-xs"
              onClick={onAddDiagnosis}
            >
              <PlusIcon data-icon="inline-start" />
              Add
            </Button>
          </div>
        </CardHeader>
        <CardPanel>
          {activeDx.length > 0 ? (
            <ul className="gap-y-2">
              {activeDx.map((dx) => (
                <li
                  key={dx.id}
                  className="flex items-start justify-between gap-3 rounded-3xl border px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm text-muted-foreground">{dx.label}</p>
                      {dx.code && (
                        <span className="text-xs text-muted-foreground font-mono">{dx.code}</span>
                      )}
                      <Badge variant={statusColor(dx.status)} className="text-xs">
                        {dx.status}
                      </Badge>
                    </div>
                    {dx.notes && <p className="text-xs text-muted-foreground mt-0.5">{dx.notes}</p>}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="shrink-0 h-7 text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => resolveDiagnosis(dx.id)}
                    disabled={updateDxMutation.isPending}
                  >
                    Resolve
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle className="text-sm">No active problems</EmptyTitle>
              </EmptyHeader>
              <EmptyDescription>Add a diagnosis to begin the problem list.</EmptyDescription>
            </Empty>
          )}
        </CardPanel>
      </Card>

      {/* Medications */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <PillIcon className="size-4 text-muted-foreground" />
              Medications
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-7 text-xs"
              onClick={onPrescribe}
            >
              <PlusIcon data-icon="inline-start" />
              Prescribe
            </Button>
          </div>
        </CardHeader>
        <CardPanel>
          {activeMeds.length > 0 ? (
            <ul className="gap-y-2">
              {activeMeds.map((med) => (
                <li key={med.id} className="rounded-3xl border px-3 py-2.5 gap-y-0.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="font-medium text-sm text-muted-foreground">
                      {med.name} {med.dosage}
                    </p>
                    <Badge variant={medStatusColor(med.status)} className="text-xs">
                      {med.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {[
                      med.frequency,
                      med.route,
                      med.durationDays ? `${med.durationDays} days` : "Ongoing",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {med.instructions && (
                    <p className="text-xs text-muted-foreground">{med.instructions}</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle className="text-sm">No active medications</EmptyTitle>
              </EmptyHeader>
              <EmptyDescription>
                Prescribe a medication to start the medication list.
              </EmptyDescription>
            </Empty>
          )}
        </CardPanel>
      </Card>

      {/* Allergies */}
      {record.patient.allergies && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TriangleAlertIcon className="size-4 text-destructive" />
              Allergies
            </CardTitle>
          </CardHeader>
          <CardPanel>
            <p className="text-sm text-destructive font-medium">{record.patient.allergies}</p>
          </CardPanel>
        </Card>
      )}

      {/* Past diagnoses */}
      {resolvedDx.length > 0 && (
        <Accordion>
          <AccordionItem value="past">
            <AccordionTrigger className="text-sm font-semibold">
              Past / resolved diagnoses ({resolvedDx.length})
            </AccordionTrigger>
            <AccordionPanel>
              <ul className="gap-y-2 pt-2">
                {resolvedDx.map((dx) => (
                  <li key={dx.id} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {dx.status}
                    </Badge>
                    <span>{dx.label}</span>
                    {dx.code && <span className="font-mono text-xs">{dx.code}</span>}
                  </li>
                ))}
              </ul>
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}
