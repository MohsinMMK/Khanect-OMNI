import { Users, UsersThree, CalendarCheck, Coins, Bell, Clock } from "@/components/icons/phosphor";

import { Card, CardContent, CardHeader, CardTitle, Badge, cn } from "@khanect/ui";

type ActivityType = "patient" | "staff" | "appointment" | "billing" | "alert";

interface ActivityItem {
  id: string;
  type: ActivityType;
  actor: string;
  action: string;
  target?: string;
  timestamp: string;
}

const typeConfig: Record<ActivityType, { icon: typeof Users; badgeClass: string; label: string }> = {
  patient: {
    icon: Users,
    badgeClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    label: "Patient",
  },
  staff: {
    icon: UsersThree,
    badgeClass: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
    label: "Staff",
  },
  appointment: {
    icon: CalendarCheck,
    badgeClass: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
    label: "Appointment",
  },
  billing: {
    icon: Coins,
    badgeClass: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    label: "Billing",
  },
  alert: {
    icon: Bell,
    badgeClass: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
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
    <Card className="h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none">
      <CardHeader className="flex flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
        <Clock className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card px-4 pb-4 pt-4">
        <div className="flex-1 gap-y-2 overflow-y-auto py-1">
          {mockActivities.map((activity) => {
            const config = typeConfig[activity.type];
            const Icon = config.icon;
            return (
              <div
                key={activity.id}
                className="flex items-start gap-3 rounded-lg border border-border/50 bg-card/50 p-3 transition-colors hover:bg-muted/50"
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    config.badgeClass,
                  )}
                >
                  <Icon className="size-4" weight="fill" />
                </div>
                <div className="min-w-0 flex-1 gap-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate">
                      <span className="font-semibold">{activity.actor}</span>{" "}
                      {activity.action}
                      {activity.target && (
                        <span className="font-semibold"> {activity.target}</span>
                      )}
                    </p>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {timeAgo(activity.timestamp)}
                    </span>
                  </div>
                  <Badge
                    variant="secondary"
                    className={cn("mt-1 text-[10px] px-1.5 py-0", config.badgeClass)}
                  >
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
