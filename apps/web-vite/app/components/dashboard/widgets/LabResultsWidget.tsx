import { Card, CardContent, CardHeader, CardTitle, Badge, cn } from "@khanect/ui";
import { Flask } from "@/components/icons/phosphor";

type LabOrderType = "Blood Test" | "Urine Analysis" | "X-Ray" | "MRI" | "CT Scan";
type LabStatus = "pending" | "in-progress" | "completed" | "critical";
type LabPriority = "routine" | "urgent" | "stat";

interface LabOrder {
  id: string;
  type: LabOrderType;
  patient: string;
  status: LabStatus;
  priority: LabPriority;
}

const labOrders: LabOrder[] = [
  {
    id: "1",
    type: "Blood Test",
    patient: "Ravi Kumar",
    status: "completed",
    priority: "routine",
  },
  {
    id: "2",
    type: "MRI",
    patient: "Anita Sharma",
    status: "in-progress",
    priority: "urgent",
  },
  {
    id: "3",
    type: "CT Scan",
    patient: "Mohammed Ali",
    status: "pending",
    priority: "stat",
  },
  {
    id: "4",
    type: "Urine Analysis",
    patient: "Priya Nair",
    status: "completed",
    priority: "routine",
  },
  {
    id: "5",
    type: "X-Ray",
    patient: "Vikram Rao",
    status: "critical",
    priority: "urgent",
  },
  {
    id: "6",
    type: "Blood Test",
    patient: "Sunita Devi",
    status: "pending",
    priority: "routine",
  },
  {
    id: "7",
    type: "CT Scan",
    patient: "Arjun Mehta",
    status: "in-progress",
    priority: "stat",
  },
  {
    id: "8",
    type: "MRI",
    patient: "Lakshmi Iyer",
    status: "pending",
    priority: "urgent",
  },
];

const statusConfig: Record<
  LabStatus,
  { variant: "outline" | "warning" | "success" | "destructive"; label: string }
> = {
  pending: { variant: "outline", label: "Pending" },
  "in-progress": { variant: "warning", label: "In Progress" },
  completed: { variant: "success", label: "Completed" },
  critical: { variant: "destructive", label: "Critical" },
};

const priorityConfig: Record<
  LabPriority,
  { variant: "secondary" | "warning" | "destructive"; label: string }
> = {
  routine: { variant: "secondary", label: "Routine" },
  urgent: { variant: "warning", label: "Urgent" },
  stat: { variant: "destructive", label: "STAT" },
};

const cardClassName =
  "h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none";

export function LabResultsWidget() {
  return (
    <Card className={cardClassName}>
      <CardHeader className="flex flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">Lab Results</CardTitle>
        <Flask className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card px-4 pb-4 pt-4">
        <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <span className="flex-1">Order</span>
          <span className="w-28 shrink-0 hidden sm:inline">Patient</span>
          <span className="w-20 text-center shrink-0">Status</span>
          <span className="w-16 text-right shrink-0">Priority</span>
        </div>
        <div className="flex-1 gap-y-1 overflow-y-auto py-1">
          {labOrders.map((order) => {
            const status = statusConfig[order.status];
            const priority = priorityConfig[order.priority];
            return (
              <div
                key={order.id}
                className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/50 px-3 py-2 transition-colors hover:bg-muted/50"
              >
                <span className="flex-1 text-sm font-semibold truncate">
                  {order.type}
                </span>
                <span className="w-28 shrink-0 text-sm text-muted-foreground hidden sm:inline truncate">
                  {order.patient}
                </span>
                <span className="w-20 shrink-0 text-center">
                  <Badge
                    variant={status.variant}
                    className={cn("text-[10px] px-1.5 py-0")}
                  >
                    {status.label}
                  </Badge>
                </span>
                <span className="w-16 shrink-0 text-right">
                  <Badge
                    variant={priority.variant}
                    className={cn("text-[10px] px-1.5 py-0")}
                  >
                    {priority.label}
                  </Badge>
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex justify-end">
          <button
            type="button"
            className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            View all
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
