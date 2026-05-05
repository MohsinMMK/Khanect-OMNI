"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Label,
  Switch,
} from "@khanect/ui";
import {
  Bell,
  CalendarCheck,
  Envelope,
  ShieldCheck,
} from "@/components/icons/phosphor";
import { toast } from "sonner";
import type { UpdateUserSettingsInput } from "@khanect/data-layer";
import {
  getUserSettingsServerFn,
  updateUserSettingsServerFn,
} from "../../lib/server-fns/user-settings";

function ToggleItem({
  id,
  label,
  description,
  checked,
  onChange,
  icon: Icon,
  disabled,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: typeof Bell;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-md bg-muted">
          <Icon className="size-4 text-muted-foreground" />
        </div>
        <div className="flex flex-col">
          <Label htmlFor={id} className="text-sm font-medium">
            {label}
          </Label>
          <span className="text-xs text-muted-foreground">{description}</span>
        </div>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
    </div>
  );
}

export function NotificationSettings() {
  const queryClient = useQueryClient();

  const {
    data: settings,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user-settings"],
    queryFn: () => getUserSettingsServerFn(),
    enabled: typeof window !== "undefined",
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateUserSettingsInput) =>
      updateUserSettingsServerFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-settings"] });
      toast.success("Preference saved");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to save preference");
    },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Manage your notification preferences
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <div className="h-8 rounded bg-muted animate-pulse" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Manage your notification preferences
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <p className="text-sm text-destructive">
              Failed to load notification preferences. Please try again later.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const s = settings ?? {
    notificationEmailAppointments: true,
    notificationEmailBilling: true,
    notificationEmailAlerts: false,
    notificationPushAppointments: true,
    notificationPushAlerts: true,
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          Manage your notification preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email Notifications</CardTitle>
          <CardDescription>Choose which events trigger an email</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col">
          <ToggleItem
            id="email-appts"
            label="Appointments"
            description="New, cancelled, or rescheduled appointments"
            checked={s.notificationEmailAppointments ?? true}
            onChange={(checked) =>
              updateMutation.mutate({ notificationEmailAppointments: checked })
            }
            icon={CalendarCheck}
            disabled={updateMutation.isPending}
          />
          <ToggleItem
            id="email-billing"
            label="Billing"
            description="Payment receipts and invoice updates"
            checked={s.notificationEmailBilling ?? true}
            onChange={(checked) =>
              updateMutation.mutate({ notificationEmailBilling: checked })
            }
            icon={Envelope}
            disabled={updateMutation.isPending}
          />
          <ToggleItem
            id="email-alerts"
            label="System Alerts"
            description="Security and compliance alerts"
            checked={s.notificationEmailAlerts ?? false}
            onChange={(checked) =>
              updateMutation.mutate({ notificationEmailAlerts: checked })
            }
            icon={ShieldCheck}
            disabled={updateMutation.isPending}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Push Notifications</CardTitle>
          <CardDescription>In-app and browser push notifications</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col">
          <ToggleItem
            id="push-appts"
            label="Appointments"
            description="Upcoming appointment reminders"
            checked={s.notificationPushAppointments ?? true}
            onChange={(checked) =>
              updateMutation.mutate({ notificationPushAppointments: checked })
            }
            icon={CalendarCheck}
            disabled={updateMutation.isPending}
          />
          <ToggleItem
            id="push-alerts"
            label="System Alerts"
            description="Real-time operational alerts"
            checked={s.notificationPushAlerts ?? true}
            onChange={(checked) =>
              updateMutation.mutate({ notificationPushAlerts: checked })
            }
            icon={Bell}
            disabled={updateMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
