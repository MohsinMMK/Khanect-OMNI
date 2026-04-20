import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AppointmentReminders } from "@/components/engagement/AppointmentReminders";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { Bell } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_authenticated/_admin/engagement/reminders")({
  component: EngagementRemindersPage,
  pendingComponent: ContentSkeleton,
});

function EngagementRemindersPage() {
  const runtime = createWebRuntime();
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Bell className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Appointment Reminders</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage SMS, push, and email reminders for patients
        </p>
      </div>
      <AppointmentReminders runtime={runtime} patientId="550e8400-e29b-41d4-a716-446655440001" />
    </div>
  );
}
