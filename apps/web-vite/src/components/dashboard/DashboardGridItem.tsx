import { X, CornersOut } from "@phosphor-icons/react";
import { Button, cn } from "@khanect/ui";
import { WidgetDragHandle } from "./WidgetDragHandle";

interface DashboardGridItemProps {
  title: string;
  isEditing: boolean;
  onRemove: () => void;
  onNudge?: (direction: "up" | "down" | "left" | "right") => void;
  children: React.ReactNode;
}

export function DashboardGridItem({
  title,
  isEditing,
  onRemove,
  onNudge,
  children,
}: DashboardGridItemProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-xl border border-border/40 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm transition-shadow",
        isEditing && "ring-1 ring-primary/20",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/40 px-3 py-2">
        <WidgetDragHandle title={title} disabled={!isEditing} />

        {isEditing && (
          <div className="flex items-center gap-1">
            {onNudge && (
              <>
                <NudgeButton label="Move left" onClick={() => onNudge("left")}>
                  ←
                </NudgeButton>
                <NudgeButton label="Move right" onClick={() => onNudge("right")}>
                  →
                </NudgeButton>
                <NudgeButton label="Move up" onClick={() => onNudge("up")}>
                  ↑
                </NudgeButton>
                <NudgeButton label="Move down" onClick={() => onNudge("down")}>
                  ↓
                </NudgeButton>
              </>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground hover:text-destructive"
              onClick={onRemove}
              aria-label={`Remove ${title}`}
            >
              <X className="size-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="relative min-h-0 flex-1 p-3">
        {children}
        {isEditing && (
          <div className="pointer-events-none absolute inset-0 bg-transparent" />
        )}

        {isEditing && (
          <div className="react-resizable-handle absolute bottom-1 right-1 flex size-5 cursor-se-resize items-center justify-center rounded-sm bg-primary/10 text-primary opacity-80 hover:opacity-100">
            <CornersOut className="size-3" />
          </div>
        )}
      </div>
    </div>
  );
}

function NudgeButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-7 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
      onClick={onClick}
      aria-label={label}
    >
      {children}
    </Button>
  );
}
