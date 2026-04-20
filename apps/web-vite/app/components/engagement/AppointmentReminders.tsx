/**
 * Appointment Reminders — manage patient appointment reminders.
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { useAppointmentReminders, useDeleteReminder } from "@khanect/data-layer";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { Bell, Trash, MessageSquare, Smartphone, Mail } from "@/components/icons/phosphor";

function ReminderTypeIcon({ type }: { type: string }) {
  switch (type) {
    case "sms":
      return <MessageSquare className="size-3" />;
    case "push":
      return <Smartphone className="size-3" />;
    case "email":
      return <Mail className="size-3" />;
    default:
      return <Bell className="size-3" />;
  }
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "sent":
      return <Badge className="bg-success/10 text-success text-[10px]">Sent</Badge>;
    case "scheduled":
      return <Badge className="bg-primary/10 text-primary text-[10px]">Scheduled</Badge>;
    case "failed":
      return <Badge className="bg-destructive/10 text-destructive text-[10px]">Failed</Badge>;
    case "cancelled":
      return (
        <Badge variant="outline" className="text-[10px]">
          Cancelled
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="text-[10px]">
          {status}
        </Badge>
      );
  }
}

interface AppointmentRemindersProps {
  runtime: DataLayerRuntime;
  patientId: string;
}

export function AppointmentReminders({ runtime, patientId }: AppointmentRemindersProps) {
  const { data } = useAppointmentReminders(runtime, patientId);
  const deleteMutation = useDeleteReminder(runtime);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const reminders = data?.reminders ?? [];

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="size-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Appointment Reminders</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {reminders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reminders scheduled.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {reminders.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <ReminderTypeIcon type={reminder.type} />
                    <span className="text-xs font-medium capitalize">{reminder.type}</span>
                    <StatusBadge status={reminder.status} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(reminder.scheduled_at).toLocaleString("en-IN")}
                  </p>
                  {reminder.content && (
                    <p className="text-xs text-muted-foreground line-clamp-1">{reminder.content}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => handleDelete(reminder.id)}
                  disabled={deletingId === reminder.id}
                >
                  <Trash className="size-3 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
