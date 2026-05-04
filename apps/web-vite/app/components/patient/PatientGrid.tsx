import { memo } from "react";
import { PatientCard } from "./PatientCard";
import type { PatientWithUI } from "./types";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@khanect/ui";
import { Users } from "@/components/icons/phosphor";

interface PatientGridProps {
  patients: PatientWithUI[];
  onEdit?: () => void;
  onDelete?: (patient: PatientWithUI) => void;
  onEmail?: (patient: PatientWithUI) => void;
  onView?: (patient: PatientWithUI) => void;
  onNavigate?: (patientId: string) => void;
}

export const PatientGrid = memo(function PatientGrid({
  patients,
  onEdit,
  onDelete,
  onEmail,
  onView,
  onNavigate,
}: PatientGridProps) {
  if (patients.length === 0) {
    return (
      <Empty className="min-h-[300px]">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Users />
          </EmptyMedia>
          <EmptyTitle>No patients found</EmptyTitle>
          <EmptyDescription>
            Try adjusting your filters or add a new patient
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {patients.map((patient) => (
        <PatientCard
          key={patient.id}
          patient={patient}
          onEdit={onEdit}
          onDelete={onDelete}
          onEmail={onEmail}
          onView={onView}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
});
