import { useMemo } from "react";
import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  alertsListQueryOptions,
  scheduleWindowQueryOptions,
  tasksListQueryOptions,
  useTenantSessionQuery,
  type MobileAlert,
  type ScheduleEvent,
  type Task,
} from "@khanect/data-layer";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardAction,
  CardPanel,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  ScrollArea,
  Tabs,
  TabsPanel,
  TabsList,
  TabsTab,
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
  cn,
} from "@khanect/ui";

import {
  ArrowRightIcon,
  BellIcon,
  BotIcon,
  CalendarCheckIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  ClockIcon,
  InfoIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StethoscopeIcon,
  TriangleAlertIcon,
  UsersIcon,
} from "lucide-react";

import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider")({
  component: ProviderDashboardPage,
  pendingComponent: ContentSkeleton,
});

function ProviderDashboardPage() {
  const todayWindow = getTodayWindow();
  const sessionQuery = useTenantSessionQuery(webRuntime);
  const { data: scheduleResult } = useSuspenseQuery(
    scheduleWindowQueryOptions(webRuntime, todayWindow),
  );
  const { data: taskResult } = useSuspenseQuery(
    tasksListQueryOptions(webRuntime, { limit: 12, offset: 0 }),
  );
  const { data: alertResult } = useSuspenseQuery(
    alertsListQueryOptions(webRuntime, { limit: 8, offset: 0 }),
  );

  const events = scheduleResult?.events ?? [];
  const tasks = taskResult?.data ?? [];
  const alerts = alertResult?.data ?? [];
  const openTasks = tasks.filter(
    (task) => task.status !== "completed" && task.status !== "cancelled",
  );
  const urgentAlerts = alerts.filter(
    (alert) => alert.severity === "urgent" || alert.severity === "high",
  );
  const nextEvent = events.find((event) => new Date(event.scheduledAt).getTime() >= Date.now());
  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const taskCompletion = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const providerName = sessionQuery.data?.profile.fullName ?? "Doctor";
  const tenantName = sessionQuery.data?.tenant.name ?? "Khanect Hospital";

  const shiftSummary = useMemo(
    () => [
      {
        label: "Appointments",
        value: events.length,
        detail: nextEvent ? `Next ${formatTime(nextEvent.scheduledAt)}` : "No upcoming visits",
        icon: CalendarCheckIcon,
      },
      {
        label: "Open tasks",
        value: openTasks.length,
        detail: `${taskCompletion}% completed today`,
        icon: ClipboardListIcon,
      },
      {
        label: "Smart alerts",
        value: urgentAlerts.length,
        detail: urgentAlerts.length > 0 ? "Needs review" : "No urgent alerts",
        icon: BellIcon,
      },
    ],
    [events.length, nextEvent, openTasks.length, taskCompletion, urgentAlerts.length],
  );

  return (
    <PageSurface>
      <PageHeader
        title="Provider Home"
        description="Clinical worklist, tasks, and alerts for the current shift."
      />
      <Frame>
        <FrameHeader className="gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-3xl flex-col gap-3">
            <Badge variant="secondary" className="w-fit">
              <SparklesIcon data-icon="inline-start" />
              Provider workbench
            </Badge>
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-2xl font-bold">
                {getGreeting()}, {providerName}
              </h2>
              <FrameDescription className="max-w-2xl">
                Clinical worklist, pending tasks, and smart alerts for your shift at {tenantName}.
              </FrameDescription>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex items-center gap-2 font-medium">
              <ClockIcon className="size-4 text-muted-foreground" aria-hidden="true" />
              {formatDate(new Date())}
            </div>
            <div className="text-xs text-muted-foreground">Shift focus: 8:00 AM - 4:00 PM</div>
          </div>
        </FrameHeader>

        <div className="grid gap-1 md:grid-cols-3">
          {shiftSummary.map((item) => (
            <FramePanel key={item.label} className="flex items-start justify-between gap-3 p-4">
              <div className="flex flex-col gap-1">
                <FrameDescription>{item.label}</FrameDescription>
                <span className="font-heading text-2xl font-bold tabular-nums">{item.value}</span>
                <span className="text-xs text-muted-foreground">{item.detail}</span>
              </div>
              <item.icon className="size-4 text-muted-foreground" aria-hidden="true" />
            </FramePanel>
          ))}
        </div>
      </Frame>

      {scheduleResult.warning && (
        <Alert>
          <InfoIcon />
          <AlertTitle>Partial schedule data</AlertTitle>
          <AlertDescription>{scheduleResult.warning}</AlertDescription>
        </Alert>
      )}

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,0.8fr)]">
        <Card className="min-h-0 overflow-hidden">
          <CardHeader className="flex flex-col gap-3 pb-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Clinical worklist</CardTitle>
              <CardDescription>Appointments and patient-facing work for today.</CardDescription>
            </div>
            <Button variant="outline" size="sm" render={<Link to="/provider/schedule" />}>
              View schedule
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </CardHeader>
          <CardPanel className="min-h-0">
            {events.length === 0 ? (
              <Empty className="min-h-64">
                <EmptyMedia variant="icon">
                  <CalendarCheckIcon />
                </EmptyMedia>
                <EmptyHeader>
                  <EmptyTitle>No appointments scheduled</EmptyTitle>
                  <EmptyDescription>Your clinical worklist is clear for today.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ScrollArea className="h-[28rem] pr-3">
                <Frame role="list">
                  {events.slice(0, 10).map((event, index) => (
                    <WorklistItem key={event.id} event={event} index={index} />
                  ))}
                </Frame>
              </ScrollArea>
            )}
          </CardPanel>
        </Card>

        <div className="grid min-h-0 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Shift progress</CardTitle>
              <CardDescription>Task throughput and urgent attention load.</CardDescription>
            </CardHeader>
            <CardPanel className="flex flex-col gap-4">
              <Progress value={taskCompletion}>
                <div className="flex w-full items-center justify-between gap-3">
                  <ProgressLabel className="text-xs">Tasks completed</ProgressLabel>
                  <ProgressValue className="text-xs text-muted-foreground" />
                </div>
                {/* coss Progress renders children instead of its default track, so compose it. */}
                <ProgressTrack>
                  <ProgressIndicator />
                </ProgressTrack>
              </Progress>
              <div className="grid grid-cols-3 gap-2 text-center">
                <MetricPill label="Open" value={openTasks.length} />
                <MetricPill label="Done" value={completedTasks} />
                <MetricPill label="Urgent" value={urgentAlerts.length} />
              </div>
            </CardPanel>
          </Card>

          <Tabs defaultValue="tasks" className="min-h-0">
            <div className="flex items-center justify-between gap-3">
              <TabsList>
                <TabsTab value="tasks">Task stream</TabsTab>
                <TabsTab value="alerts">Smart alerts</TabsTab>
              </TabsList>
              <TooltipProvider delay={100}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button variant="ghost" size="icon-sm" aria-label="Provider assistant hint" />
                    }
                  >
                    <BotIcon />
                  </TooltipTrigger>
                  <TooltipPopup>
                    Use the right rail assistant for clinical copilot workflows.
                  </TooltipPopup>
                </Tooltip>
              </TooltipProvider>
            </div>

            <TabsPanel value="tasks" className="min-h-0">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Task stream</CardTitle>
                  <CardDescription>Assigned tasks ordered for shift execution.</CardDescription>
                </CardHeader>
                <CardPanel>
                  {tasks.length === 0 ? (
                    <Empty className="min-h-56">
                      <EmptyMedia variant="icon">
                        <ClipboardListIcon />
                      </EmptyMedia>
                      <EmptyHeader>
                        <EmptyTitle>No assigned tasks</EmptyTitle>
                        <EmptyDescription>New clinical tasks will appear here.</EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    <ScrollArea className="h-[22rem] pr-3">
                      <Frame role="list">
                        {tasks.map((task, index) => (
                          <TaskStreamItem key={task.id} task={task} index={index} />
                        ))}
                      </Frame>
                    </ScrollArea>
                  )}
                </CardPanel>
              </Card>
            </TabsPanel>

            <TabsPanel value="alerts" className="min-h-0">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Smart alerts</CardTitle>
                  <CardDescription>
                    Clinical and compliance signals that need review.
                  </CardDescription>
                </CardHeader>
                <CardPanel>
                  {alerts.length === 0 ? (
                    <Empty className="min-h-56">
                      <EmptyMedia variant="icon">
                        <ShieldCheckIcon />
                      </EmptyMedia>
                      <EmptyHeader>
                        <EmptyTitle>All clear</EmptyTitle>
                        <EmptyDescription>No urgent smart alerts for this shift.</EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {alerts.map((alert) => (
                        <SmartAlertItem key={alert.id} alert={alert} />
                      ))}
                    </div>
                  )}
                </CardPanel>
              </Card>
            </TabsPanel>
          </Tabs>
        </div>
      </div>

      <QuickActions />
    </PageSurface>
  );
}

// Layout for the worklist/task rows rendered as coss FramePanels inside a Frame list.
const WORK_ITEM_PANEL_CLASS = "flex items-center gap-3 p-3";
const WORK_ITEM_MEDIA_CLASS = "flex size-8 shrink-0 items-center justify-center [&_svg]:size-4";
const WORK_ITEM_CONTENT_CLASS = "flex min-w-0 flex-1 flex-col gap-1";
const WORK_ITEM_ACTIONS_CLASS = "flex shrink-0 items-center gap-2";

function WorklistItem({ event, index }: { event: ScheduleEvent; index: number }) {
  return (
    <FramePanel
      role="listitem"
      className={cn(
        WORK_ITEM_PANEL_CLASS,
        "animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both duration-200 motion-reduce:animate-none",
      )}
      style={{ animationDelay: `${index * 35}ms` }}
    >
      <div className={cn(WORK_ITEM_MEDIA_CLASS, "text-muted-foreground")} aria-hidden="true">
        <StethoscopeIcon />
      </div>
      <div className={WORK_ITEM_CONTENT_CLASS}>
        <FrameTitle>{event.reason ?? "General consultation"}</FrameTitle>
        <FrameDescription className="line-clamp-2">
          {event.patientId ? `Patient ${event.patientId.slice(0, 8)}` : "Unassigned patient"} at{" "}
          {formatTime(event.scheduledAt)} for {event.durationMinutes} min
        </FrameDescription>
      </div>
      <div className={WORK_ITEM_ACTIONS_CLASS}>
        <Badge variant={getScheduleBadgeVariant(event.status)}>{formatLabel(event.status)}</Badge>
      </div>
    </FramePanel>
  );
}

function TaskStreamItem({ task, index }: { task: Task; index: number }) {
  return (
    <FramePanel
      role="listitem"
      className={cn(
        WORK_ITEM_PANEL_CLASS,
        "animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both duration-200 motion-reduce:animate-none",
      )}
      style={{ animationDelay: `${index * 35}ms` }}
    >
      <div
        className={cn(
          WORK_ITEM_MEDIA_CLASS,
          task.priority === "urgent" ? "text-destructive" : "text-muted-foreground",
        )}
        aria-hidden="true"
      >
        {task.status === "completed" ? <CircleCheckIcon /> : <ClipboardListIcon />}
      </div>
      <div className={WORK_ITEM_CONTENT_CLASS}>
        <FrameTitle>{task.title}</FrameTitle>
        <FrameDescription className="line-clamp-2">
          {task.description ?? "No task notes"}{" "}
          {task.due_at ? `Due ${formatRelativeDate(task.due_at)}` : "No due time"}
        </FrameDescription>
      </div>
      <div className={WORK_ITEM_ACTIONS_CLASS}>
        <Badge
          variant={
            task.priority === "urgent"
              ? "destructive"
              : task.priority === "high"
                ? "default"
                : "secondary"
          }
        >
          {formatLabel(task.priority)}
        </Badge>
        <Badge variant="outline">{formatLabel(task.status)}</Badge>
      </div>
    </FramePanel>
  );
}

function SmartAlertItem({ alert }: { alert: MobileAlert }) {
  const urgent = alert.severity === "urgent";
  return (
    <Alert variant={urgent ? "error" : "default"}>
      {urgent ? <TriangleAlertIcon /> : <InfoIcon />}
      <AlertTitle className="flex items-center justify-between gap-2">
        <span>{alert.title}</span>
        <Badge
          variant={urgent ? "destructive" : alert.severity === "high" ? "outline" : "secondary"}
        >
          {formatLabel(alert.severity)}
        </Badge>
      </AlertTitle>
      <AlertDescription>
        {alert.description}{" "}
        <span className="tabular-nums">({formatRelativeDate(alert.createdAt)})</span>
      </AlertDescription>
    </Alert>
  );
}

function MetricPill({ label, value }: { label: string; value: number }) {
  return (
    <Card className="gap-1 p-3">
      <span className="text-lg font-semibold tabular-nums">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </Card>
  );
}

function QuickActions() {
  const actions = [
    {
      to: "/provider/patients",
      label: "Patients",
      description: "Open patient records",
      icon: UsersIcon,
    },
    {
      to: "/provider/schedule",
      label: "Schedule",
      description: "Manage clinical availability",
      icon: CalendarCheckIcon,
    },
    {
      to: "/provider/settings",
      label: "Settings",
      description: "Configure provider preferences",
      icon: SettingsIcon,
    },
  ] as const;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {actions.map((action) => (
        <Card
          key={action.to}
          render={<Link to={action.to} />}
          className="outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
        >
          <CardHeader>
            <CardTitle>{action.label}</CardTitle>
            <CardDescription>{action.description}</CardDescription>
            <CardAction>
              <action.icon className="size-4 text-muted-foreground" aria-hidden="true" />
            </CardAction>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

function getTodayWindow() {
  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(now);
  dayEnd.setHours(23, 59, 59, 999);
  return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(value);
}

function formatRelativeDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "time unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatLabel(value: string) {
  return value.replace(/_/g, " ");
}

function getScheduleBadgeVariant(status: ScheduleEvent["status"]) {
  switch (status) {
    case "confirmed":
      return "default";
    case "completed":
      return "secondary";
    case "cancelled":
    case "no_show":
      return "destructive";
    default:
      return "outline";
  }
}
