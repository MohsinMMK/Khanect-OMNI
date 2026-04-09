"use client"

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { Check, Hourglass, FileText } from "@phosphor-icons/react";
import { DentalChart } from "../odontogram/DentalChart";
import type { PatientWithUI } from "../types";

interface MedicalRecordTabProps {
  patient: PatientWithUI;
}

export function MedicalRecordTab({ patient }: MedicalRecordTabProps) {
  const [serviceType, setServiceType] = useState<"medical" | "cosmetic">("medical");
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);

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

  return (
    <div className="space-y-6">
      {/* Service Type Toggle */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium">Service</span>
        <div className="bg-muted rounded-lg p-1 flex">
          <Button
            variant={serviceType === "medical" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setServiceType("medical")}
            className={cn(
              "px-4 py-1.5 text-sm rounded-md",
              serviceType === "medical" && "bg-background shadow-sm"
            )}
          >
            Medical
          </Button>
          <Button
            variant={serviceType === "cosmetic" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setServiceType("cosmetic")}
            className={cn(
              "px-4 py-1.5 text-sm rounded-md",
              serviceType === "cosmetic" && "bg-background shadow-sm"
            )}
          >
            Cosmetic
          </Button>
        </div>
      </div>

      {/* Main Content: Odontogram + Treatment List */}
      <div className="grid grid-cols-[1fr,1.5fr] gap-6">
        {/* Left: Odontogram */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Odontogram</CardTitle>
          </CardHeader>
          <CardContent>
            <DentalChart
              selectedTooth={selectedTooth}
              onToothClick={setSelectedTooth}
            />
          </CardContent>
        </Card>

        {/* Right: Treatment History */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Treatment History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {treatments.map((treatment) => (
              <div
                key={treatment.id}
                className="flex gap-4 pb-4 border-b last:border-0 last:pb-0"
              >
                {/* Date Block */}
                <div className="flex-shrink-0 w-14 text-center">
                  <div className="text-xs text-muted-foreground uppercase">
                    {treatment.month}
                  </div>
                  <div className="text-xl font-bold">{treatment.day}</div>
                </div>

                {/* Vertical Line */}
                <div className="flex-shrink-0 relative">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="absolute top-4 left-[3px] w-0.5 h-[calc(100%-8px)] bg-border" />
                </div>

                {/* Treatment Details */}
                <div className="flex-1 space-y-2">
                  {/* Header Row */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-xs">
                        #{treatment.tooth_number}
                      </Badge>
                      <h4 className="font-semibold">{treatment.condition}</h4>
                    </div>
                    <Badge
                      className={
                        treatment.status === "done"
                          ? "bg-green-100 text-green-800 hover:bg-green-100 border-0"
                          : "bg-amber-100 text-amber-800 hover:bg-amber-100 border-0"
                      }
                    >
                      {treatment.status === "done" ? (
                        <>
                          <Check className="size-3 mr-1" />
                          Done
                        </>
                      ) : (
                        <>
                          <Hourglass className="size-3 mr-1" />
                          Pending
                        </>
                      )}
                    </Badge>
                  </div>

                  {/* Treatment Info */}
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs uppercase">Condition</p>
                      <p className="font-medium">{treatment.condition}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs uppercase">Treatment</p>
                      <p className="font-medium">{treatment.treatment}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs uppercase">Dentist</p>
                      <p className="font-medium">{treatment.dentist}</p>
                    </div>
                  </div>

                  {/* Notes */}
                  {treatment.notes && (
                    <div className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
                      <FileText className="size-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Reason: Not enough time</p>
                        <p className="text-sm font-medium mt-1">{treatment.notes}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
