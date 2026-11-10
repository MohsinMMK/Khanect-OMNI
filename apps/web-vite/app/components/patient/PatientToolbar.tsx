import { Button, InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { ViewToggle, type ViewMode } from "../staff/ViewToggle";
import { PlusIcon, SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";

interface PatientToolbarProps {
  viewMode: ViewMode;
  onViewChange: (view: ViewMode) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onFilter?: () => void;
  onAdd?: () => void;
  activeFilterCount?: number;
}

export function PatientToolbar({
  viewMode,
  onViewChange,
  searchValue,
  onSearchChange,
  onFilter,
  onAdd,
  activeFilterCount = 0,
}: PatientToolbarProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {/* Search */}
      <InputGroup className="w-[200px] lg:w-[280px]">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          placeholder="Search..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          data-testid="patient-search"
        />
        {searchValue && (
          <InputGroupAddon align="inline-end">
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              <XIcon />
            </Button>
          </InputGroupAddon>
        )}
      </InputGroup>

      {/* View Toggle */}
      <ViewToggle value={viewMode} onChange={onViewChange} />

      {/* Filter */}
      <Button
        variant={activeFilterCount > 0 ? "default" : "outline"}
        onClick={onFilter}
        className="gap-2"
        data-testid="patient-filter-btn"
      >
        <SlidersHorizontalIcon data-icon="inline-start" />
        Filter
        {activeFilterCount > 0 && (
          <span className="inline-flex items-center justify-center rounded-full bg-primary-foreground text-primary text-xs font-medium size-5">
            {activeFilterCount}
          </span>
        )}
      </Button>

      {/* Add Patient */}
      <Button onClick={onAdd} className="gap-2" data-testid="add-patient">
        <PlusIcon data-icon="inline-start" />
        Add Patient
      </Button>
    </div>
  );
}
