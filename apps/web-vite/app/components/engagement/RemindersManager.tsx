/**
 * RemindersManager — manage appointment reminders.
 */

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "@khanect/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import {
  Bell,
  Calendar,
  PaperPlaneRight,
  CheckCircle,
  XCircle,
  Plus,
  Pencil,
  Envelope,
  DeviceMobile,
  MessageSquare,
  Spinner,
} from "@/components/icons/phosphor";
import {
  allRemindersQueryOptions,
  createReminderServerFn,
  deleteReminderServerFn,
} from "@/lib/server-fns/engagement";
import type { Reminder } from "@/lib/server/engagement-data";

type Channel = "sms" | "email" | "push";

interface Template {
  id: string;
  name: string;
  channel: Channel;
  content: string;
}

function inferChannel(type: string): Channel {
  const t = type.toLowerCase();
  if (t.includes("sms") || t.includes("text")) return "sms";
  if (t.includes("email") || t.includes("mail")) return "email";
  if (t.includes("push") || t.includes("app")) return "push";
  return "sms";
}

function ChannelIcon({
  channel,
  className,
}: {
  channel: Channel;
  className?: string;
}) {
  switch (channel) {
    case "sms":
      return <MessageSquare className={cn("size-3", className)} />;
    case "email":
      return <Envelope className={cn("size-3", className)} />;
    case "push":
      return <DeviceMobile className={cn("size-3", className)} />;
    default:
      return <Bell className={cn("size-3", className)} />;
  }
}

function ChannelBadge({ channel }: { channel: Channel }) {
  switch (channel) {
    case "sms":
      return (
        <Badge className="bg-primary/10 text-primary text-xs">SMS</Badge>
      );
    case "email":
      return (
        <Badge className="bg-info/10 text-info text-xs">Email</Badge>
      );
    case "push":
      return (
        <Badge className="bg-warning/10 text-warning text-xs">Push</Badge>
      );
    default:
      return (
        <Badge variant="outline" className="text-xs">
          {channel}
        </Badge>
      );
  }
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "sent":
      return <CheckCircle className="size-3 text-success" />;
    case "failed":
      return <XCircle className="size-3 text-destructive" />;
    case "scheduled":
      return <PaperPlaneRight className="size-3 text-muted-foreground" />;
    default:
      return null;
  }
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "sent":
      return (
        <Badge className="bg-success/10 text-success text-xs">Delivered</Badge>
      );
    case "failed":
      return (
        <Badge className="bg-destructive/10 text-destructive text-xs">
          Failed
        </Badge>
      );
    case "scheduled":
      return (
        <Badge className="bg-primary/10 text-primary text-xs">Pending</Badge>
      );
    default:
      return <Badge variant="outline" className="text-xs">{status}</Badge>;
  }
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function groupByDate(reminders: Array<{ date: string; [key: string]: any }>) {
  const groups: Record<string, typeof reminders> = {};
  for (const r of reminders) {
    const date = r.date.split("T")[0];
    if (!groups[date]) groups[date] = [];
    groups[date].push(r);
  }
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
}

export function RemindersManager() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("schedule");

  const { data, isLoading, error } = useQuery(allRemindersQueryOptions());

  const createReminder = useMutation({
    mutationFn: (vars: {
      patient_id: string;
      type: string;
      scheduled_at: string;
      content: string;
      appointment_id?: string;
    }) => createReminderServerFn({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["engagement", "reminders"] });
    },
  });

  const deleteReminder = useMutation({
    mutationFn: (id: string) => deleteReminderServerFn({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["engagement", "reminders"] });
    },
  });

  const reminders: Reminder[] = data?.reminders ?? [];

  // Derive "templates" from unique reminder content
  const templates: Template[] = useMemo(() => {
    const seen = new Set<string>();
    const result: Template[] = [];
    for (const r of reminders) {
      if (!seen.has(r.content)) {
        seen.add(r.content);
        result.push({
          id: r.id,
          name: r.type || "Reminder",
          channel: inferChannel(r.type),
          content: r.content,
        });
      }
      if (result.length >= 6) break;
    }
    return result;
  }, [reminders]);

  interface ScheduleItem {
    id: string;
    patient: string;
    date: string;
    type: string;
    channel: Channel;
  }

  // Schedule: group upcoming reminders by date
  const scheduleReminders: ScheduleItem[] = useMemo(() => {
    return reminders
      .filter((r) => r.status === "scheduled" || !r.sent_at)
      .map((r) => ({
        id: r.id,
        patient: r.patient_id?.slice(0, 8) + "…" || "Unknown",
        date: r.scheduled_at,
        type: r.type || "Reminder",
        channel: inferChannel(r.type),
      }));
  }, [reminders]);

  interface LogEntry {
    id: string;
    patient: string;
    type: string;
    channel: Channel;
    sentAt: string;
    status: string;
  }

  // Delivery log: show sent or all reminders
  const deliveryLog: LogEntry[] = useMemo(() => {
    return reminders.map((r) => ({
      id: r.id,
      patient: r.patient_id?.slice(0, 8) + "…" || "Unknown",
      type: r.type || "Reminder",
      channel: inferChannel(r.type),
      sentAt: r.sent_at || r.scheduled_at,
      status: r.sent_at ? "sent" : r.status === "cancelled" ? "failed" : "scheduled",
    }));
  }, [reminders]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Spinner className="size-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-muted-foreground">Loading reminders…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-sm text-destructive">
        Failed to load reminders: {error.message}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Bell className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Appointment Reminders
          </h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage reminder schedules and delivery logs
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-col gap-4"
      >
        <TabsList variant="line" className="w-full justify-start">
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <Calendar className="size-4" />
            Schedule
          </TabsTrigger>
          <TabsTrigger value="log" className="flex items-center gap-2">
            <PaperPlaneRight className="size-4" />
            Delivery Log
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <Bell className="size-4" />
            Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Upcoming Reminders</h2>
            <Button
              size="sm"
              className="flex items-center gap-2"
              onClick={() =>
                createReminder.mutate({
                  patient_id: crypto.randomUUID(),
                  type: "Appointment",
                  scheduled_at: new Date(Date.now() + 86400000).toISOString(),
                  content: "Your appointment is tomorrow. Please arrive 15 minutes early.",
                })
              }
              disabled={createReminder.isPending}
            >
              {createReminder.isPending ? (
                <Spinner className="size-3 animate-spin" />
              ) : (
                <Plus className="size-3" />
              )}
              Add Reminder
            </Button>
          </div>
          {scheduleReminders.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No upcoming reminders.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {groupByDate(scheduleReminders).map(([date, items]) => (
                <div key={date} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <span className="text-xs font-semibold">
                        {new Date(date).getDate()}
                      </span>
                    </div>
                    <span className="text-sm font-medium">
                      {new Date(date).toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 pl-10">
                    {items.map((reminder) => (
                      <Card
                        key={reminder.id}
                        className="flex items-center justify-between p-3"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-medium">
                            {reminder.patient}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {reminder.type}
                            </span>
                            <ChannelBadge channel={reminder.channel} />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {formatTime(reminder.date)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => deleteReminder.mutate(reminder.id)}
                            disabled={deleteReminder.isPending}
                          >
                            <XCircle className="size-3 text-destructive" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="log" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Delivery Log</h2>
          </div>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Sent Time</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deliveryLog.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">
                      {entry.patient}
                    </TableCell>
                    <TableCell>{entry.type}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ChannelIcon channel={entry.channel} />
                        <span className="text-xs capitalize">
                          {entry.channel}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(entry.sentAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <StatusIcon status={entry.status} />
                        <StatusBadge status={entry.status} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent Templates</h2>
          </div>
          {templates.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No templates yet. Reminders will appear here as they are created.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((template) => (
                <Card key={template.id} className="flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-semibold">
                        {template.name}
                      </CardTitle>
                      <Button variant="ghost" size="icon" className="size-7">
                        <Pencil className="size-3" />
                      </Button>
                    </div>
                    <ChannelBadge channel={template.channel} />
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {template.content}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
