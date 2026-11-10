import { Button } from "@khanect/ui";
import { LayoutGridIcon, MenuIcon } from "lucide-react";

export type ViewMode = "table" | "grid";

interface ViewToggleProps {
  value: ViewMode;
  onChange: (view: ViewMode) => void;
}

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <div className="flex h-9 items-center gap-1 rounded-3xl border bg-muted/50 p-0.5">
      <Button
        variant={value === "table" ? "secondary" : "ghost"}
        size="icon"
        className="size-8"
        onClick={() => onChange("table")}
        aria-label="Table view"
      >
        <MenuIcon data-icon="inline-end" />
      </Button>
      <Button
        variant={value === "grid" ? "secondary" : "ghost"}
        size="icon"
        className="size-8"
        onClick={() => onChange("grid")}
        aria-label="Grid view"
      >
        <LayoutGridIcon data-icon="inline-end" />
      </Button>
    </div>
  );
}
