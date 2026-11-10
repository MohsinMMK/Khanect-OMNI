/**
 * RemindersManager — manage appointment reminders.
 */

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "@khanect/ui";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardAction,
  CardHeader,
  CardPanel,
  CardTitle,
  Empty,
  EmptyDescription,
  Frame,
  FramePanel,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@khanect/ui";
import { DataCard } from "@/components/shell/page-kit";
import {
  BellIcon,
  CalendarIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleXIcon,
  Loader2Icon,
  MailIcon,
  MessageSquareIcon,
  PencilIcon,
  PlusIcon,
  SendIcon,
  SmartphoneIcon,
} from "lucide-react";
import {
  allRemindersQueryOptions,
  createReminderServerFn,
  deleteReminderServerFn,
} from "@/lib/server-fns/engagement";
import type { Reminder } from "@/lib/server/view-types";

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

function ChannelIcon({ channel, className }: { channel: Channel; className?: string }) {
  switch (channel) {
    case "sms":
      return <MessageSquareIcon className={cn("size-3", className)} />;
    case "email":
      return <MailIcon className={cn("size-3", className)} />;
    case "push":
      return <SmartphoneIcon className={cn("size-3", className)} />;
    default:
      return <BellIcon className={cn("size-3", className)} />;
  }
}

/** Channel as a stock coss Badge. */
function ChannelBadge({ channel }: { channel: Channel }) {
  switch (channel) {
    case "sms":
      return <Badge>SMS</Badge>;
    case "email":
      return <Badge variant="secondary">Email</Badge>;
    case "push":
      return <Badge variant="secondary">Push</Badge>;
    default:
      return <Badge variant="outline">{channel}</Badge>;
  }
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "sent":
      return <CircleCheckIcon className="size-3 text-primary" />;
    case "failed":
      return <CircleXIcon className="size-3 text-destructive" />;
    case "scheduled":
      return <SendIcon className="size-3 text-muted-foreground" />;
    default:
      return null;
  }
}

/** Delivery status as a stock coss Badge; only a failure is red. */
function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "sent":
      return <Badge>Delivered</Badge>;
    case "failed":
      return <Badge variant="destructive">Failed</Badge>;
    case "scheduled":
      return <Badge>Pending</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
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
      <div className="flex items-center justify-center gap-2 py-10">
        <Spinner />
        <span className="text-sm text-muted-foreground">Loading reminders…</span>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="error">
        <CircleAlertIcon />
        <AlertDescription>Failed to load reminders. Refresh the page or try again later.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col gap-4">
        <TabsList variant="underline" className="w-full justify-start">
          <TabsTab value="schedule" className="flex items-center gap-2">
            <CalendarIcon className="size-4" />
            Schedule
          </TabsTab>
          <TabsTab value="log" className="flex items-center gap-2">
            <SendIcon className="size-4" />
            Delivery Log
          </TabsTab>
          <TabsTab value="templates" className="flex items-center gap-2">
            <BellIcon className="size-4" />
            Templates
          </TabsTab>
        </TabsList>

        <TabsPanel value="schedule" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Upcoming Reminders</h2>
            <Button
              size="sm"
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
                <Loader2Icon className="animate-spin" data-icon="inline-start" />
              ) : (
                <PlusIcon data-icon="inline-start" />
              )}
              Add Reminder
            </Button>
          </div>
          {scheduleReminders.length === 0 ? (
            <Empty className="py-6 md:py-6">
              <EmptyDescription>No upcoming reminders.</EmptyDescription>
            </Empty>
          ) : (
            <div className="flex flex-col gap-4">
              {groupByDate(scheduleReminders).map(([date, items]) => (
                <div key={date} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" size="lg" className="tabular-nums">
                      {new Date(date).getDate()}
                    </Badge>
                    <span className="text-sm font-medium">
                      {new Date(date).toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </span>
                  </div>
                  <Frame className="ms-10">
                    {items.map((reminder) => (
                      <FramePanel key={reminder.id} className="flex items-center justify-between p-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-medium">{reminder.patient}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{reminder.type}</span>
                            <ChannelBadge channel={reminder.channel} />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {formatTime(reminder.date)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Delete reminder"
                            onClick={() => deleteReminder.mutate(reminder.id)}
                            disabled={deleteReminder.isPending}
                          >
                            <CircleXIcon className="text-destructive" />
                          </Button>
                        </div>
                      </FramePanel>
                    ))}
                  </Frame>
                </div>
              ))}
            </div>
          )}
        </TabsPanel>

        <TabsPanel value="log" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Delivery Log</h2>
          </div>
          <DataCard layout="table">
            <Table variant="card">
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
                    <TableCell className="font-medium">{entry.patient}</TableCell>
                    <TableCell>{entry.type}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ChannelIcon channel={entry.channel} />
                        <span className="text-xs capitalize">{entry.channel}</span>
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
          </DataCard>
        </TabsPanel>

        <TabsPanel value="templates" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent Templates</h2>
          </div>
          {templates.length === 0 ? (
            <Empty className="py-6 md:py-6">
              <EmptyDescription>
                No templates yet. Reminders will appear here as they are created.
              </EmptyDescription>
            </Empty>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((template) => (
                <Card key={template.id}>
                  <CardHeader>
                    <CardTitle>{template.name}</CardTitle>
                    <div>
                      <ChannelBadge channel={template.channel} />
                    </div>
                    <CardAction>
                      <Button variant="ghost" size="icon-sm" aria-label="Edit template">
                        <PencilIcon />
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardPanel>
                    <p className="text-xs text-muted-foreground line-clamp-3">{template.content}</p>
                  </CardPanel>
                </Card>
              ))}
            </div>
          )}
        </TabsPanel>
      </Tabs>
    </div>
  );
}
