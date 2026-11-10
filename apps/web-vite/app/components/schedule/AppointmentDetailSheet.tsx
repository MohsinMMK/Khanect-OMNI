import type { ReactNode } from "react";
import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Group,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Frame,
  FrameDescription,
  FramePanel,
  FrameTitle,
  Separator,
  Spinner,
  cn,
} from "@khanect/ui";
import {
  CalendarCheckIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  IdCardIcon,
  type LucideIcon,
  MessageCircleIcon,
  PhoneIcon,
  SendIcon,
  StethoscopeIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";
import { STATUS_META, STATUS_ORDER, formatTime } from "./schedule-utils";

interface AppointmentDetailSheetProps {
  event: ScheduleEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resolvePatient?: (event: ScheduleEvent) => string;
  resolveProvider?: (providerId: string) => string;
  onStatusChange?: (event: ScheduleEvent, status: ScheduleEventStatus) => void;
  onCancel?: (event: ScheduleEvent) => void;
  /** True while a status mutation is in flight for this appointment. */
  isPending?: boolean;
  /** The status currently being written, used to highlight the in-flight button. */
  pendingStatus?: ScheduleEventStatus | null;
  /** Surface mutation errors inline so the staff can retry without leaving the sheet. */
  error?: Error | null;
  /** Appointment-only actions are hidden for task events. */
  canUpdateStatus?: boolean;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppointmentDetailSheet({
  event,
  open,
  onOpenChange,
  resolvePatient,
  resolveProvider,
  onStatusChange,
  onCancel,
  isPending = false,
  pendingStatus = null,
  error = null,
  canUpdateStatus = true,
}: AppointmentDetailSheetProps) {
  if (!event) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} position="right">
        <DrawerPopup showCloseButton className="w-full sm:max-w-md">
          <DrawerHeader>
            <DrawerTitle className="sr-only">No appointment selected</DrawerTitle>
            <DrawerDescription>Select an appointment to view its details.</DrawerDescription>
          </DrawerHeader>
        </DrawerPopup>
      </Drawer>
    );
  }

  const meta = STATUS_META[event.status];
  const patientName = resolvePatient ? resolvePatient(event) : (event.patientId ?? "Unassigned");
  const providerName = resolveProvider ? resolveProvider(event.providerId) : event.providerId;
  const start = new Date(event.scheduledAt);
  const end = new Date(start.getTime() + event.durationMinutes * 60 * 1000);
  const dateLabel = start.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="w-full sm:max-w-md">
        {/* Hero with status accent. DrawerContent exempts it from swipe-to-dismiss so the
            patient name and identifiers stay selectable with the mouse. */}
        <DrawerContent className="relative overflow-hidden border-b border-border/60 bg-card p-6">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute -top-20 -right-16 size-56 rounded-full opacity-30 blur-3xl",
              meta.bar,
            )}
          />
          <div className="relative gap-y-4">
            <div className="flex items-center justify-between gap-3">
              <Badge className={cn("uppercase tracking-wider", meta.badge)}>
                <span className={cn("mr-1.5 size-1.5 rounded-full", meta.bar)} />
                {meta.label}
              </Badge>
              <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
                ID · {event.id.slice(0, 8)}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <DrawerTitle className="font-heading text-2xl font-semibold leading-tight text-foreground">
                {event.reason ?? "General consultation"}
              </DrawerTitle>
              <DrawerDescription className="text-sm text-muted-foreground">
                {dateLabel}
              </DrawerDescription>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/40 p-3">
              <Avatar className="size-11 ring-2 ring-primary/20">
                <AvatarFallback className="bg-primary/10 font-heading text-sm font-semibold text-primary">
                  {initials(patientName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-semibold text-foreground">
                  {patientName}
                </p>
                <p className="text-xs text-muted-foreground">
                  Patient · {event.patientId?.slice(0, 8) ?? "—"}
                </p>
              </div>
              <Group>
                <Button variant="outline" size="icon-sm" aria-label="Message">
                  <MessageCircleIcon data-icon="inline-start" />
                </Button>
                <Button variant="outline" size="icon-sm" aria-label="Call">
                  <PhoneIcon data-icon="inline-start" />
                </Button>
              </Group>
            </div>
          </div>
        </DrawerContent>

        {/* Body details */}
        <DrawerPanel className="py-5">
          <div className="gap-y-5">
            {error ? (
              <Alert variant="error">
                <CircleAlertIcon />
                <AlertTitle>Couldn't update appointment</AlertTitle>
                <AlertDescription>The change wasn&apos;t saved. Try again.</AlertDescription>
              </Alert>
            ) : null}

            {/* Time block */}
            <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Time slot
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  {formatTime(start)}
                </span>
                <span className="text-sm text-muted-foreground">→</span>
                <span className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  {formatTime(end)}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <ClockIcon />
                {event.durationMinutes} minute block
              </div>
            </div>

            {/* Care team */}
            <Frame>
              <CareTeamItem
                icon={
                  <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
                    <StethoscopeIcon size={16} />
                  </span>
                }
                title={providerName}
                description="Attending provider"
              />
              <CareTeamItem
                icon={
                  <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-muted text-muted-foreground ring-1 ring-info/20">
                    <IdCardIcon size={16} />
                  </span>
                }
                title="Department routing"
                description="Auto-assigned by persona policy"
              />
              {event.notes ? (
                <CareTeamItem
                  icon={
                    <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                      <MessageCircleIcon size={16} />
                    </span>
                  }
                  title="Notes"
                  description={event.notes}
                  descriptionClassName="line-clamp-3"
                />
              ) : null}
            </Frame>

            <Separator />

            {canUpdateStatus ? (
              <div className="gap-y-2">
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Update status
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_ORDER.map((status) => {
                    const sm = STATUS_META[status];
                    const Icon = STATUS_ICONS[status];
                    const active = event.status === status;
                    const inFlight = isPending && pendingStatus === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        disabled={isPending || active}
                        onClick={() => onStatusChange?.(event, status)}
                        className={cn(
                          "flex items-center gap-2 rounded-3xl border border-border/60 px-3 py-2 text-left transition-all",
                          "disabled:cursor-not-allowed",
                          active
                            ? cn("ring-2", sm.ring, sm.card)
                            : "bg-background/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                          isPending && !active && "opacity-60",
                        )}
                        aria-busy={inFlight || undefined}
                      >
                        <span
                          className={cn(
                            "inline-flex size-7 items-center justify-center rounded-2xl",
                            active ? sm.card : "bg-muted/40",
                          )}
                        >
                          {inFlight ? <Spinner className="size-3.5" /> : <Icon size={14} />}
                        </span>
                        <span className="text-xs font-medium">{sm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </DrawerPanel>

        <DrawerFooter className="flex-row items-center justify-between sm:justify-between">
          {canUpdateStatus ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={isPending || event.status === "cancelled"}
              onClick={() => onCancel?.(event)}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              {isPending && pendingStatus === "cancelled" ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon data-icon="inline-start" />
              )}
              {isPending && pendingStatus === "cancelled" ? "Cancelling…" : "Cancel appointment"}
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">Task event</span>
          )}
          <Button size="sm" disabled={isPending}>
            <SendIcon data-icon="inline-start" />
            Send reminder
          </Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}

interface CareTeamItemProps {
  icon: ReactNode;
  title: ReactNode;
  description: ReactNode;
  descriptionClassName?: string;
}

function CareTeamItem({ icon, title, description, descriptionClassName }: CareTeamItemProps) {
  return (
    <FramePanel className="flex items-center gap-3">
      {icon}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <FrameTitle>{title}</FrameTitle>
        <FrameDescription className={descriptionClassName}>{description}</FrameDescription>
      </div>
    </FramePanel>
  );
}

const STATUS_ICONS: Record<ScheduleEventStatus, LucideIcon> = {
  scheduled: CalendarCheckIcon,
  confirmed: CircleCheckIcon,
  completed: UserIcon,
  cancelled: CircleXIcon,
  no_show: CircleAlertIcon,
};
