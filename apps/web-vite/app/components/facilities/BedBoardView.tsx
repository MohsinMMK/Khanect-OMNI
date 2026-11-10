"use client";

import { useMemo } from "react";
import { PageHeader, PageSurface } from "../shell/PageSurface";
import { BED_STATUS, BedTile, WardBedsCard, type BedStatus } from "./BedCard";

interface BedItem {
  id: string;
  number: string;
  status: BedStatus;
  patientName?: string;
}

interface Ward {
  id: string;
  name: string;
  subtitle: string;
  beds: BedItem[];
}

function createMockData(): Ward[] {
  return [
    {
      id: "ward-a",
      name: "Ward A",
      subtitle: "ICU",
      beds: [
        ...Array.from({ length: 10 }, (_, i) => ({
          id: `a-${i + 1}`,
          number: `${101 + i}`,
          status: "occupied" as BedStatus,
          patientName: `Patient ${i + 1}`,
        })),
        { id: "a-11", number: "111", status: "cleaning" as BedStatus },
        { id: "a-12", number: "112", status: "available" as BedStatus },
      ],
    },
    {
      id: "ward-b",
      name: "Ward B",
      subtitle: "General",
      beds: [
        ...Array.from({ length: 8 }, (_, i) => ({
          id: `b-${i + 1}`,
          number: `${201 + i}`,
          status: "occupied" as BedStatus,
          patientName: `Patient ${i + 11}`,
        })),
        { id: "b-9", number: "209", status: "cleaning" as BedStatus },
        { id: "b-10", number: "210", status: "cleaning" as BedStatus },
        { id: "b-11", number: "211", status: "available" as BedStatus },
        { id: "b-12", number: "212", status: "available" as BedStatus },
      ],
    },
    {
      id: "ward-c",
      name: "Ward C",
      subtitle: "Pediatric",
      beds: [
        ...Array.from({ length: 6 }, (_, i) => ({
          id: `c-${i + 1}`,
          number: `${301 + i}`,
          status: "occupied" as BedStatus,
          patientName: `Patient ${i + 19}`,
        })),
        { id: "c-7", number: "307", status: "maintenance" as BedStatus },
        ...Array.from({ length: 5 }, (_, i) => ({
          id: `c-${8 + i}`,
          number: `${308 + i}`,
          status: "available" as BedStatus,
        })),
      ],
    },
  ];
}

function showBedDetails(bed: BedItem) {
  const label = BED_STATUS[bed.status].label;
  if (bed.status === "occupied" && bed.patientName) {
    window.alert(`Bed ${bed.number}
Patient: ${bed.patientName}
Status: ${label}`);
  } else {
    window.alert(`Bed ${bed.number}
Status: ${label}`);
  }
}

function wardOccupancy(ward: Ward) {
  const occupied = ward.beds.filter((b) => b.status === "occupied").length;
  return Math.round((occupied / ward.beds.length) * 100);
}

export function BedBoardView() {
  const wards = useMemo(() => createMockData(), []);

  return (
    <PageSurface>
      <PageHeader title="Bed Board" description="Real-time ward occupancy and bed management." />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {wards.map((ward) => (
          <WardBedsCard key={ward.id} name={ward.name} description={ward.subtitle} occupancy={wardOccupancy(ward)}>
            {ward.beds.map((bed) => (
              <BedTile key={bed.id} number={bed.number} status={bed.status} onClick={() => showBedDetails(bed)} />
            ))}
          </WardBedsCard>
        ))}
      </div>
    </PageSurface>
  );
}
