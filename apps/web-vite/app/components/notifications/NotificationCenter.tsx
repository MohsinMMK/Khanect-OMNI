"use client";

import { useState, useMemo } from "react";
import { isToday, formatDistanceToNow } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@khanect/ui";
import { Badge, Button, ScrollArea, Separator } from "@khanect/ui";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@khanect/ui/components/tooltip";
import { Bell, Check, ArrowRight } from "@/components/icons/phosphor";
import { NotificationItem } from "./NotificationItem";
import type { NotificationItemProps } from "./NotificationItem";

interface Notification extends Omit<NotificationItemProps, "timestamp"> {
  id: string;
  timestamp: Date;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "Appointment confirmed",
    message: "Dr. Sharma confirmed your appointment for tomorrow at 10:00 AM.",
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    type: "appointment",
    read: false,
    avatarFallback: "DS",
  },
  {
    id: "2",
    title: "Low inventory alert",
    message: "Paracetamol 500mg stock has fallen below the reorder threshold.",
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    type: "alert",
    read: false,
  },
  {
    id: "3",
    title: "Invoice generated",
    message: "Invoice #INV-2847 for Rs. 12,500 has been generated and sent.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
    type: "billing",
    read: false,
  },
  {
    id: "4",
    title: "System maintenance",
    message: "Scheduled maintenance will occur tonight from 2:00 AM to 4:00 AM.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
    type: "system",
    read: true,
  },
  {
    id: "5",
    title: "Patient discharge",
    message: "Ravi Kumar has been discharged from Ward 3B. Finalize the discharge summary.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26),
    type: "appointment",
    read: true,
    avatarFallback: "RK",
  },
  {
    id: "6",
    title: "Claim rejected",
    message: "Insurance claim #CLM-9912 was rejected due to missing documentation.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
    type: "alert",
    read: true,
  },
  {
    id: "7",
    title: "Payment received",
    message: "Rs. 8,200 credited for invoice #INV-2812 via UPI.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72),
    type: "billing",
    read: false,
  },
];

export function NotificationCenter() {
  const [notifications, setNotifications] =
    useState<Notification[]>(MOCK_NOTIFICATIONS);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const todayNotifications = useMemo(
    () => notifications.filter((n) => isToday(n.timestamp)),
    [notifications]
  );

  const earlierNotifications = useMemo(
    () => notifications.filter((n) => !isToday(n.timestamp)),
    [notifications]
  );

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const formatTimestamp = (date: Date) => {
    return formatDistanceToNow(date, { addSuffix: true });
  };

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger>
              <Button
                variant="ghost"
                size="icon-sm"
                className="relative"
                aria-label="Notifications"
              >
                <Bell data-icon="inline-start" className="size-5" />
                {unreadCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[10px]"
                  >
                    {unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
          }
        />
        <TooltipContent side="bottom">Notifications</TooltipContent>
      </Tooltip>

      <DropdownMenuContent align="end" className="w-80 p-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm font-semibold text-foreground">
            Notifications
          </span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="xs"
              className="h-auto gap-1.5 px-2 py-1 text-xs"
              onClick={markAllAsRead}
            >
              <Check className="size-3" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="h-[320px]">
          {/* Today */}
          {todayNotifications.length > 0 && (
            <div className="flex flex-col">
              <span className="px-4 py-1.5 text-xs font-medium text-muted-foreground">
                Today
              </span>
              {todayNotifications.map((n) => (
                <NotificationItem
                  key={n.id}
                  title={n.title}
                  message={n.message}
                  timestamp={formatTimestamp(n.timestamp)}
                  type={n.type}
                  read={n.read}
                  avatarUrl={n.avatarUrl}
                  avatarFallback={n.avatarFallback}
                />
              ))}
            </div>
          )}

          {todayNotifications.length > 0 && earlierNotifications.length > 0 && (
            <Separator />
          )}

          {/* Earlier */}
          {earlierNotifications.length > 0 && (
            <div className="flex flex-col">
              <span className="px-4 py-1.5 text-xs font-medium text-muted-foreground">
                Earlier
              </span>
              {earlierNotifications.map((n) => (
                <NotificationItem
                  key={n.id}
                  title={n.title}
                  message={n.message}
                  timestamp={formatTimestamp(n.timestamp)}
                  type={n.type}
                  read={n.read}
                  avatarUrl={n.avatarUrl}
                  avatarFallback={n.avatarFallback}
                />
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="border-t px-4 py-2.5">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-between text-xs"
          >
            View all notifications
            <ArrowRight className="size-3" />
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
