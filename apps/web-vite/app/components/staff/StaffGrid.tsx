import { StaffCard } from "./StaffCard";
import type { StaffMember } from "@khanect/data-layer";

interface StaffGridProps {
  staff: StaffMember[];
  onEdit?: (staff: StaffMember) => void;
  onDelete?: (staff: StaffMember) => void;
  onEmail?: (staff: StaffMember) => void;
  onView?: (staff: StaffMember) => void;
}

export function StaffGrid({ staff, onEdit, onDelete, onEmail, onView }: StaffGridProps) {
  if (staff.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed">
        <div className="text-center">
          <p className="text-lg font-medium">No staff members found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your filters or add new staff
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {staff.map((member) => (
        <StaffCard
          key={member.id}
          staff={member}
          onEdit={onEdit}
          onDelete={onDelete}
          onEmail={onEmail}
          onView={onView}
        />
      ))}
    </div>
  );
}
