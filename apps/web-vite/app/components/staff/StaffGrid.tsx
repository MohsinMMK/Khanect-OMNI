import { memo } from "react";
import { StaffCard } from "./StaffCard";
import type { StaffMember } from "@khanect/data-layer";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@khanect/ui";
import { UsersThree } from "@/components/icons/phosphor";

interface StaffGridProps {
  staff: StaffMember[];
  onEdit?: (staff: StaffMember) => void;
  onDelete?: (staff: StaffMember) => void;
  onEmail?: (staff: StaffMember) => void;
  onView?: (staff: StaffMember) => void;
}

export const StaffGrid = memo(function StaffGrid({ staff, onEdit, onDelete, onEmail, onView }: StaffGridProps) {
  if (staff.length === 0) {
    return (
      <Empty className="min-h-[300px]">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UsersThree />
          </EmptyMedia>
          <EmptyTitle>No staff members found</EmptyTitle>
          <EmptyDescription>
            Try adjusting your filters or add new staff
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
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
});
