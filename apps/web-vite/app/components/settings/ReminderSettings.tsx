"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { toast } from "sonner";
import {
  getProfileServerFn,
  updateReminderSettingsServerFn,
} from "../../lib/server-fns/settings";

const APPOINTMENT_OPTIONS = [1, 2, 6, 12, 24, 48] as const;
const MEDICATION_OPTIONS = [1, 2, 6, 12, 24] as const;
const TASK_OPTIONS = [1, 2, 4, 8] as const;

function formatHourLabel(hours: number): string {
  return hours === 1 ? "1 hour before" : `${hours} hours before`;
}

interface ReminderSelectProps {
  id: string;
  label: string;
  value: number;
  options: readonly number[];
  onChange: (value: number) => void;
  disabled?: boolean;
}

function ReminderSelect({ id, label, value, options, onChange, disabled }: ReminderSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={String(value)}
        onValueChange={(v) => onChange(Number(v))}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="h-10 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((hours) => (
            <SelectItem key={hours} value={String(hours)}>
              {formatHourLabel(hours)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function ReminderSettings() {
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => getProfileServerFn(),
    enabled: typeof window !== "undefined",
  });

  const mutation = useMutation({
    mutationFn: (data: {
      reminderAppointmentHours: number;
      reminderMedicationHours: number;
      reminderTaskHours: number;
    }) => updateReminderSettingsServerFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Reminder settings saved");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to save reminder settings");
    },
  });

  const handleChange = (
    field: "reminderAppointmentHours" | "reminderMedicationHours" | "reminderTaskHours",
    value: number,
  ) => {
    if (!profile) return;
    const next = {
      reminderAppointmentHours: profile.reminderAppointmentHours ?? 24,
      reminderMedicationHours: profile.reminderMedicationHours ?? 12,
      reminderTaskHours: profile.reminderTaskHours ?? 2,
      [field]: value,
    };
    mutation.mutate(next);
  };

  if (isLoading || !profile) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Reminders</h1>
          <p className="text-sm text-muted-foreground">Configure reminder lead times</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Reminder Timing</CardTitle>
            <CardDescription>How far in advance to send reminders</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="h-10 rounded-md bg-muted animate-pulse" />
            <div className="h-10 rounded-md bg-muted animate-pulse" />
            <div className="h-10 rounded-md bg-muted animate-pulse" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Reminders</h1>
        <p className="text-sm text-muted-foreground">Configure reminder lead times</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reminder Timing</CardTitle>
          <CardDescription>How far in advance to send reminders</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ReminderSelect
            id="appt-reminder"
            label="Appointment reminders"
            value={profile.reminderAppointmentHours ?? 24}
            options={APPOINTMENT_OPTIONS}
            onChange={(v) => handleChange("reminderAppointmentHours", v)}
            disabled={mutation.isPending}
          />
          <ReminderSelect
            id="med-reminder"
            label="Medication reminders"
            value={profile.reminderMedicationHours ?? 12}
            options={MEDICATION_OPTIONS}
            onChange={(v) => handleChange("reminderMedicationHours", v)}
            disabled={mutation.isPending}
          />
          <ReminderSelect
            id="task-reminder"
            label="Task due reminders"
            value={profile.reminderTaskHours ?? 2}
            options={TASK_OPTIONS}
            onChange={(v) => handleChange("reminderTaskHours", v)}
            disabled={mutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
