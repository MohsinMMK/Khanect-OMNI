import { Button, InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { ViewToggle, type ViewMode } from "./ViewToggle";
import { PlusIcon, SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";

interface StaffToolbarProps {
  viewMode: ViewMode;
  onViewChange: (view: ViewMode) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onFilter?: () => void;
  onAdd?: () => void;
  activeFilterCount?: number;
}

export function StaffToolbar({
  viewMode,
  onViewChange,
  searchValue,
  onSearchChange,
  onFilter,
  onAdd,
  activeFilterCount = 0,
}: StaffToolbarProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      {/* Search */}
      <InputGroup className="w-[200px] lg:w-[280px]">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          size="lg"
          placeholder="Search..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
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
        size="sm"
        onClick={onFilter}
        className="gap-2 h-10 sm:h-10"
        data-testid="staff-filter-btn"
      >
        <SlidersHorizontalIcon data-icon="inline-start" />
        Filter
        {activeFilterCount > 0 && (
          <span className="inline-flex items-center justify-center rounded-full bg-primary-foreground text-primary text-xs font-medium size-5">
            {activeFilterCount}
          </span>
        )}
      </Button>

      {/* Add Staff */}
      <Button size="sm" onClick={onAdd} className="gap-2 h-10 sm:h-10">
        <PlusIcon data-icon="inline-start" />
        Add Staff
      </Button>
    </div>
  );
}
