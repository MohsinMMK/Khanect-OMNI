"use client";

import { useState, useMemo } from "react";
import { isToday, formatDistanceToNow } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { Menu, MenuPopup, MenuTrigger } from "@khanect/ui";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  ScrollArea,
  Separator,
  Skeleton,
} from "@khanect/ui";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@khanect/ui/components/tooltip";
import { ArrowRightIcon, BellIcon, CheckIcon, CircleAlertIcon } from "lucide-react";
import { NotificationItem } from "./NotificationItem";
import type { NotificationItemProps } from "./NotificationItem";
import { alertsListQueryOptions } from "@/lib/server-fns/alerts";
import type { AlertItem } from "@/lib/server/view-types";

interface Notification extends Omit<NotificationItemProps, "timestamp"> {
  id: string;
  timestamp: Date;
}

function mapAlertToNotification(alert: AlertItem): Notification {
  return {
    id: alert.id,
    title: alert.title,
    message: alert.message ?? "",
    timestamp: new Date(alert.created_at),
    type:
      alert.severity === "critical" ? "alert" : alert.severity === "warning" ? "billing" : "system",
    read: false, // TODO(v0.8): Add read status to alerts schema
  };
}

export function NotificationCenter() {
  const { data: alerts, isLoading, error } = useQuery(alertsListQueryOptions);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const notifications = useMemo(() => {
    if (!alerts) return [];
    return alerts.map(mapAlertToNotification);
  }, [alerts]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readIds.has(n.id)).length,
    [notifications, readIds],
  );

  const todayNotifications = useMemo(
    () => notifications.filter((n) => isToday(n.timestamp)),
    [notifications],
  );

  const earlierNotifications = useMemo(
    () => notifications.filter((n) => !isToday(n.timestamp)),
    [notifications],
  );

  const markAllAsRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  const formatTimestamp = (date: Date) => {
    return formatDistanceToNow(date, { addSuffix: true });
  };

  return (
    <Menu>
      <Tooltip>
        <TooltipTrigger
          render={
            <MenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="relative"
                  aria-label="Notifications"
                />
              }
            >
              <BellIcon data-icon="inline-start" />
              {unreadCount > 0 && (
                <Badge variant="destructive" size="sm" className="absolute -top-0.5 -right-0.5">
                  {unreadCount}
                </Badge>
              )}
            </MenuTrigger>
          }
        />
        <TooltipPopup side="bottom">Notifications</TooltipPopup>
      </Tooltip>

      <MenuPopup align="end" className="w-80 p-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm font-semibold text-foreground">Notifications</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="xs" onClick={markAllAsRead}>
              <CheckIcon data-icon="inline-start" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="h-[320px]">
          {isLoading && (
            <div className="flex flex-col gap-2 px-4 py-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          )}

          {error && (
            <div className="px-4 py-3">
              <Alert variant="error">
                <CircleAlertIcon aria-hidden="true" />
                <AlertDescription>Failed to load notifications.</AlertDescription>
              </Alert>
            </div>
          )}

          {!isLoading && !error && notifications.length === 0 && (
            <Empty className="py-8 md:py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BellIcon aria-hidden="true" />
                </EmptyMedia>
                <EmptyDescription>No notifications</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}

          {/* Today */}
          {todayNotifications.length > 0 && (
            <div className="flex flex-col">
              <span className="px-4 py-1.5 text-xs font-medium text-muted-foreground">Today</span>
              {todayNotifications.map((n) => (
                <NotificationItem
                  key={n.id}
                  title={n.title}
                  message={n.message}
                  timestamp={formatTimestamp(n.timestamp)}
                  type={n.type}
                  read={readIds.has(n.id)}
                  avatarUrl={n.avatarUrl}
                  avatarFallback={n.avatarFallback}
                />
              ))}
            </div>
          )}

          {todayNotifications.length > 0 && earlierNotifications.length > 0 && <Separator />}

          {/* Earlier */}
          {earlierNotifications.length > 0 && (
            <div className="flex flex-col">
              <span className="px-4 py-1.5 text-xs font-medium text-muted-foreground">Earlier</span>
              {earlierNotifications.map((n) => (
                <NotificationItem
                  key={n.id}
                  title={n.title}
                  message={n.message}
                  timestamp={formatTimestamp(n.timestamp)}
                  type={n.type}
                  read={readIds.has(n.id)}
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
            className="w-full justify-between"
            onClick={() => (window.location.href = "/dashboard")}
          >
            View all notifications
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </MenuPopup>
    </Menu>
  );
}
