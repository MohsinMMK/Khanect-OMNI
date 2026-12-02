"use client";

import { useId } from "react";
import type { PatientRecordDetail, PatientMedication, DataLayerRuntime } from "@khanect/data-layer";
import {
  Accordion,
  AccordionPanel,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardAction,
  CardPanel,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Frame,
  FrameDescription,
  FramePanel,
  FrameTitle,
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
  const problemsTitleId = useId();
  const medicationsTitleId = useId();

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
    <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Active problems */}
      <Card>
        <CardHeader>
          <CardTitle id={problemsTitleId} className="flex items-center gap-2 text-base">
            <StethoscopeIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            Active problems
          </CardTitle>
          <CardAction>
            <Button size="sm" variant="outline" onClick={onAddDiagnosis}>
              <PlusIcon data-icon="inline-start" />
              Add
            </Button>
          </CardAction>
        </CardHeader>
        <CardPanel>
          {activeDx.length > 0 ? (
            <Frame role="list" aria-labelledby={problemsTitleId}>
              {activeDx.map((dx) => (
                <FramePanel
                  key={dx.id}
                  role="listitem"
                  className="flex items-start justify-between gap-3 p-3"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FrameTitle>{dx.label}</FrameTitle>
                      {dx.code && <span className="text-xs text-muted-foreground">{dx.code}</span>}
                      <Badge variant={statusColor(dx.status)}>{dx.status}</Badge>
                    </div>
                    {dx.notes && <FrameDescription>{dx.notes}</FrameDescription>}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="shrink-0"
                    onClick={() => resolveDiagnosis(dx.id)}
                    disabled={updateDxMutation.isPending}
                  >
                    Resolve
                  </Button>
                </FramePanel>
              ))}
            </Frame>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No active problems</EmptyTitle>
                <EmptyDescription>Add a diagnosis to begin the problem list.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardPanel>
      </Card>

      {/* Medications */}
      <Card>
        <CardHeader>
          <CardTitle id={medicationsTitleId} className="flex items-center gap-2 text-base">
            <PillIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            Medications
          </CardTitle>
          <CardAction>
            <Button size="sm" variant="outline" onClick={onPrescribe}>
              <PlusIcon data-icon="inline-start" />
              Prescribe
            </Button>
          </CardAction>
        </CardHeader>
        <CardPanel>
          {activeMeds.length > 0 ? (
            <Frame role="list" aria-labelledby={medicationsTitleId}>
              {activeMeds.map((med) => (
                <FramePanel key={med.id} role="listitem" className="flex flex-col gap-1 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <FrameTitle>
                      {med.name} {med.dosage}
                    </FrameTitle>
                    <Badge variant={medStatusColor(med.status)}>{med.status}</Badge>
                  </div>
                  <FrameDescription>
                    {[
                      med.frequency,
                      med.route,
                      med.durationDays ? `${med.durationDays} days` : "Ongoing",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </FrameDescription>
                  {med.instructions && <FrameDescription>{med.instructions}</FrameDescription>}
                </FramePanel>
              ))}
            </Frame>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No active medications</EmptyTitle>
                <EmptyDescription>
                  Prescribe a medication to start the medication list.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardPanel>
      </Card>

      {/* Allergies (red, as before) */}
      {record.patient.allergies && (
        <Alert variant="error">
          <TriangleAlertIcon />
          <AlertTitle>Allergies</AlertTitle>
          <AlertDescription className="font-medium text-destructive">
            {record.patient.allergies}
          </AlertDescription>
        </Alert>
      )}

      {/* Past diagnoses */}
      {resolvedDx.length > 0 && (
        <Accordion>
          <AccordionItem value="past">
            <AccordionTrigger>Past / resolved diagnoses ({resolvedDx.length})</AccordionTrigger>
            <AccordionPanel>
              <ul className="flex flex-col gap-2">
                {resolvedDx.map((dx) => (
                  <li key={dx.id} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Badge variant="secondary" className="shrink-0">
                      {dx.status}
                    </Badge>
                    <span>{dx.label}</span>
                    {dx.code && <span className="text-xs">{dx.code}</span>}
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
