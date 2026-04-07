import { Button } from "@khanect/ui";
import { GridFour, List } from "@/components/icons/phosphor";

export type ViewMode = "table" | "grid";

interface ViewToggleProps {
  value: ViewMode;
  onChange: (view: ViewMode) => void;
}

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
      <Button
        variant={value === "table" ? "secondary" : "ghost"}
        size="icon"
        className="size-8"
        onClick={() => onChange("table")}
        aria-label="Table view"
      >
        <List />
      </Button>
      <Button
        variant={value === "grid" ? "secondary" : "ghost"}
        size="icon"
        className="size-8"
        onClick={() => onChange("grid")}
        aria-label="Grid view"
      >
        <GridFour />
      </Button>
    </div>
  );
}
