import { useState } from "react";
import { Avatar, AvatarFallback, Badge, Card, CardPanel, Separator } from "@khanect/ui";
import { ClockIcon } from "lucide-react";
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

/** Only high priority is red today; it maps to the coss `error` Badge. */
const PRIORITY_CONFIG: Record<Priority, { label: string; variant: "outline" | "secondary" | "destructive" }> = {
  low: { label: "Low", variant: "outline" },
  medium: { label: "Medium", variant: "secondary" },
  high: { label: "High", variant: "destructive" },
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
    <Card
      draggable
      onDragStart={onDragStart}
      onClick={() => setExpanded((prev) => !prev)}
      className="cursor-grab active:cursor-grabbing"
    >
      <CardPanel className="flex flex-col gap-3 p-4">
        <h4 className="text-sm font-medium leading-snug text-foreground">{title}</h4>

        {/* Priority + Due date */}
        <div className="flex items-center gap-2">
          <Badge variant={priorityConfig.variant}>{priorityConfig.label}</Badge>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ClockIcon aria-hidden="true" className="size-3" />
            {formatDueDate(dueDate)}
          </span>
        </div>

        {/* Assignee */}
        <div className="flex items-center gap-2">
          <Avatar className="size-6">
            <AvatarFallback className="text-xs">{assignee.initials}</AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground">{assignee.name}</span>
        </div>

        {/* Expanded details */}
        {expanded && description && (
          <>
            <Separator />
            <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
          </>
        )}
      </CardPanel>
    </Card>
  );
}
