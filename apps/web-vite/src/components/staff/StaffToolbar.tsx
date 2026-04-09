import { Input } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { ViewToggle, type ViewMode } from "./ViewToggle";
import { Faders, MagnifyingGlass, Plus } from "@/components/icons/phosphor";

interface StaffToolbarProps {
  viewMode: ViewMode;
  onViewChange: (view: ViewMode) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onFilter?: () => void;
  onAdd?: () => void;
}

export function StaffToolbar({ 
  viewMode, 
  onViewChange, 
  searchValue, 
  onSearchChange,
  onFilter, 
  onAdd 
}: StaffToolbarProps) {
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
        />
      </div>

      {/* View Toggle */}
      <ViewToggle value={viewMode} onChange={onViewChange} />
      
      {/* Filter */}
      <Button variant="outline" size="sm" onClick={onFilter} className="gap-2 h-10">
        <Faders data-icon="inline-start" />
        Filter
      </Button>
      
      {/* Add Staff */}
      <Button size="sm" onClick={onAdd} className="gap-2 h-10 bg-purple-600 hover:bg-purple-700">
        <Plus data-icon="inline-start" />
        Add Staff
      </Button>
    </div>
  );
}
