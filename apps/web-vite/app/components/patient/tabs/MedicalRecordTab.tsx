"use client";

import { useId, useState } from "react";
import {
  Badge,
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  Frame,
  FrameDescription,
  FramePanel,
  FrameTitle,
  ToggleGroup,
  ToggleGroupItem,
} from "@khanect/ui";
import { CheckIcon, FileTextIcon, HourglassIcon } from "lucide-react";
import { DentalChart } from "../odontogram/DentalChart";
import type { PatientWithUI } from "../types";

interface MedicalRecordTabProps {
  patient: PatientWithUI;
}

type ServiceType = "medical" | "cosmetic";

export function MedicalRecordTab({ patient }: MedicalRecordTabProps) {
  const [serviceType, setServiceType] = useState<ServiceType>("medical");
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);
  const serviceLabelId = useId();
  const historyTitleId = useId();

  // Mock treatment records for demo
  const treatments = patient.treatments || [
    {
      id: "1",
      date: "2022-05-03",
      month: "MEI",
      day: "03",
      condition: "Caries",
      treatment: "Tooth filling",
      dentist: "Drg Soap Mactavish",
      status: "done" as const,
      notes: "Advanced Decay",
      tooth_number: 22,
    },
    {
      id: "2",
      date: "2022-04-12",
      month: "APR",
      day: "12",
      condition: "Caries",
      treatment: "Tooth filling",
      dentist: "Drg Soap Mactavish",
      status: "pending" as const,
      notes: "Decay in pulp",
      tooth_number: 18,
    },
  ];

  /** A service type is always selected: pressing the active one again keeps it. */
  function changeServiceType(pressed: string[]) {
    const next = pressed.at(-1);
    if (next) setServiceType(next as ServiceType);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Service Type Toggle */}
      <div className="flex items-center gap-4">
        <span id={serviceLabelId} className="text-sm font-medium">
          Service
        </span>
        <ToggleGroup
          aria-labelledby={serviceLabelId}
          variant="outline"
          size="sm"
          value={[serviceType]}
          onValueChange={changeServiceType}
        >
          <ToggleGroupItem value="medical">Medical</ToggleGroupItem>
          <ToggleGroupItem value="cosmetic">Cosmetic</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Main Content: Odontogram + Treatment List */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        {/* Left: Odontogram */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Odontogram</CardTitle>
          </CardHeader>
          <CardPanel>
            <DentalChart selectedTooth={selectedTooth} onToothClick={setSelectedTooth} />
          </CardPanel>
        </Card>

        {/* Right: Treatment History */}
        <Card>
          <CardHeader>
            <CardTitle id={historyTitleId} className="text-base">
              Treatment History
            </CardTitle>
          </CardHeader>
          <CardPanel>
            <Frame role="list" aria-labelledby={historyTitleId}>
              {treatments.map((treatment) => (
                <FramePanel key={treatment.id} role="listitem" className="flex gap-4 p-4">
                  {/* Date */}
                  <div className="flex w-14 shrink-0 flex-col items-center">
                    <span className="text-xs text-muted-foreground">{treatment.month}</span>
                    <span className="text-xl font-bold">{treatment.day}</span>
                  </div>

                  {/* Treatment Details */}
                  <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">#{treatment.tooth_number}</Badge>
                        <FrameTitle>{treatment.condition}</FrameTitle>
                      </div>
                      {treatment.status === "done" ? (
                        <Badge>
                          <CheckIcon aria-hidden="true" />
                          Done
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <HourglassIcon aria-hidden="true" />
                          Pending
                        </Badge>
                      )}
                    </div>

                    <dl className="grid grid-cols-3 gap-4 text-sm">
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">Condition</dt>
                        <dd className="font-medium">{treatment.condition}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">Treatment</dt>
                        <dd className="font-medium">{treatment.treatment}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">Dentist</dt>
                        <dd className="font-medium">{treatment.dentist}</dd>
                      </div>
                    </dl>

                    {treatment.notes && (
                      <div className="flex items-start gap-2">
                        <FileTextIcon
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        />
                        <div className="flex flex-col gap-1">
                          <FrameDescription>Reason: Not enough time</FrameDescription>
                          <p className="text-sm font-medium">{treatment.notes}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </FramePanel>
              ))}
            </Frame>
          </CardPanel>
        </Card>
      </div>
    </div>
  );
}
