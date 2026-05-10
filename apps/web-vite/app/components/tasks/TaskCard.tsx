import { useState } from "react";
import { Avatar, AvatarFallback, Badge, cn } from "@khanect/ui";
import { Clock } from "@/components/icons/phosphor";
import { isToday, isTomorrow, differenceInDays } from "date-fns";

export type Priority = "low" | "medium" | "high";

export interface TaskItem {
  id: string;
  title: string;
  assignee: { name: string; initials: string };
  priority: Priority;
  dueDate: Date;
  description?: string;
}

interface TaskCardProps extends TaskItem {
  onDragStart?: (e: React.DragEvent) => void;
}

const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string }
> = {
  low: { label: "Low", color: "text-success", bg: "bg-success-subtle" },
  medium: { label: "Medium", color: "text-warning", bg: "bg-warning-subtle" },
  high: { label: "High", color: "text-destructive", bg: "bg-destructive-subtle" },
};

function formatDueDate(date: Date): string {
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  const days = differenceInDays(date, new Date());
  if (days < 0) return `${Math.abs(days)} days ago`;
  return `${days} days`;
}

export function TaskCard({
  title,
  assignee,
  priority,
  dueDate,
  description,
  onDragStart,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const priorityConfig = PRIORITY_CONFIG[priority];

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={() => setExpanded((prev) => !prev)}
      className={cn(
        "group cursor-grab rounded-lg border border-border bg-card p-4 shadow-soft transition-all hover:shadow-elevated",
        "active:cursor-grabbing"
      )}
    >
      {/* Title */}
      <h4 className="text-sm font-medium leading-snug text-foreground">
        {title}
      </h4>

      {/* Priority + Due date */}
      <div className="mt-3 flex items-center gap-2">
        <Badge
          variant="secondary"
          className={cn(
            "border-0 text-xs font-medium",
            priorityConfig.bg,
            priorityConfig.color
          )}
        >
          {priorityConfig.label}
        </Badge>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="size-3" />
          {formatDueDate(dueDate)}
        </span>
      </div>

      {/* Assignee */}
      <div className="mt-3 flex items-center gap-2">
        <Avatar className="size-6">
          <AvatarFallback className="bg-primary/10 text-[10px] font-medium text-primary">
            {assignee.initials}
          </AvatarFallback>
        </Avatar>
        <span className="text-xs text-muted-foreground">{assignee.name}</span>
      </div>

      {/* Expanded details */}
      {expanded && description && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      )}
    </div>
  );
}
