import { Input, Button } from "@khanect/ui";
import { ViewToggle, type ViewMode } from "../staff/ViewToggle";
import { Faders, MagnifyingGlass, Plus } from "@/components/icons/phosphor";

interface PatientToolbarProps {
  viewMode: ViewMode;
  onViewChange: (view: ViewMode) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onFilter?: () => void;
  onAdd?: () => void;
}

export function PatientToolbar({
  viewMode,
  onViewChange,
  searchValue,
  onSearchChange,
  onFilter,
  onAdd,
}: PatientToolbarProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Search */}
      <div className="relative">
        <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 h-10 w-[200px] lg:w-[280px]"
          data-testid="patient-search"
        />
      </div>

      {/* View Toggle */}
      <ViewToggle value={viewMode} onChange={onViewChange} />

      {/* Filter */}
      <Button variant="outline" size="sm" onClick={onFilter} className="gap-2 h-10">
        <Faders data-icon="inline-start" />
        Filter
      </Button>

      {/* Add Patient */}
      <Button
        size="sm"
        onClick={onAdd}
        className="gap-2 h-10 bg-emerald-600 hover:bg-emerald-700"
        data-testid="add-patient"
      >
        <Plus data-icon="inline-start" />
        Add Patient
      </Button>
    </div>
  );
}
