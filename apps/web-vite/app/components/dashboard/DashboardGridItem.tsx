import { EllipsisIcon, MoveDiagonal2Icon, XIcon } from "lucide-react";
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
  /** KPI cards hide non-edit overflow chrome for reference density. */
  showOverflowMenu?: boolean;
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
  showOverflowMenu = true,
}: DashboardGridItemProps) {
  return (
    <div
      className={cn(
        "relative h-full min-h-0",
        // Surface treatment lives on Card appearance="outline" (widgets/KpiMetricCard).
        // Keep edit-mode focus ring on the wrapper only.
        isEditing && "ring-2 ring-primary/25 ring-offset-2 ring-offset-background rounded-4xl",
      )}
    >
      {!isEditing && showOverflowMenu ? (
        // 14px from card right edge (right-3.5); keep top-1.5 vertical placement.
        <div className="absolute right-3.5 top-1.5 z-20" data-slot="dashboard-card-overflow">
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
              <EllipsisIcon aria-hidden="true" data-icon="inline-start" />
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
      ) : null}

      {isEditing && (
        <div className="absolute left-1.5 right-1.5 top-1.5 z-20 flex items-center justify-between gap-2 rounded-md border border-border bg-card/95 px-2 py-1">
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
              <XIcon data-icon="inline-start" />
            </Button>
          </div>
        </div>
      )}

      <div className="h-full min-h-0">{children}</div>

      {isEditing && (
        <>
          <div className="pointer-events-none absolute inset-0 z-10 rounded-4xl bg-transparent" />
          <div className="react-resizable-handle absolute bottom-1 right-1 z-20 flex size-5 cursor-se-resize items-center justify-center rounded-sm bg-primary/10 text-primary opacity-80 hover:opacity-100">
            <MoveDiagonal2Icon className="size-3" />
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
