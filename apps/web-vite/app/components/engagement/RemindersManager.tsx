/**
 * RemindersManager — manage appointment reminder templates, schedule, and delivery log.
 */

import { useState } from "react";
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
} from "@/components/icons/phosphor";
import { Alert, AlertTitle, AlertDescription } from "@khanect/ui";

type Channel = "sms" | "email" | "push";

interface Template {
  id: string;
  name: string;
  channel: Channel;
  content: string;
}

interface ScheduledReminder {
  id: string;
  patient: string;
  date: string;
  type: string;
  channel: Channel;
}

interface DeliveryLogEntry {
  id: string;
  patient: string;
  type: string;
  channel: Channel;
  sentAt: string;
  status: "delivered" | "failed" | "pending";
}

const templates: Template[] = [
  {
    id: "1",
    name: "Appointment Reminder",
    channel: "sms",
    content:
      "Your appointment is scheduled for tomorrow at 10:00 AM with Dr. Sharma. Please arrive 15 minutes early.",
  },
  {
    id: "2",
    name: "Medication Reminder",
    channel: "push",
    content:
      "Time to take your prescribed medication. Please don't forget your daily dosage of Amoxicillin 500mg.",
  },
  {
    id: "3",
    name: "Follow-up Reminder",
    channel: "email",
    content:
      "This is a friendly reminder to schedule your follow-up appointment. It's been 2 weeks since your last visit.",
  },
];

const scheduleReminders: ScheduledReminder[] = [
  {
    id: "1",
    patient: "Ravi Kumar",
    date: "2026-05-06T09:00:00",
    type: "Appointment",
    channel: "sms",
  },
  {
    id: "2",
    patient: "Priya Singh",
    date: "2026-05-06T14:30:00",
    type: "Follow-up",
    channel: "email",
  },
  {
    id: "3",
    patient: "Anita Reddy",
    date: "2026-05-07T10:00:00",
    type: "Medication",
    channel: "push",
  },
  {
    id: "4",
    patient: "Vijay Rao",
    date: "2026-05-07T11:30:00",
    type: "Appointment",
    channel: "sms",
  },
  {
    id: "5",
    patient: "Sunita Devi",
    date: "2026-05-08T09:00:00",
    type: "Follow-up",
    channel: "email",
  },
  {
    id: "6",
    patient: "Mohammed Ali",
    date: "2026-05-08T16:00:00",
    type: "Medication",
    channel: "push",
  },
  {
    id: "7",
    patient: "Lakshmi N",
    date: "2026-05-09T08:30:00",
    type: "Appointment",
    channel: "sms",
  },
  {
    id: "8",
    patient: "Rajesh G",
    date: "2026-05-09T13:00:00",
    type: "Follow-up",
    channel: "email",
  },
  {
    id: "9",
    patient: "Deepa K",
    date: "2026-05-10T10:30:00",
    type: "Medication",
    channel: "push",
  },
  {
    id: "10",
    patient: "Kiran S",
    date: "2026-05-10T15:00:00",
    type: "Appointment",
    channel: "sms",
  },
];

const deliveryLog: DeliveryLogEntry[] = [
  {
    id: "1",
    patient: "Ravi Kumar",
    type: "Appointment",
    channel: "sms",
    sentAt: "2026-05-05T08:00:00",
    status: "delivered",
  },
  {
    id: "2",
    patient: "Priya Singh",
    type: "Follow-up",
    channel: "email",
    sentAt: "2026-05-05T08:05:00",
    status: "delivered",
  },
  {
    id: "3",
    patient: "Anita Reddy",
    type: "Medication",
    channel: "push",
    sentAt: "2026-05-05T08:10:00",
    status: "failed",
  },
  {
    id: "4",
    patient: "Vijay Rao",
    type: "Appointment",
    channel: "sms",
    sentAt: "2026-05-05T08:15:00",
    status: "pending",
  },
  {
    id: "5",
    patient: "Sunita Devi",
    type: "Follow-up",
    channel: "email",
    sentAt: "2026-05-05T08:20:00",
    status: "delivered",
  },
  {
    id: "6",
    patient: "Mohammed Ali",
    type: "Medication",
    channel: "push",
    sentAt: "2026-05-05T08:25:00",
    status: "delivered",
  },
  {
    id: "7",
    patient: "Lakshmi N",
    type: "Appointment",
    channel: "sms",
    sentAt: "2026-05-05T08:30:00",
    status: "failed",
  },
  {
    id: "8",
    patient: "Rajesh G",
    type: "Follow-up",
    channel: "email",
    sentAt: "2026-05-05T08:35:00",
    status: "pending",
  },
];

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

function StatusIcon({
  status,
}: {
  status: DeliveryLogEntry["status"];
}) {
  switch (status) {
    case "delivered":
      return <CheckCircle className="size-3 text-success" />;
    case "failed":
      return <XCircle className="size-3 text-destructive" />;
    case "pending":
      return <PaperPlaneRight className="size-3 text-muted-foreground" />;
    default:
      return null;
  }
}

function StatusBadge({
  status,
}: {
  status: DeliveryLogEntry["status"];
}) {
  switch (status) {
    case "delivered":
      return (
        <Badge className="bg-success/10 text-success text-xs">Delivered</Badge>
      );
    case "failed":
      return (
        <Badge className="bg-destructive/10 text-destructive text-xs">
          Failed
        </Badge>
      );
    case "pending":
      return (
        <Badge className="bg-primary/10 text-primary text-xs">Pending</Badge>
      );
    default:
      return null;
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

function groupByDate(reminders: ScheduledReminder[]) {
  const groups: Record<string, ScheduledReminder[]> = {};
  for (const r of reminders) {
    const date = r.date.split("T")[0];
    if (!groups[date]) groups[date] = [];
    groups[date].push(r);
  }
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
}

export function RemindersManager() {
  const [activeTab, setActiveTab] = useState("templates");

  return (
    <div className="flex flex-col gap-6 p-6">
      <Alert className="border-warning/20 bg-warning/10 text-warning">
        <AlertTitle>Backend pending</AlertTitle>
        <AlertDescription className="text-warning/80">
          Reminder management is not yet connected to the backend. Changes will not persist.
        </AlertDescription>
      </Alert>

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
          Manage reminder templates, schedules, and delivery logs
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-col gap-4"
      >
        <TabsList variant="line" className="w-full justify-start">
          <TabsTrigger
            value="templates"
            className="flex items-center gap-2"
          >
            <Bell className="size-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger
            value="schedule"
            className="flex items-center gap-2"
          >
            <Calendar className="size-4" />
            Schedule
          </TabsTrigger>
          <TabsTrigger value="log" className="flex items-center gap-2">
            <PaperPlaneRight className="size-4" />
            Delivery Log
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Reminder Templates</h2>
            <Button size="sm" className="flex items-center gap-2">
              <Plus className="size-3" />
              Add Template
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <Card key={template.id} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">
                      {template.name}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                    >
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
        </TabsContent>

        <TabsContent value="schedule" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Upcoming Reminders</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="size-4" />
              <span>May 2026</span>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            {groupByDate(scheduleReminders).map(([date, reminders]) => (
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
                  {reminders.map((reminder) => (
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
                      <span className="text-xs text-muted-foreground">
                        {formatTime(reminder.date)}
                      </span>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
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
      </Tabs>
    </div>
  );
}
