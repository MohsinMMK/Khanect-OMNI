import { type ReactNode, useId, useState } from "react";
import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";
import {
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Group,
  GroupSeparator,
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
} from "@khanect/ui";
import {
  CalendarCheckIcon,
  CalendarXIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  IdCardIcon,
  type LucideIcon,
  MessageCircleIcon,
  PhoneIcon,
  StethoscopeIcon,
  UserIcon,
} from "lucide-react";
import { STATUS_META, STATUS_ORDER, formatIstDate, formatIstTime } from "./schedule-utils";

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
  const statusHeadingId = useId();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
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
  // The calendar shows Asia/Kolkata; the sheet names the same day and times.
  const dateLabel = formatIstDate(start);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="w-full sm:max-w-md">
        {/* DrawerContent exempts the hero from swipe-to-dismiss so the patient name and
            identifiers stay selectable with the mouse. */}
        <DrawerContent className="flex flex-col gap-4 border-b p-6">
          <div className="flex items-center justify-between gap-3">
            <Badge variant={meta.badge}>{meta.label}</Badge>
            <span className="text-xs text-muted-foreground">ID · {event.id.slice(0, 8)}</span>
          </div>

          <div className="flex flex-col gap-2">
            <DrawerTitle className="font-heading text-2xl font-semibold leading-tight text-foreground">
              {event.reason ?? "General consultation"}
            </DrawerTitle>
            <DrawerDescription className="text-sm text-muted-foreground">
              {dateLabel}
            </DrawerDescription>
          </div>

          <Frame>
            <FramePanel className="flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarFallback>{initials(patientName)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <FrameTitle className="truncate">{patientName}</FrameTitle>
                <FrameDescription>Patient · {event.patientId?.slice(0, 8) ?? "—"}</FrameDescription>
              </div>
              <Group>
                <Button variant="outline" size="icon-sm" aria-label="Message">
                  <MessageCircleIcon />
                </Button>
                <GroupSeparator />
                <Button variant="outline" size="icon-sm" aria-label="Call">
                  <PhoneIcon />
                </Button>
              </Group>
            </FramePanel>
          </Frame>
        </DrawerContent>

        <DrawerPanel className="flex flex-col gap-5 py-5">
          {error ? (
            <Alert variant="error">
              <CircleAlertIcon />
              <AlertTitle>Couldn't update appointment</AlertTitle>
              <AlertDescription>The change wasn&apos;t saved. Try again.</AlertDescription>
            </Alert>
          ) : null}

          <Frame>
            <FramePanel className="flex flex-col gap-1">
              <FrameDescription>Time slot</FrameDescription>
              <p className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                {formatIstTime(start)} → {formatIstTime(end)}
              </p>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <ClockIcon className="size-3.5" aria-hidden="true" />
                {event.durationMinutes} minute block
              </p>
            </FramePanel>
          </Frame>

          <Frame>
            <CareTeamItem
              icon={<StethoscopeIcon />}
              title={providerName}
              description="Attending provider"
            />
            <CareTeamItem
              icon={<IdCardIcon />}
              title="Department routing"
              description="Auto-assigned by persona policy"
            />
            {event.notes ? (
              <CareTeamItem
                icon={<MessageCircleIcon />}
                title="Notes"
                description={event.notes}
                descriptionClassName="line-clamp-3"
              />
            ) : null}
          </Frame>

          {canUpdateStatus ? (
            <>
              <Separator />
              <div className="flex flex-col gap-2">
                <p id={statusHeadingId} className="text-sm font-medium text-muted-foreground">
                  Update status
                </p>
                <div role="group" aria-labelledby={statusHeadingId} className="grid grid-cols-2 gap-2">
                  {STATUS_ORDER.map((status) => {
                    const Icon = STATUS_ICONS[status];
                    const active = event.status === status;
                    const inFlight = isPending && pendingStatus === status;
                    return (
                      <Button
                        key={status}
                        variant={active ? "secondary" : "outline"}
                        size="sm"
                        className="justify-start"
                        disabled={isPending || active}
                        aria-pressed={active}
                        aria-busy={inFlight || undefined}
                        onClick={() => onStatusChange?.(event, status)}
                      >
                        {inFlight ? (
                          <Spinner data-icon="inline-start" aria-hidden="true" />
                        ) : (
                          <Icon data-icon="inline-start" />
                        )}
                        {STATUS_META[status].label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}
        </DrawerPanel>

        <DrawerFooter className="flex-row items-center justify-between sm:justify-between">
          {canUpdateStatus ? (
            // Cancelling releases the patient's slot, so it asks first.
            <AlertDialog open={confirmCancelOpen} onOpenChange={setConfirmCancelOpen}>
              <AlertDialogTrigger
                render={
                  <Button
                    variant="destructive-outline"
                    size="sm"
                    disabled={isPending || event.status === "cancelled"}
                  />
                }
              >
                {isPending && pendingStatus === "cancelled" ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <CalendarXIcon data-icon="inline-start" />
                )}
                {isPending && pendingStatus === "cancelled" ? "Cancelling…" : "Cancel appointment"}
              </AlertDialogTrigger>
              <AlertDialogPopup>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {patientName}, {dateLabel} at {formatIstTime(start)}. The slot is released
                    and the appointment is marked cancelled.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogClose render={<Button variant="outline" />}>
                    Keep appointment
                  </AlertDialogClose>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setConfirmCancelOpen(false);
                      onCancel?.(event);
                    }}
                  >
                    Yes, cancel it
                  </Button>
                </AlertDialogFooter>
              </AlertDialogPopup>
            </AlertDialog>
          ) : (
            <span className="text-xs text-muted-foreground">Task event</span>
          )}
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
      <span className="text-muted-foreground [&_svg]:size-4" aria-hidden="true">
        {icon}
      </span>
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
