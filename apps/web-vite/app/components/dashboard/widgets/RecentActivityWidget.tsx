import { Users, UsersThree, CalendarCheck, Coins, Bell, Clock } from "@/components/icons/hugeicons";

import { Card, CardContent, CardAction, CardHeader, CardTitle, Badge } from "@khanect/ui";

type ActivityType = "patient" | "staff" | "appointment" | "billing" | "alert";

interface ActivityItem {
  id: string;
  type: ActivityType;
  actor: string;
  action: string;
  target?: string;
  timestamp: string;
}

const typeConfig: Record<
  ActivityType,
  { icon: typeof Users; badgeVariant: "default" | "secondary" | "outline" | "destructive"; label: string }
> = {
  patient: {
    icon: Users,
    badgeVariant: "secondary",
    label: "Patient",
  },
  staff: {
    icon: UsersThree,
    badgeVariant: "outline",
    label: "Staff",
  },
  appointment: {
    icon: CalendarCheck,
    badgeVariant: "default",
    label: "Appointment",
  },
  billing: {
    icon: Coins,
    badgeVariant: "outline",
    label: "Billing",
  },
  alert: {
    icon: Bell,
    badgeVariant: "destructive",
    label: "Alert",
  },
};

const mockActivities: ActivityItem[] = [
  {
    id: "1",
    type: "patient",
    actor: "Dr. Sharma",
    action: "admitted",
    target: "Ravi Kumar",
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    type: "appointment",
    actor: "Reception",
    action: "booked appointment for",
    target: "Priya Nair",
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    type: "billing",
    actor: "Billing Desk",
    action: "generated invoice",
    target: "₹12,500",
    timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    type: "staff",
    actor: "HR",
    action: "onboarded",
    target: "Nurse Lakshmi",
    timestamp: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    type: "alert",
    actor: "System",
    action: "triggered low stock alert for",
    target: "O-negative blood",
    timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
  {
    id: "6",
    type: "patient",
    actor: "Dr. Reddy",
    action: "discharged",
    target: "Anil Gupta",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "7",
    type: "appointment",
    actor: "Dr. Patel",
    action: "cancelled appointment for",
    target: "Sneha Rao",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "8",
    type: "billing",
    actor: "Insurance",
    action: "approved claim",
    target: "ICICI Lombard",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
];

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function RecentActivityWidget() {
  return (
    <Card className="@container/card h-full min-h-0">
      <CardHeader className="shrink-0">
        <CardTitle>Recent Activity</CardTitle>
        <CardAction>
          <Clock className="size-4 text-muted-foreground" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 gap-y-2 overflow-y-auto py-1">
          {mockActivities.map((activity) => {
            const config = typeConfig[activity.type];
            const Icon = config.icon;
            return (
              <div
                key={activity.id}
                className="flex items-start gap-3 rounded-lg border border-border/50 bg-card/50 p-3 transition-colors hover:bg-muted/50"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1 gap-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate">
                      <span className="font-semibold">{activity.actor}</span> {activity.action}
                      {activity.target && <span className="font-semibold"> {activity.target}</span>}
                    </p>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {timeAgo(activity.timestamp)}
                    </span>
                  </div>
                  <Badge variant={config.badgeVariant} className="mt-1">
                    {config.label}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
