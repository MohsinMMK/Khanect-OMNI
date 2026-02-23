
"use client"

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { IconClock as Clock, IconAlertCircle as AlertCircle } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export interface KanbanTask {
  id: string;
  title: string;
  patientName: string;
  type: "rx" | "lab" | "supply";
  priority: "low" | "medium" | "high" | "critical";
  status: "pending" | "processing" | "ready" | "done";
  timeElapsed: string;
}

interface KanbanCardProps {
  task: KanbanTask;
}

export function KanbanCard({ task }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priorityColors = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-blue-100 text-blue-600",
    high: "bg-orange-100 text-orange-600",
    critical: "bg-red-100 text-red-600 animate-pulse",
  };

  const typeLabels = {
    rx: "Pharmacy",
    lab: "Lab Test",
    supply: "Supply",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn("touch-none", isDragging && "opacity-50")}
    >
      <Card className="cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow border-l-4" style={{
        borderLeftColor: task.type === 'rx' ? '#8EABC8' : task.type === 'lab' ? '#E3ECF4' : '#B7CBDF'
      }}>
        <CardContent className="p-3 space-y-2">
          <div className="flex justify-between items-start">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5">
              {typeLabels[task.type]}
            </Badge>
            <Badge className={cn("text-[10px] px-1.5 py-0 h-5 border-0", priorityColors[task.priority])}>
              {task.priority}
            </Badge>
          </div>
          
          <div className="space-y-1">
            <h4 className="font-medium text-sm leading-tight">{task.title}</h4>
            <p className="text-xs text-muted-foreground">{task.patientName}</p>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{task.timeElapsed}</span>
            </div>
            <Avatar className="h-5 w-5">
               <AvatarFallback className="text-[9px]">JD</AvatarFallback>
            </Avatar>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
