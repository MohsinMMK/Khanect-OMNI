import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  ButtonGroup,
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Separator,
  Spinner,
  cn,
} from "@khanect/ui";
import {
  CalendarCheck,
  ChatCircle,
  CheckCircle,
  Clock,
  IdentificationCard,
  PaperPlaneRight,
  Phone,
  Stethoscope,
  Trash,
  User,
  WarningCircle,
  XCircle,
  type HugeiconsCompatibilityIcon,
} from "../icons/hugeicons";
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
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="sr-only">No appointment selected</SheetTitle>
            <SheetDescription>Select an appointment to view its details.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-md">
        {/* Hero with status accent */}
        <div className="relative overflow-hidden border-b border-border/60 bg-card p-6">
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

            <SheetHeader className="p-0">
              <SheetTitle className="font-heading text-2xl font-semibold leading-tight tracking-tight text-foreground">
                {event.reason ?? "General consultation"}
              </SheetTitle>
              <SheetDescription className="text-sm text-muted-foreground">
                {dateLabel}
              </SheetDescription>
            </SheetHeader>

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
              <ButtonGroup>
                <Button variant="outline" size="icon-sm" aria-label="Message">
                  <ChatCircle data-icon="inline-start" />
                </Button>
                <Button variant="outline" size="icon-sm" aria-label="Call">
                  <Phone data-icon="inline-start" />
                </Button>
              </ButtonGroup>
            </div>
          </div>
        </div>

        {/* Body details */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="gap-y-5">
            {error ? (
              <Alert variant="destructive">
                <WarningCircle weight="duotone" />
                <AlertTitle>Couldn't update appointment</AlertTitle>
                <AlertDescription>{error.message}</AlertDescription>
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
                <Clock />
                {event.durationMinutes} minute block
              </div>
            </div>

            {/* Care team */}
            <ItemGroup>
              <Item>
                <ItemMedia>
                  <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
                    <Stethoscope size={16} weight="duotone" />
                  </span>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{providerName}</ItemTitle>
                  <ItemDescription>Attending provider</ItemDescription>
                </ItemContent>
              </Item>
              <Item>
                <ItemMedia>
                  <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-muted text-muted-foreground ring-1 ring-info/20">
                    <IdentificationCard size={16} weight="duotone" />
                  </span>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Department routing</ItemTitle>
                  <ItemDescription>Auto-assigned by persona policy</ItemDescription>
                </ItemContent>
              </Item>
              {event.notes ? (
                <Item>
                  <ItemMedia>
                    <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                      <ChatCircle size={16} weight="duotone" />
                    </span>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Notes</ItemTitle>
                    <ItemDescription className="line-clamp-3">{event.notes}</ItemDescription>
                  </ItemContent>
                </Item>
              ) : null}
            </ItemGroup>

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
                          {inFlight ? (
                            <Spinner className="size-3.5" />
                          ) : (
                            <Icon size={14} weight={active ? "fill" : "regular"} />
                          )}
                        </span>
                        <span className="text-xs font-medium">{sm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <SheetFooter className="border-t border-border/60 bg-card/60 p-4">
          <ItemFooter className="flex w-full items-center justify-between gap-2 p-0">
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
                  <Trash data-icon="inline-start" />
                )}
                {isPending && pendingStatus === "cancelled" ? "Cancelling…" : "Cancel appointment"}
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">Task event</span>
            )}
            <Button size="sm" disabled={isPending}>
              <PaperPlaneRight data-icon="inline-start" />
              Send reminder
            </Button>
          </ItemFooter>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

const STATUS_ICONS: Record<ScheduleEventStatus, HugeiconsCompatibilityIcon> = {
  scheduled: CalendarCheck,
  confirmed: CheckCircle,
  completed: User,
  cancelled: XCircle,
  no_show: WarningCircle,
};
