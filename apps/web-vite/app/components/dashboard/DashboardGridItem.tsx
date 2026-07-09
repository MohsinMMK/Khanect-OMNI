import { CornersOut, DotsThree, X } from "@/components/icons/hugeicons";
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@khanect/ui";
import { WidgetDragHandle } from "./WidgetDragHandle";

interface DashboardGridItemProps {
  title: string;
  isEditing: boolean;
  onRemove: () => void;
  onNudge?: (direction: "up" | "down" | "left" | "right") => void;
  children: React.ReactNode;
  lastUpdated?: Date;
  /** Apply official SectionCards surface treatment (KPI widgets). */
  variant?: "kpi" | "default";
}

function timeAgo(date?: Date): string {
  if (!date) return "";
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function DashboardGridItem({
  title,
  isEditing,
  onRemove,
  onNudge,
  children,
  lastUpdated,
  variant = "default",
}: DashboardGridItemProps) {
  return (
    <div
      className={cn(
        "relative h-full min-h-0",
        // Official dashboard-01 card treatment on inset canvas:
        // soft shadow-xs (not default Card shadow-md) so cards sit on bg-background
        // without a harsh third-layer pop against the sidebar chrome.
        "*:data-[slot=card]:h-full *:data-[slot=card]:shadow-xs",
        // KPI SectionCards also use a light primary wash on light mode.
        variant === "kpi" &&
          "*:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card",
        isEditing && "ring-2 ring-primary/25 ring-offset-2 ring-offset-background rounded-4xl",
      )}
    >
      {!isEditing && (
        <div className="absolute right-2 top-2 z-20">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground"
                  aria-label={`${title} options`}
                />
              }
            >
              <DotsThree aria-hidden="true" data-icon="inline-start" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => window.location.reload()}>
                  Refresh data
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {isEditing && (
        <div className="absolute left-2 right-2 top-2 z-20 flex items-center justify-between gap-2 rounded-3xl border border-border bg-card/95 px-2 py-1 shadow-xs backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-2">
            <WidgetDragHandle title={title} disabled={false} />
            {lastUpdated && (
              <span className="truncate text-[10px] text-muted-foreground tabular-nums">
                {timeAgo(lastUpdated)}
              </span>
            )}
          </div>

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
              <X data-icon="inline-start" />
            </Button>
          </div>
        </div>
      )}

      <div className="h-full min-h-0">{children}</div>

      {isEditing && (
        <>
          <div className="pointer-events-none absolute inset-0 z-10 rounded-4xl bg-transparent" />
          <div className="react-resizable-handle absolute bottom-1 right-1 z-20 flex size-5 cursor-se-resize items-center justify-center rounded-sm bg-primary/10 text-primary opacity-80 hover:opacity-100">
            <CornersOut className="size-3" />
          </div>
        </>
      )}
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
