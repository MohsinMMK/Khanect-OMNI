import { BellIcon, CalendarCheckIcon, CoinsIcon, IdCardLanyardIcon, UsersIcon } from "lucide-react";

import { Badge } from "@khanect/ui";
import {
  DashboardCardShell,
  dashboardControlClass,
  dashboardListBodyClass,
} from "../DashboardCardShell";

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
  { icon: typeof UsersIcon; badgeVariant: "default" | "secondary" | "outline" | "destructive"; label: string }
> = {
  patient: {
    icon: UsersIcon,
    badgeVariant: "secondary",
    label: "Patient",
  },
  staff: {
    icon: IdCardLanyardIcon,
    badgeVariant: "outline",
    label: "Staff",
  },
  appointment: {
    icon: CalendarCheckIcon,
    badgeVariant: "default",
    label: "Appointment",
  },
  billing: {
    icon: CoinsIcon,
    badgeVariant: "outline",
    label: "Billing",
  },
  alert: {
    icon: BellIcon,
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

export function RecentActivityWidget({ href }: { href?: string }) {
  return (
    <DashboardCardShell title="Recent Activity" href={href} contentClassName="p-2">
        <div
          data-slot="dashboard-list-body"
          className={`${dashboardControlClass} ${dashboardListBodyClass} flex flex-col gap-0`}
        >
          {mockActivities.map((activity) => {
            const config = typeConfig[activity.type];
            const Icon = config.icon;
            return (
              <div
                key={activity.id}
                className="flex items-start gap-3 border-b border-border/60 px-1 py-3 last:border-b-0 transition-colors hover:bg-muted/40"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1 gap-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate text-muted-foreground">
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
      </DashboardCardShell>
  );
}
