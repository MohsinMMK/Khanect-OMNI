import { EllipsisIcon, MoveDiagonal2Icon, XIcon } from "lucide-react";
import {
  Button,
  cn,
  Menu,
  MenuPopup,
  MenuGroup,
  MenuItem,
  MenuTrigger,
  Toolbar,
  ToolbarButton,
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
        // Surfaces come from the widget's coss CardFrame; the wrapper only adds the
        // edit-mode ring, at the CardFrame radius (rounded-2xl).
        isEditing && "rounded-2xl ring-2 ring-primary/25 ring-offset-2 ring-offset-background",
      )}
    >
      {!isEditing && showOverflowMenu ? (
        // Centred in the shell's 36px CardFrameHeader, aligned to its px-4 content edge.
        <div className="absolute right-2.5 top-1.5 z-20" data-slot="dashboard-card-overflow">
          <Menu>
            <MenuTrigger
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
            </MenuTrigger>
            <MenuPopup align="end" className="w-36">
              <MenuGroup>
                <MenuItem onClick={() => window.location.reload()}>
                  Refresh data
                </MenuItem>
              </MenuGroup>
            </MenuPopup>
          </Menu>
        </div>
      ) : null}

      {isEditing && (
        <Toolbar
          aria-label={`${title} layout`}
          className="absolute inset-x-1.5 top-1.5 z-20 items-center justify-between gap-2 px-2 py-1"
        >
          <div className="flex min-w-0 items-center gap-2">
            <WidgetDragHandle title={title} disabled={false} />
            {lastUpdated && (
              <span className="truncate text-xs text-muted-foreground tabular-nums">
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
            <ToolbarButton
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-destructive sm:size-7"
                  onClick={onRemove}
                  aria-label={`Remove ${title}`}
                />
              }
            >
              <XIcon data-icon="inline-start" />
            </ToolbarButton>
          </div>
        </Toolbar>
      )}

      <div className="h-full min-h-0">{children}</div>

      {isEditing && (
        <>
          <div className="react-resizable-handle absolute bottom-1 right-1 z-20 flex size-5 cursor-se-resize items-center justify-center rounded-sm bg-primary/10 text-primary opacity-80 hover:opacity-100">
            <MoveDiagonal2Icon className="size-4" />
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
    <ToolbarButton
      render={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 text-xs text-muted-foreground hover:bg-muted hover:text-foreground sm:size-7"
          onClick={onClick}
          aria-label={label}
        />
      }
    >
      {children}
    </ToolbarButton>
  );
}
