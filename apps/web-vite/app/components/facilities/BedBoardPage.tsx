"use client";

import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { wardsListQueryOptions } from "@khanect/data-layer";
import type { WardBed } from "@khanect/data-layer";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { AdmissionDialog } from "./AdmissionDialog";
import { BedTile, WardBedsCard } from "./BedCard";
import { DischargeSheet } from "./DischargeSheet";

const webRuntime = createWebRuntime();

function wardOccupancy(ward: { beds: WardBed[]; occupied: number }) {
  if (ward.beds.length === 0) return 0;
  return Math.round((ward.occupied / ward.beds.length) * 100);
}

export function BedBoardPage() {
  const { data } = useSuspenseQuery(wardsListQueryOptions(webRuntime));
  const [selectedBed, setSelectedBed] = useState<WardBed | null>(null);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [dischargeOpen, setDischargeOpen] = useState(false);

  function handleBedClick(bed: WardBed) {
    setSelectedBed(bed);
    if (bed.status === "available") {
      setAdmissionOpen(true);
    } else if (bed.status === "occupied") {
      setDischargeOpen(true);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {data.data.map((ward) => (
          <WardBedsCard
            key={ward.id}
            name={ward.name}
            description={`${ward.available} available · ${ward.occupied} occupied`}
            occupancy={wardOccupancy(ward)}
          >
            {ward.beds.map((bed) => (
              <BedTile
                key={bed.id}
                number={bed.bed_number}
                status={bed.status}
                onClick={() => handleBedClick(bed)}
              />
            ))}
          </WardBedsCard>
        ))}
      </div>

      <AdmissionDialog
        open={admissionOpen}
        onOpenChange={setAdmissionOpen}
        bed={selectedBed}
        runtime={webRuntime}
      />
      <DischargeSheet
        open={dischargeOpen}
        onOpenChange={setDischargeOpen}
        bed={selectedBed}
        runtime={webRuntime}
      />
    </div>
  );
}
