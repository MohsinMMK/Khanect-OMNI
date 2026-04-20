import { PatientCard } from "./PatientCard";
import type { PatientWithUI } from "./types";

interface PatientGridProps {
  patients: PatientWithUI[];
  onEdit?: () => void;
  onDelete?: (patient: PatientWithUI) => void;
  onEmail?: (patient: PatientWithUI) => void;
  onView?: (patient: PatientWithUI) => void;
  onNavigate?: (patientId: string) => void;
}

export function PatientGrid({
  patients,
  onEdit,
  onDelete,
  onEmail,
  onView,
  onNavigate,
}: PatientGridProps) {
  if (patients.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed">
        <div className="text-center">
          <p className="text-lg font-medium">No patients found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your filters or add a new patient
          </p>
        </div>
      </div>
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
}
