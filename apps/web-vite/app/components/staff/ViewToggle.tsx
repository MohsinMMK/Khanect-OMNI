import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator } from "@khanect/ui";
import { LayoutGridIcon, MenuIcon } from "lucide-react";

export type ViewMode = "table" | "grid";

interface ViewToggleProps {
  value: ViewMode;
  onChange: (view: ViewMode) => void;
}

function isViewMode(value: unknown): value is ViewMode {
  return value === "table" || value === "grid";
}

/** coss outline toggle group (p-toggle-group-4); exactly one view is always pressed. */
export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <ToggleGroup
      aria-label="View"
      variant="outline"
      size="lg"
      value={[value]}
      onValueChange={(next) => {
        // Pressing the active toggle again yields []; keep the current view instead.
        const [selected] = next;
        if (isViewMode(selected)) onChange(selected);
      }}
    >
      <ToggleGroupItem value="table" aria-label="Table view">
        <MenuIcon />
      </ToggleGroupItem>
      <ToggleGroupSeparator />
      <ToggleGroupItem value="grid" aria-label="Grid view">
        <LayoutGridIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
