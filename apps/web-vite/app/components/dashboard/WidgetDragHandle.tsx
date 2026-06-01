import { DotsSixVertical } from "@/components/icons/hugeicons";
import { cn } from "@khanect/ui";

interface WidgetDragHandleProps {
  title: string;
  disabled?: boolean;
  className?: string;
}

export function WidgetDragHandle({ title, disabled, className }: WidgetDragHandleProps) {
  return (
    <div
      className={cn(
        "drag-handle flex items-center gap-1.5 rounded px-1.5 py-0.5 text-muted-foreground transition-colors",
        disabled
          ? "cursor-not-allowed opacity-50"
          : "cursor-move hover:bg-muted hover:text-foreground",
        className,
      )}
      aria-label={`Drag to move ${title}`}
      role="button"
      aria-disabled={disabled}
    >
      <DotsSixVertical className="size-4" weight="bold" />
      <span className="text-xs font-medium">{title}</span>
    </div>
  );
}
