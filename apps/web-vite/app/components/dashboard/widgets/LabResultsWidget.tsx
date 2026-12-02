import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import {
  DashboardCardShell,
  dashboardControlClass,
  dashboardListBodyClass,
} from "../DashboardCardShell";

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
  { variant: "outline" | "secondary" | "default" | "destructive"; label: string }
> = {
  pending: { variant: "outline", label: "Pending" },
  "in-progress": { variant: "secondary", label: "In Progress" },
  completed: { variant: "default", label: "Completed" },
  critical: { variant: "destructive", label: "Critical" },
};

const priorityConfig: Record<
  LabPriority,
  { variant: "secondary" | "outline" | "destructive"; label: string }
> = {
  routine: { variant: "secondary", label: "Routine" },
  urgent: { variant: "outline", label: "Urgent" },
  stat: { variant: "destructive", label: "STAT" },
};

export function LabResultsWidget({ href }: { href?: string }) {
  return (
    <DashboardCardShell title="Lab Results" href={href} contentClassName="gap-1 p-2">
      <div
        data-slot="dashboard-list-body"
        className={`${dashboardControlClass} ${dashboardListBodyClass}`}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead className="hidden sm:table-cell">Patient</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Priority</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {labOrders.map((order) => {
              const status = statusConfig[order.status];
              const priority = priorityConfig[order.priority];
              return (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.type}</TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{order.patient}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={status.variant} size="sm">
                      {status.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={priority.variant} size="sm">
                      {priority.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-none justify-end">
        <Button variant="ghost" size="xs" className="text-muted-foreground">
          View all
        </Button>
      </div>
    </DashboardCardShell>
  );
}
