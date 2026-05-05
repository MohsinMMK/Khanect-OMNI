"use client";

import { Badge, Avatar, AvatarFallback, AvatarImage } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import {
  CalendarCheck,
  WarningCircle,
  Receipt,
  Gear,
} from "@/components/icons/phosphor";

type NotificationType = "appointment" | "alert" | "billing" | "system";

export interface NotificationItemProps {
  title: string;
  message: string;
  timestamp: string;
  type: NotificationType;
  read: boolean;
  avatarUrl?: string;
  avatarFallback?: string;
}

const typeConfig: Record<
  NotificationType,
  {
    label: string;
    variant: "info" | "warning" | "secondary" | "outline";
    Icon: typeof CalendarCheck;
  }
> = {
  appointment: {
    label: "Appointment",
    variant: "info",
    Icon: CalendarCheck,
  },
  alert: {
    label: "Alert",
    variant: "warning",
    Icon: WarningCircle,
  },
  billing: {
    label: "Billing",
    variant: "secondary",
    Icon: Receipt,
  },
  system: {
    label: "System",
    variant: "outline",
    Icon: Gear,
  },
};

export function NotificationItem({
  title,
  message,
  timestamp,
  type,
  read,
  avatarUrl,
  avatarFallback,
}: NotificationItemProps) {
  const config = typeConfig[type];
  const { Icon } = config;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-accent",
        read && "opacity-60"
      )}
    >
      {avatarUrl || avatarFallback ? (
        <Avatar className="size-8 shrink-0">
          {avatarUrl && (
            <AvatarImage src={avatarUrl} alt={avatarFallback || ""} />
          )}
          <AvatarFallback className="text-xs">
            {avatarFallback?.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      ) : (
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
          <Icon className="size-4 text-muted-foreground" />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{title}</span>
          <Badge
            variant={config.variant as never}
            className="h-5 px-1.5 text-[10px]"
          >
            {config.label}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">{message}</p>
        <span className="text-[11px] text-muted-foreground">{timestamp}</span>
      </div>
    </div>
  );
}
